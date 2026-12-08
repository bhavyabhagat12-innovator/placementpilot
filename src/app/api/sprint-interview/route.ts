import { NextRequest, NextResponse } from "next/server";
import { analyzeJdAndResume } from "@/lib/skills/extractor";
import {
  SprintInterviewInputSchema,
  SprintInterviewOutputSchema,
} from "@/lib/llm/schemas";
import { buildSprintInterviewPrompt } from "@/lib/llm/prompts";
import { callGeminiJson } from "@/lib/llm/client";
import {
  computeAnalysisHash,
  getCachedSprintInterview,
  setCachedSprintInterview,
} from "@/lib/llm/cache";
import { buildFallbackSprintInterview } from "@/lib/llm/fallback";
import { checkAndConsumeRateLimit } from "@/lib/security/rateLimit";
import type { SprintInterviewResponse, TargetRole } from "@/lib/types";

function getClientIp(req: NextRequest): string {
  const forwarded = req.headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0].trim();
  return req.headers.get("x-real-ip") ?? "local";
}

export async function POST(req: NextRequest) {
  let rawBody: unknown;
  try {
    rawBody = await req.json();
  } catch {
    return NextResponse.json(
      { error: "Invalid JSON request body." },
      { status: 400 }
    );
  }

  const parsed = SprintInterviewInputSchema.safeParse(rawBody);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: "Validation failed.",
        issues: parsed.error.issues.map((i) => i.message),
      },
      { status: 400 }
    );
  }

  const { jdText, resumeText, targetRole } = parsed.data;
  const cacheKey = computeAnalysisHash(jdText, resumeText, targetRole);
  const cached = getCachedSprintInterview(cacheKey);
  if (cached) {
    return NextResponse.json({ ...cached, cached: true }, { status: 200 });
  }

  const rate = checkAndConsumeRateLimit(getClientIp(req));
  if (!rate.allowed) {
    return NextResponse.json(
      {
        error:
          rate.reason === "daily_cap"
            ? "Global daily AI quota reached. Showing deterministic features only."
            : "Too many requests from your IP. Please wait a moment.",
      },
      {
        status: 429,
        headers: rate.retryAfterSeconds
          ? { "Retry-After": String(rate.retryAfterSeconds) }
          : undefined,
      }
    );
  }

  const analysis = analyzeJdAndResume(
    jdText,
    resumeText,
    targetRole as TargetRole
  );
  const prompt = buildSprintInterviewPrompt(analysis);

  try {
    const rawLlm = await callGeminiJson({
      prompt,
      maxOutputTokens: 750,
    });
    const validated = SprintInterviewOutputSchema.parse(rawLlm);
    const result: SprintInterviewResponse = {
      sprint: validated.sprint,
      questions: validated.questions,
      source: "llm",
      cached: false,
    };
    setCachedSprintInterview(cacheKey, result);
    return NextResponse.json(result, { status: 200 });
  } catch (err) {
    const reason =
      err instanceof Error && err.message === "GEMINI_API_KEY_MISSING"
        ? "GEMINI_API_KEY is not configured — using template fallback."
        : "Gemini API unavailable or returned invalid JSON — using template fallback.";
    const fallback = buildFallbackSprintInterview(analysis, reason);
    return NextResponse.json(fallback, { status: 200 });
  }
}
