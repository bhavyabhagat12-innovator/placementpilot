import { z } from "zod";
import { TARGET_ROLES } from "../types";

export const MAX_JD_CHARS = 4000;
export const MAX_RESUME_CHARS = 6000;
export const MAX_ANSWER_CHARS = 1500;

export const SprintInterviewInputSchema = z.object({
  jdText: z
    .string()
    .trim()
    .min(10, "Job description must be at least 10 characters.")
    .max(MAX_JD_CHARS, `Job description must be <= ${MAX_JD_CHARS} characters.`),
  resumeText: z
    .string()
    .trim()
    .min(10, "Resume text must be at least 10 characters.")
    .max(MAX_RESUME_CHARS, `Resume text must be <= ${MAX_RESUME_CHARS} characters.`),
  targetRole: z.enum(TARGET_ROLES as [string, ...string[]]),
});

export const SprintInterviewOutputSchema = z.object({
  sprint: z.object({
    focusSkill: z.string().min(1).max(80),
    microProjectTitle: z.string().min(3).max(120),
    microProjectDescription: z.string().min(10).max(400),
    dailyPlan: z.array(z.string().min(3).max(180)).length(7),
    resumeBulletRewrites: z.array(z.string().min(10).max(240)).length(3),
  }),
  questions: z
    .array(
      z.object({
        id: z.string().min(1).max(20),
        targetGap: z.string().min(1).max(80),
        question: z.string().min(10).max(320),
      })
    )
    .length(3),
});

export const ScoreAnswerInputSchema = z.object({
  question: z.string().trim().min(5).max(500),
  targetGap: z.string().trim().min(1).max(120),
  answer: z
    .string()
    .trim()
    .min(5, "Answer must be at least 5 characters.")
    .max(MAX_ANSWER_CHARS, `Answer must be <= ${MAX_ANSWER_CHARS} characters.`),
});

export const ScoreAnswerOutputSchema = z.object({
  clarity: z.number().min(0).max(10),
  depth: z.number().min(0).max(10),
  feedback: z.string().min(5).max(450),
});
