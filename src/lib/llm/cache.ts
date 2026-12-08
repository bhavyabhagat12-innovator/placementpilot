import { createHash } from "crypto";
import type { SprintInterviewResponse } from "../types";

const MAX_CACHE_ENTRIES = 100;
const sprintCache = new Map<string, SprintInterviewResponse>();

export function computeAnalysisHash(
  jdText: string,
  resumeText: string,
  targetRole: string
): string {
  return createHash("sha256")
    .update(`${targetRole}\n::\n${jdText.trim()}\n::\n${resumeText.trim()}`)
    .digest("hex");
}

export function getCachedSprintInterview(
  hash: string
): SprintInterviewResponse | undefined {
  return sprintCache.get(hash);
}

export function setCachedSprintInterview(
  hash: string,
  value: SprintInterviewResponse
): void {
  if (sprintCache.size >= MAX_CACHE_ENTRIES) {
    const oldestKey = sprintCache.keys().next().value;
    if (oldestKey) sprintCache.delete(oldestKey);
  }
  sprintCache.set(hash, value);
}

export function clearSprintCacheForTest(): void {
  sprintCache.clear();
}
