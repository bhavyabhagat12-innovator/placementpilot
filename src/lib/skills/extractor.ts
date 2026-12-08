import taxonomyData from "./taxonomy.json";
import type {
  AtsKeywordResult,
  GapAnalysis,
  TargetRole,
  TaxonomySkill,
} from "../types";

const TAXONOMY: TaxonomySkill[] = taxonomyData as TaxonomySkill[];

function escapeRegex(str: string): string {
  return str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function buildTermRegex(term: string): RegExp {
  const escaped = escapeRegex(term.toLowerCase());
  // Use non-alphanumeric boundaries so C++, Node.js, CI/CD match reliably
  return new RegExp(`(^|[^a-z0-9])${escaped}(?=$|[^a-z0-9])`, "i");
}

interface CompiledSkill {
  name: string;
  patterns: RegExp[];
}

const COMPILED_SKILLS: CompiledSkill[] = TAXONOMY.map((skill) => {
  const terms = [skill.name, ...skill.aliases];
  return {
    name: skill.name,
    patterns: terms.map(buildTermRegex),
  };
});

/**
 * Deterministically extracts canonical skill names from raw text using
 * the skills taxonomy and alias matching. Deduplicates results.
 */
export function extractSkills(text: string): string[] {
  if (!text || !text.trim()) return [];
  const normalized = text.slice(0, 50_000); // guard against pathological inputs
  const found = new Set<string>();

  for (const skill of COMPILED_SKILLS) {
    if (skill.patterns.some((rx) => rx.test(normalized))) {
      found.add(skill.name);
    }
  }

  return Array.from(found);
}

const NICE_TO_HAVE_SECTION_RX =
  /(nice[\s-]*to[\s-]*have|preferred|good[\s-]*to[\s-]*have|bonus|optional|plus)/i;
const MUST_HAVE_SECTION_RX =
  /(must[\s-]*have|required|requirements|minimum qualifications|core skills|responsibilities|what you.*bring)/i;

/**
 * Splits JD text into must-have and nice-to-have skill buckets.
 * Skills in both default to must-have.
 */
export function extractJdSkillBuckets(jdText: string): {
  mustHave: string[];
  niceToHave: string[];
} {
  if (!jdText || !jdText.trim()) {
    return { mustHave: [], niceToHave: [] };
  }

  const lines = jdText.split(/\r?\n/);
  const mustSet = new Set<string>();
  const niceSet = new Set<string>();
  let inNiceSection = false;

  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line) continue;

    if (NICE_TO_HAVE_SECTION_RX.test(line)) {
      // Check if it's a heading-like line or inline cue
      if (line.length < 80 || /[:\-–]/.test(line)) {
        inNiceSection = true;
      }
    } else if (MUST_HAVE_SECTION_RX.test(line) && line.length < 80) {
      inNiceSection = false;
    }

    const lineSkills = extractSkills(line);
    const lineHasInlineNice = NICE_TO_HAVE_SECTION_RX.test(line);

    for (const s of lineSkills) {
      if (inNiceSection || lineHasInlineNice) {
        niceSet.add(s);
      } else {
        mustSet.add(s);
      }
    }
  }

  // Must-have takes precedence if a skill appeared in both
  const niceToHave = Array.from(niceSet).filter((s) => !mustSet.has(s));
  return {
    mustHave: Array.from(mustSet),
    niceToHave,
  };
}

const STOPWORDS = new Set([
  "the", "and", "for", "with", "that", "this", "from", "are", "was", "were",
  "will", "have", "has", "had", "you", "your", "our", "their", "about",
  "into", "over", "such", "more", "than", "then", "also", "work", "working",
  "team", "teams", "role", "position", "candidate", "looking", "strong",
  "experience", "years", "year", "ability", "skills", "skill", "using",
  "build", "building", "develop", "developing", "good", "great", "plus",
  "bonus", "preferred", "required", "must", "have", "nice", "should",
  "would", "could", "able", "join", "help", "make", "like", "well",
  "knowledge", "understanding", "familiarity", "proficiency", "excellent",
  "communication", "written", "verbal", "bachelor", "degree", "computer",
  "science", "engineering", "related", "field", "equivalent", "minimum",
  "qualifications", "responsibilities", "requirements", "company", "campus",
]);

/**
 * ATS-style keyword checker: extracts meaningful keywords from the JD
 * (including canonical skills + high-signal domain terms) and checks
 * whether they appear in the resume.
 */
