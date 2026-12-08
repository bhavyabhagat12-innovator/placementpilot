import { NextRequest, NextResponse } from "next/server";
import {
  ScoreAnswerInputSchema,
  ScoreAnswerOutputSchema,
} from "@/lib/llm/schemas";
import { buildScoreAnswerPrompt } from "@/lib/llm/prompts";
import { callGeminiJson } from "@/lib/llm/client";
import { buildFallbackAnswerScore } from "@/lib/llm/fallback";
import { checkAndConsumeRateLimit } from "@/lib/security/rateLimit";
import type { AnswerScoreResponse } from "@/lib/types";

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

  const parsed = ScoreAnswerInputSchema.safeParse(rawBody);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: "Validation failed.",
        issues: parsed.error.issues.map((i) => i.message),
      },
      { status: 400 }
    );
  }

  const rate = checkAndConsumeRateLimit(getClientIp(req));
  if (!rate.allowed) {
    return NextResponse.json(
      {
        error:
          rate.reason === "daily_cap"
            ? "Global daily AI quota reached."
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

  const { question, targetGap, answer } = parsed.data;
  const prompt = buildScoreAnswerPrompt(question, targetGap, answer);

  try {
    const rawLlm = await callGeminiJson({
      prompt,
      maxOutputTokens: 260,
    });
    const validated = ScoreAnswerOutputSchema.parse(rawLlm);
    const result: AnswerScoreResponse = {
      clarity: Math.round(validated.clarity),
      depth: Math.round(validated.depth),
      feedback: validated.feedback,
      source: "llm",
    };
    return NextResponse.json(result, { status: 200 });
  } catch (err) {
    const reason =
      err instanceof Error && err.message === "GEMINI_API_KEY_MISSING"
        ? "GEMINI_API_KEY is not configured — scored with deterministic fallback."
        : "Gemini API unavailable — scored with deterministic fallback.";
    const fallback = buildFallbackAnswerScore(answer, targetGap, reason);
    return NextResponse.json(fallback, { status: 200 });
  }
}
