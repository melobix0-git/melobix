import { ctriquest } from "@/data/about";

export type RevenueModel =
  | "subscription"
  | "marketplace"
  | "ads"
  | "one-time"
  | "services"
  | "freemium"
  | "not-sure"
  | "other";

export type IdeaStage = "idea" | "prototype" | "mvp" | "launched" | "growing";

export type EvidenceLevel =
  "none" | "anecdotal" | "interviews" | "prototype-tests" | "paying-users";

export interface IdeaInput {
  name: string;
  oneLiner: string;
  targetUser: string;
  problem: string;
  solution: string;
  revenueModel: RevenueModel;
  stage: IdeaStage;
  evidenceLevel: EvidenceLevel;
  evidence: string;
  risks: string;
}

export type DimensionVerdict = "Strong" | "Developing" | "Fragile" | "Unknown";
export type Confidence = "High" | "Medium" | "Low";

export interface DimensionResult {
  letter: string;
  name: string;
  question: string;
  score: number;
  verdict: DimensionVerdict;
  confidence: Confidence;
  signals: string[];
  gaps: string[];
  nextAction: string;
  weight: number;
}

export interface CtriquestReport {
  input: IdeaInput;
  overall: number;
  verdict: string;
  summary: string;
  dimensions: DimensionResult[];
  strengths: DimensionResult[];
  constraints: DimensionResult[];
  nextExperiments: string[];
  generatedAt: string;
}

const weights: Record<string, number> = {
  C: 14,
  T: 12,
  R: 14,
  I: 10,
  Q: 10,
  U: 18,
  E: 10,
  S: 12,
};

const evidenceBoost: Record<EvidenceLevel, number> = {
  none: 0,
  anecdotal: 6,
  interviews: 14,
  "prototype-tests": 20,
  "paying-users": 26,
};

const stageBoost: Record<IdeaStage, number> = {
  idea: 0,
  prototype: 7,
  mvp: 12,
  launched: 16,
  growing: 20,
};

function normalize(value: string) {
  return value.toLowerCase().replace(/\s+/g, " ").trim();
}

function allText(input: IdeaInput) {
  return normalize(
    [
      input.name,
      input.oneLiner,
      input.targetUser,
      input.problem,
      input.solution,
      input.evidence,
      input.risks,
    ].join(" ")
  );
}

function words(value: string) {
  return normalize(value).split(/\W+/).filter(Boolean);
}

function hasAny(text: string, phrases: string[]) {
  return phrases.filter(phrase => text.includes(phrase));
}

function countAny(text: string, phrases: string[]) {
  return hasAny(text, phrases).length;
}

function clamp(score: number, min = 0, max = 100) {
  return Math.max(min, Math.min(max, Math.round(score)));
}

function specificity(text: string) {
  const hasNumber = /\b\d+(?:\.\d+)?\b/.test(text);
  const hasMoney =
    /(₦|\$|€|£|price|pricing|cost|fee|commission|subscription)/.test(text);
  const hasTime = /(daily|weekly|monthly|hour|minute|day|week|month|year)/.test(
    text
  );
  const hasPlace = /(nigeria|aba|lagos|abuja|africa|local|market|state)/.test(
    text
  );
  return [hasNumber, hasMoney, hasTime, hasPlace].filter(Boolean).length;
}

function vaguePenalty(text: string) {
  const vague = [
    "everyone",
    "anyone",
    "anybody",
    "something",
    "cool idea",
    "just an app",
    "a platform for",
    "not sure",
    "maybe",
    "somehow",
    "people in general",
  ];
  return Math.min(18, countAny(text, vague) * 6);
}

function lengthScore(value: string, target: number) {
  const count = words(value).length;
  if (count === 0) return 0;
  return Math.min(1, count / target) * 100;
}

function verdictFor(score: number): DimensionVerdict {
  if (score >= 75) return "Strong";
  if (score >= 55) return "Developing";
  if (score >= 35) return "Fragile";
  return "Unknown";
}

function confidenceFor(input: IdeaInput): Confidence {
  if (input.evidenceLevel === "paying-users") return "High";
  if (
    input.evidenceLevel === "prototype-tests" ||
    input.evidenceLevel === "interviews"
  )
    return "Medium";
  if (input.evidence.trim().length > 40) return "Medium";
  return "Low";
}