export function checkAtsKeywords(
  jdText: string,
  resumeText: string
): AtsKeywordResult {
  if (!jdText.trim()) {
    return { hitKeywords: [], missedKeywords: [], hitRate: 0 };
  }

  const jdBuckets = extractJdSkillBuckets(jdText);
  const canonicalJdSkills = [...jdBuckets.mustHave, ...jdBuckets.niceToHave];
  const resumeSkills = new Set(extractSkills(resumeText));

  // Also extract up to 12 non-stopword technical/domain tokens from JD
  const tokens = jdText
    .toLowerCase()
    .replace(/[^a-z0-9+#./\-\s]/g, " ")
    .split(/\s+/)
    .map((t) => t.replace(/^[.\-/]+|[.\-/]+$/g, ""))
    .filter((t) => t.length >= 3 && !STOPWORDS.has(t) && !/^\d+$/.test(t));

  const freq = new Map<string, number>();
  for (const tok of tokens) {
    freq.set(tok, (freq.get(tok) ?? 0) + 1);
  }

  const extraKeywords = Array.from(freq.entries())
    .sort((a, b) => b[1] - a[1])
    .map(([word]) => word)
    .filter(
      (word) =>
        !canonicalJdSkills.some(
          (s) => s.toLowerCase() === word || s.toLowerCase().includes(word)
        )
    )
    .slice(0, 8);

  const allKeywords = Array.from(new Set([...canonicalJdSkills, ...extraKeywords]));
  if (allKeywords.length === 0) {
    return { hitKeywords: [], missedKeywords: [], hitRate: 0 };
  }

  const lowerResume = resumeText.toLowerCase();
  const hitKeywords: string[] = [];
  const missedKeywords: string[] = [];

  for (const kw of allKeywords) {
    const isCanonicalHit = resumeSkills.has(kw);
    const isTextHit = buildTermRegex(kw).test(lowerResume);
    if (isCanonicalHit || isTextHit) {
      hitKeywords.push(kw);
    } else {
      missedKeywords.push(kw);
    }
  }

  const hitRate = Math.round((hitKeywords.length / allKeywords.length) * 100);
  return { hitKeywords, missedKeywords, hitRate };
}

/**
 * Creates a compact summary of the resume for token-efficient LLM prompts.
 */
export function buildCompactResumeSummary(
  resumeText: string,
  resumeSkills: string[]
): string {
  const skillsPart =
    resumeSkills.length > 0
      ? `Skills: ${resumeSkills.join(", ")}. `
      : "Skills: none detected. ";
  const cleanedLines = resumeText
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean)
    .slice(0, 8)
    .join(" | ");
  const budget = Math.max(0, 480 - skillsPart.length);
  const snippet = cleanedLines.slice(0, budget);
  return `${skillsPart}Highlights: ${snippet}`.trim();
}

/**
 * Full deterministic JD vs Resume gap analysis.
 */
export function analyzeJdAndResume(
  jdText: string,
  resumeText: string,
  targetRole: TargetRole
): GapAnalysis {
  const jdSkills = extractJdSkillBuckets(jdText);
  const resumeSkills = extractSkills(resumeText);
  const resumeSet = new Set(resumeSkills);

  const matchedMust = jdSkills.mustHave.filter((s) => resumeSet.has(s));
  const matchedNice = jdSkills.niceToHave.filter((s) => resumeSet.has(s));
  const matchedSkills = Array.from(new Set([...matchedMust, ...matchedNice]));

  const missingMustHaves = jdSkills.mustHave.filter((s) => !resumeSet.has(s));
  const missingNiceToHaves = jdSkills.niceToHave.filter(
    (s) => !resumeSet.has(s)
  );

  const totalWeight =
    jdSkills.mustHave.length * 2 + jdSkills.niceToHave.length * 1;
  const matchedWeight = matchedMust.length * 2 + matchedNice.length * 1;
  const noKnownSkillsInJd = totalWeight === 0;
  const matchPercent = noKnownSkillsInJd
    ? 0
    : Math.round((matchedWeight / totalWeight) * 100);

  const ats = checkAtsKeywords(jdText, resumeText);
  const resumeSummary = buildCompactResumeSummary(resumeText, resumeSkills);

  return {
    targetRole,
    jdSkills,
    resumeSkills,
    matchedSkills,
    missingMustHaves,
    missingNiceToHaves,
    matchPercent,
    noKnownSkillsInJd,
    ats,
    resumeSummary,
  };
}
