export interface AiMessage {
  role: "user" | "assistant";
  content: string;
}

interface AiResponse<T> {
  ok: boolean;
  provider?: string;
  reply?: string;
  report?: T;
  error?: string;
}

export async function callAi<T>(payload: {
  mode: "assistant" | "ctriquest";
  messages?: AiMessage[];
  idea?: unknown;
}): Promise<AiResponse<T>> {
  const res = await fetch("/api/ai", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  const data = (await res.json().catch(() => null)) as AiResponse<T> | null;
  if (!res.ok || !data?.ok) {
    throw new Error(
      data?.error || "AI request failed. Please try again shortly."
    );
  }
  return data;
}

export async function askAssistant(messages: AiMessage[]) {
  const data = await callAi<string>({ mode: "assistant", messages });
  return {
    reply: data.reply || "I could not generate a reply.",
    provider: data.provider,
  };
}