function dimension(
  letter: string,
  score: number,
  confidence: Confidence,
  signals: string[],
  gaps: string[],
  nextAction: string
): DimensionResult {
  const meta = ctriquest.letters.find(item => item.letter === letter);
  const finalScore = clamp(score);
  return {
    letter,
    name: meta?.name ?? letter,
    question: meta?.question ?? "",
    score: finalScore,
    verdict: verdictFor(finalScore),
    confidence,
    signals: signals.length ? signals : ["No clear signal detected yet."],
    gaps: gaps.length ? gaps : ["No major gap detected in the text provided."],
    nextAction,
    weight: weights[letter] ?? 0,
  };
}

function scoreClarity(input: IdeaInput, confidence: Confidence) {
  const text = allText(input);
  const signals = hasAny(text, [
    "helps",
    "for ",
    "so ",
    "without",
    "in minutes",
    "save",
    "avoid",
    "outcome",
    "result",
  ]);
  const gaps: string[] = [];
  let score =
    lengthScore(input.oneLiner, 28) * 0.45 +
    lengthScore(input.targetUser, 22) * 0.3 +
    lengthScore(input.problem, 30) * 0.15 +
    lengthScore(input.solution, 30) * 0.1;
  score += Math.min(14, signals.length * 3) + specificity(text) * 2;
  score -= vaguePenalty(text);
  if (words(input.oneLiner).length < 12)
    gaps.push("The one-liner is too short to judge the promise.");
  if (/everyone|anyone|anybody|people in general/.test(text))
    gaps.push("The audience sounds too broad; name a narrower first user.");
  if (!signals.length)
    gaps.push("No clear outcome phrase such as “helps … so …” was detected.");
  return dimension(
    "C",
    score,
    confidence,
    signals.map(s => `Outcome language: “${s.trim()}”`),
    gaps,
    "Rewrite the idea as: [specific user] + [pain] + [outcome] + [timeframe]."
  );
}

function scoreTechnology(input: IdeaInput, confidence: Confidence) {
  const text = allText(input);
  const signals = hasAny(text, [
    "prototype",
    "api",
    "integration",
    "offline",
    "ai",
    "flutter",
    "react",
    "whatsapp",
    "security",
    "privacy",
    "zero-knowledge",
    "blockchain",
    "database",
    "automation",
  ]);
  const mitigation = hasAny(text, [
    "mitigation",
    "verified",
    "onboarding",
    "backup",
    "compliance",
    "test",
    "prototype",
    "mvp",
  ]);
  const riskWords = hasAny(text, [
    "risk",
    "fraud",
    "fake",
    "security",
    "privacy",
    "logistics",
    "regulation",
    "dependency",
    "cost",
  ]);
  const gaps: string[] = [];
  let score =
    lengthScore(input.solution, 34) * 0.45 +
    Math.min(24, signals.length * 5) +
    stageBoost[input.stage] * 0.55;
  score += mitigation.length ? 8 : 0;
  if (riskWords.length && !mitigation.length) {
    score -= 10;
    gaps.push("Risks are named but no mitigation is described.");
  }
  if (!signals.length)
    gaps.push("No build approach, stack, or constraint is named.");
  if (input.risks.trim().length < 12)
    gaps.push("The biggest technical or operational risk is not stated.");
  return dimension(
    "T",
    score,
    confidence,
    signals.map(s => `Build signal: ${s}`),
    gaps,
    "Name the smallest buildable version, the stack, and the top risk with one mitigation."
  );
}

function scoreRevenue(input: IdeaInput, confidence: Confidence) {
  const text = allText(input);
  const signals = hasAny(text, [
    "subscription",
    "commission",
    "price",
    "pricing",
    "pay",
    "₦",
    "$",
    "ads",
    "freemium",
    "retainer",
    "marketplace",
    "fee",
    "cost",
  ]);
  const gaps: string[] = [];
  let score = 18 + evidenceBoost[input.evidenceLevel] * 0.55;
  score += Math.min(30, signals.length * 6);
  if (input.revenueModel !== "not-sure") score += 18;
  if (
    input.revenueModel === "subscription" ||
    input.revenueModel === "freemium"
  )
    score += 6;
  if (input.revenueModel === "marketplace") score += 5;
  if (input.revenueModel === "not-sure") {
    score = Math.min(score, 44);
    gaps.push("No revenue model is chosen yet.");
  }
  if (!signals.length)
    gaps.push("No price, payer, or willingness-to-pay signal is present.");
  if (input.evidenceLevel === "none" || input.evidenceLevel === "anecdotal")
    gaps.push("Revenue is still a hypothesis, not evidence.");
  return dimension(
    "R",
    score,
    confidence,
    signals.map(s => `Money signal: ${s}`),
    gaps,
    "Pick one payer, one price point, and test it with a landing page or concierge offer."
  );
}

