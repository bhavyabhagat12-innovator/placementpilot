import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { NextRequest } from "next/server";
import { POST as sprintPost } from "@/app/api/sprint-interview/route";
import { POST as scorePost } from "@/app/api/score-answer/route";
import { clearSprintCacheForTest } from "@/lib/llm/cache";
import { resetRateLimitsForTest } from "@/lib/security/rateLimit";

function makeRequest(url: string, body: unknown): NextRequest {
  return new NextRequest(url, {
    method: "POST",
    headers: { "Content-Type": "application/json", "x-forwarded-for": "10.0.0.1" },
    body: JSON.stringify(body),
  });
}

describe("API routes", () => {
  const originalEnv = process.env;

  beforeEach(() => {
    clearSprintCacheForTest();
    resetRateLimitsForTest();
    process.env = { ...originalEnv, GEMINI_API_KEY: "test-key" };
  });

  afterEach(() => {
    process.env = originalEnv;
    vi.restoreAllMocks();
  });

  it("returns 400 on oversized or invalid sprint-interview input", async () => {
    const res = await sprintPost(
      makeRequest("http://localhost/api/sprint-interview", {
        jdText: "short",
        resumeText: "short",
        targetRole: "Invalid Role",
      })
    );
    expect(res.status).toBe(400);
  });

  it("returns LLM sprint + 3 questions and caches repeat requests", async () => {
    const mockPayload = {
      sprint: {
        focusSkill: "PostgreSQL",
        microProjectTitle: "Campus Query Lab",
        microProjectDescription: "Build an indexed PostgreSQL API.",
        dailyPlan: [
          "Day 1: Setup",
          "Day 2: Schema",
          "Day 3: Queries",
          "Day 4: Indexes",
          "Day 5: Tests",
          "Day 6: Deploy",
          "Day 7: Polish",
        ],
        resumeBulletRewrites: [
          "Built PostgreSQL schema for 10k records.",
          "Optimized slow joins with B-tree indexes.",
          "Added Vitest integration tests for API.",
        ],
      },
      questions: [
        { id: "q1", targetGap: "PostgreSQL", question: "How do B-tree indexes work?" },
        { id: "q2", targetGap: "Docker", question: "Explain multi-stage Docker builds." },
        { id: "q3", targetGap: "TypeScript", question: "How do generics improve API safety?" },
      ],
    };

    const fetchSpy = vi.spyOn(globalThis, "fetch").mockResolvedValue(
      new Response(
        JSON.stringify({
          candidates: [
            { content: { parts: [{ text: JSON.stringify(mockPayload) }] } },
          ],
        }),
        { status: 200 }
      )
    );

    const reqBody = {
      jdText: "Required: TypeScript, PostgreSQL, Docker for Full-Stack.",
      resumeText: "Built React apps with JavaScript and MySQL.",
      targetRole: "Full-Stack Engineer",
    };

    const res1 = await sprintPost(
      makeRequest("http://localhost/api/sprint-interview", reqBody)
    );
    const data1 = await res1.json();
    expect(res1.status).toBe(200);
    expect(data1.source).toBe("llm");
    expect(data1.questions).toHaveLength(3);
    expect(fetchSpy).toHaveBeenCalledTimes(1);

    // Repeat call should hit cache and NOT call fetch again
    const res2 = await sprintPost(
      makeRequest("http://localhost/api/sprint-interview", reqBody)
    );
    const data2 = await res2.json();
    expect(data2.cached).toBe(true);
    expect(fetchSpy).toHaveBeenCalledTimes(1);
  });

  it("falls back cleanly when Gemini fails or returns invalid JSON", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValue(
      new Response("Quota exceeded", { status: 429 })
    );

    const res = await sprintPost(
      makeRequest("http://localhost/api/sprint-interview", {
        jdText: "Required: TypeScript, PostgreSQL, Docker for Full-Stack.",
        resumeText: "Built React apps with JavaScript and MySQL.",
        targetRole: "Full-Stack Engineer",
      })
    );
    const data = await res.json();
    expect(res.status).toBe(200);
    expect(data.source).toBe("fallback");
    expect(data.questions).toHaveLength(3);
    expect(data.warning).toBeTruthy();
  });

  it("scores answer via LLM and falls back on error", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValueOnce(
      new Response(
        JSON.stringify({
          candidates: [
            {
              content: {
                parts: [
                  {
                    text: JSON.stringify({
                      clarity: 8,
                      depth: 7,
                      feedback: "Clear explanation of indexing trade-offs.",
                    }),
                  },
                ],
              },
            },
          ],
        }),
        { status: 200 }
      )
    );

    const res1 = await scorePost(
      makeRequest("http://localhost/api/score-answer", {
        question: "How do PostgreSQL indexes speed up queries?",
        targetGap: "PostgreSQL",
        answer:
          "B-tree indexes store sorted pointers so lookups take O(log n) instead of full table scans.",
      })
    );
    const d1 = await res1.json();
    expect(res1.status).toBe(200);
    expect(d1.source).toBe("llm");
    expect(d1.clarity).toBe(8);

    // Now test fallback
    vi.spyOn(globalThis, "fetch").mockRejectedValueOnce(new Error("Network down"));
    const res2 = await scorePost(
      makeRequest("http://localhost/api/score-answer", {
        question: "How do PostgreSQL indexes speed up queries?",
        targetGap: "PostgreSQL",
        answer: "They help find rows faster because of sorted trees.",
      })
    );
    const d2 = await res2.json();
    expect(res2.status).toBe(200);
    expect(d2.source).toBe("fallback");
  });
});
