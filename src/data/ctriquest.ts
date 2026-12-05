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
  name: "Yimba",
  oneLiner:
    "A free digital storefront platform for Aba traders and artisans, split into P2P trade and RFQ-based bulk sourcing.",
  targetUser:
    "Traders and artisans in Aba who sell through WhatsApp and foot traffic but lose orders when buyers cannot find or trust them.",
  problem:
    "Buyers cannot discover reliable Aba suppliers. Traders lose sales because catalogues, prices, and trust signals live in scattered chats instead of one searchable place.",
  solution:
    "Yimba gives each trader a free storefront with catalogue, RFQ bulk sourcing, and trust signals, then routes demand to WhatsApp and in-person pickup.",
  revenueModel: "marketplace",
  stage: "prototype",
  evidenceLevel: "interviews",
  evidence:
    "Traders already sell through WhatsApp and need better discovery. Currently pitching Abia State's governor for institutional support.",
  risks:
    "Trust and logistics: fake suppliers, delivery coordination, and low digital literacy. Mitigation: verified storefronts, RFQ records, and WhatsApp-first onboarding.",
};

export const ideaLabCopy = {
  eyebrow: "Free AI tool · No signup · Runs in your browser",
  title: "CTRIQUEST™ Idea Lab",
  lead: "Paste the rough version of your idea. The evaluator scores it against all eight CTRIQUEST™ lenses — Clarity, Technology & Risk, Revenue, Innovation, Quality, User Need, Ecosystem, and Sustainability — then tells you what to test next.",
  privacy:
    "Totally free, no API key, no account, and no server bill: the scoring runs locally in your browser, so your idea never leaves this page.",
} as const;
