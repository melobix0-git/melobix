import type {
  EvidenceLevel,
  IdeaInput,
  IdeaStage,
  RevenueModel,
} from "@/lib/ctriquest";

export const revenueModelOptions: Array<{
  value: RevenueModel;
  label: string;
}> = [
  { value: "subscription", label: "Subscription" },
  { value: "marketplace", label: "Marketplace commission" },
  { value: "ads", label: "Advertising" },
  { value: "one-time", label: "One-time sales" },
  { value: "services", label: "Services / retainer" },
  { value: "freemium", label: "Freemium" },
  { value: "not-sure", label: "Not sure yet" },
  { value: "other", label: "Other" },
];

export const stageOptions: Array<{ value: IdeaStage; label: string }> = [
  { value: "idea", label: "Idea only" },
  { value: "prototype", label: "Prototype" },
  { value: "mvp", label: "MVP" },
  { value: "launched", label: "Launched" },
  { value: "growing", label: "Growing" },
];

export const evidenceOptions: Array<{
  value: EvidenceLevel;
  label: string;
}> = [
  { value: "none", label: "No evidence yet" },
  { value: "anecdotal", label: "Anecdotal / personal experience" },
  { value: "interviews", label: "User interviews" },
  { value: "prototype-tests", label: "Prototype tests / waitlist" },
  { value: "paying-users", label: "Paying users / revenue" },
];

export const emptyIdea: IdeaInput = {
  name: "",
  oneLiner: "",
  targetUser: "",
  problem: "",
  solution: "",
  revenueModel: "not-sure",
  stage: "idea",
  evidenceLevel: "none",
  evidence: "",
  risks: "",
};

export const sampleIdea: IdeaInput = {
  name: "StudyLoop",
  oneLiner:
    "A study planner that turns lecture notes into spaced-repetition flashcards and a daily revision plan for university students.",
  targetUser:
    "University students who revise the night before exams and forget most of what they studied within a week.",
  problem:
    "Students waste hours re-reading notes, miss the topics they are weakest in, and cram because they have no simple system for what to revise each day.",
  solution:
    "StudyLoop imports notes, generates flashcards, schedules reviews with spaced repetition, and shows a daily plan that prioritizes weak topics.",
  revenueModel: "freemium",
  stage: "prototype",
  evidenceLevel: "interviews",
  evidence:
    "Interviewed 12 students. Most said they want a plan, not another notes app. A landing page got 80 email signups in one week.",
  risks:
    "Content quality and habit: generated flashcards may be inaccurate, and students may quit after the novelty wears off. Mitigation: let users edit cards and start with one course template.",
};

export const ideaLabCopy = {
  eyebrow: "Real AI evaluator · Powered by Netlify Functions",
  title: "CTRIQUEST™ AI Evaluator",
  lead: "Describe your idea and the AI scores it against all eight CTRIQUEST™ lenses — Clarity, Technology & Risk, Revenue, Innovation, Quality, User Need, Ecosystem, and Sustainability — then gives you signals, gaps, and the next experiments.",
  privacy:
    "This uses a real AI model through a Netlify Function. Your idea text is sent to the AI provider to generate the report, so do not paste passwords, private client data, or confidential material.",
} as const;