function scoreInnovation(input: IdeaInput, confidence: Confidence) {
  const text = allText(input);
  const signals = hasAny(text, [
    "unlike",
    "first",
    "only",
    "instead",
    "offline-first",
    "zero-knowledge",
    "ai",
    "local",
    "without",
    "faster",
    "new way",
    "different",
    "rfq",
    "whatsapp-first",
  ]);
  const gaps: string[] = [];
  let score = 24 + Math.min(38, signals.length * 8) + specificity(text) * 3;
  score -= vaguePenalty(text);
  if (!signals.length)
    gaps.push("No meaningful difference from existing alternatives is stated.");
  if (
    !hasAny(text, [
      "competitor",
      "alternative",
      "existing",
      "instead",
      "unlike",
    ]).length
  )
    gaps.push("The idea does not name what it replaces or beats.");
  return dimension(
    "I",
    score,
    confidence,
    signals.map(s => `Difference signal: ${s}`),
    gaps,
    "List five current alternatives and write the one sentence that makes this different."
  );
}

function scoreQuality(input: IdeaInput, confidence: Confidence) {
  const text = allText(input);
  const signals = hasAny(text, [
    "simple",
    "fast",
    "accessible",
    "offline",
    "onboarding",
    "dashboard",
    "design",
    "ux",
    "notification",
    "search",
    "trust",
    "verified",
    "support",
    "performance",
  ]);
  const gaps: string[] = [];
  let score =
    22 +
    Math.min(30, signals.length * 6) +
    stageBoost[input.stage] * 0.5 +
    (input.evidenceLevel === "prototype-tests" ? 12 : 0);
  if (!signals.length)
    gaps.push("No quality bar or experience detail is described.");
  if (input.stage === "idea")
    gaps.push("Quality cannot be judged until something is testable.");
  if (
    !hasAny(text, ["feedback", "test", "interview", "usability", "waitlist"])
      .length
  )
    gaps.push("No user feedback loop is mentioned.");
  return dimension(
    "Q",
    score,
    confidence,
    signals.map(s => `Experience signal: ${s}`),
    gaps,
    "Define the first-run experience and test it with five real users before adding features."
  );
}

function scoreUserNeed(input: IdeaInput, confidence: Confidence) {
  const text = allText(input);
  const signals = hasAny(text, [
    "frustrated",
    "struggle",
    "waste",
    "lose",
    "pain",
    "need",
    "cannot",
    "can't",
    "daily",
    "weekly",
    "every",
    "interview",
    "waitlist",
    "complaint",
    "demand",
  ]);
  const gaps: string[] = [];
  let score =
    lengthScore(input.problem, 36) * 0.35 +
    lengthScore(input.targetUser, 24) * 0.25 +
    evidenceBoost[input.evidenceLevel] * 0.85 +
    Math.min(22, signals.length * 4) +
    specificity(text) * 2;
  score -= vaguePenalty(text);
  if (input.evidenceLevel === "none")
    gaps.push("There is no user evidence yet.");
  if (!signals.length)
    gaps.push("The pain is not described in concrete, lived terms.");
  if (/everyone|anyone|anybody/.test(text))
    gaps.push("A broad audience weakens the need signal.");
  return dimension(
    "U",
    score,
    confidence,
    signals.map(s => `Need signal: ${s}`),
    gaps,
    "Interview ten target users and capture exact quotes, current workarounds, and frequency."
  );
}

function scoreEcosystem(input: IdeaInput, confidence: Confidence) {
  const text = allText(input);
  const signals = hasAny(text, [
    "api",
    "integration",
    "partner",
    "network",
    "marketplace",
    "community",
    "content",
    "whatsapp",
    "distribution",
    "channel",
    "expand",
    "platform",
    "ecosystem",
    "sourcing",
    "catalogue",
  ]);
  const gaps: string[] = [];
  let score =
    24 + Math.min(36, signals.length * 6) + stageBoost[input.stage] * 0.35;
  if (!signals.length)
    gaps.push("No connection, partner, channel, or expansion path is named.");
  if (
    !hasAny(text, [
      "partner",
      "channel",
      "distribution",
      "whatsapp",
      "community",
      "marketplace",
    ]).length
  )
    gaps.push("The route to first users is not described.");
  return dimension(
    "E",
    score,
    confidence,
    signals.map(s => `Ecosystem signal: ${s}`),
    gaps,
    "Name one distribution channel, one integration or partner, and the second use case."
  );
}

function scoreSustainability(input: IdeaInput, confidence: Confidence) {
  const text = allText(input);
  const signals = hasAny(text, [
    "recurring",
    "retention",
    "subscription",
    "low cost",
    "maintain",
    "support",
    "update",
    "repeat",
    "community",
    "commission",
    "retainer",
    "offline",
    "adapt",
  ]);
  const gaps: string[] = [];
  let score =
    24 +
    Math.min(30, signals.length * 6) +
    stageBoost[input.stage] * 0.45 +
    (input.revenueModel === "subscription" || input.revenueModel === "services"
      ? 10
      : 0);
  if (!signals.length)
    gaps.push("No retention, cost, or maintenance logic is described.");
  if (input.revenueModel === "one-time")
    gaps.push("One-time revenue needs a repeat-purchase or upsell path.");
  if (input.stage === "idea") gaps.push("Longevity is untested at idea stage.");
  return dimension(
    "S",
    score,
    confidence,
    signals.map(s => `Durability signal: ${s}`),
    gaps,
    "Model monthly cost, repeat usage, and the reason users stay after the first month."
  );
}

const experimentFor: Record<string, string> = {
  C: "Rewrite the one-liner until a stranger can repeat the user, pain, and outcome back to you.",
  T: "Build a two-week prototype that proves the riskiest technical assumption.",
  R: "Put one price in front of ten target users and record whether they pay, pre-order, or join a waitlist.",
  I: "Map five alternatives and sharpen the single difference users would pay for.",
  Q: "Run a five-user usability test on the first screen and fix the top three friction points.",
  U: "Interview ten target users; capture exact pain quotes, workarounds, and how often it happens.",
  E: "Secure one distribution partner or channel and test whether it can bring the first 100 users.",
  S: "Build a simple unit-economics sheet: cost to serve, repeat rate, and break-even users.",
};

export function evaluateIdea(input: IdeaInput): CtriquestReport {
  const confidence = confidenceFor(input);
  const dimensions = [
    scoreClarity(input, confidence),
    scoreTechnology(input, confidence),
    scoreRevenue(input, confidence),
    scoreInnovation(input, confidence),
    scoreQuality(input, confidence),
    scoreUserNeed(input, confidence),
    scoreEcosystem(input, confidence),
    scoreSustainability(input, confidence),
  ];
  const overall = clamp(
    dimensions.reduce((sum, item) => sum + item.score * (item.weight / 100), 0)
  );
  const sorted = [...dimensions].sort((a, b) => b.score - a.score);
  const weakest = [...dimensions].sort((a, b) => a.score - b.score);
  const strongest = sorted[0];
  const constraint = weakest[0];
  const verdict =
    overall >= 75
      ? "Build it"
      : overall >= 60
        ? "Prototype it"
        : overall >= 45
          ? "Sharpen it"
          : "Park it";
  const summary = `${input.name || "This idea"} scores ${overall}/100. ${strongest.name} is the strongest lens at ${strongest.score}; ${constraint.name} is the constraint at ${constraint.score}. ${experimentFor[constraint.letter]}`;
  return {
    input,
    overall,
    verdict,
    summary,
    dimensions,
    strengths: sorted.slice(0, 3),
    constraints: weakest.slice(0, 3),
    nextExperiments: weakest
      .slice(0, 3)
      .map(item => experimentFor[item.letter]),
    generatedAt: new Date().toISOString(),
  };
}

export function reportToMarkdown(report: CtriquestReport) {
  const lines = [
    `# CTRIQUEST™ Report — ${report.input.name || "Untitled idea"}`,
    "",
    `Verdict: **${report.verdict}** · Score: **${report.overall}/100**`,
    "",
    report.summary,
    "",
    "## Input",
    "",
    `- One-liner: ${report.input.oneLiner}`,
    `- Target user: ${report.input.targetUser}`,
    `- Problem: ${report.input.problem}`,
    `- Solution: ${report.input.solution}`,
    `- Revenue model: ${report.input.revenueModel}`,
    `- Stage: ${report.input.stage}`,
    `- Evidence: ${report.input.evidence || "Not provided"}`,
    `- Risks: ${report.input.risks || "Not provided"}`,
    "",
    "## CTRIQUEST™ scores",
    "",
    ...report.dimensions.map(
      item =>
        `### ${item.letter} — ${item.name} · ${item.score}/100 · ${item.verdict}\n\n${item.question}\n\nSignals: ${item.signals.join("; ")}\n\nGaps: ${item.gaps.join("; ")}\n\nNext action: ${item.nextAction}`
    ),
    "",
    "## Next experiments",
    "",
    ...report.nextExperiments.map((item, index) => `${index + 1}. ${item}`),
    "",
    "_Generated locally by the CTRIQUEST™ Idea Lab. No data was sent to a server._",
  ];
  return lines.join("\n");
}
