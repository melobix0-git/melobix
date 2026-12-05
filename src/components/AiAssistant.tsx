import { useEffect, useRef, useState, type FormEvent } from "react";
import { useLocation } from "wouter";
import { createPortal } from "react-dom";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { askAssistant, type AiMessage } from "@/lib/ai";

interface ChatMessage extends AiMessage {
  id: string;
}

const welcome: ChatMessage = {
  id: "welcome",
  role: "assistant",
  content:
    "Hi, I'm Melobix AI. I can help you navigate this site, answer questions about Melobix and his services, or open the CTRIQUEST™ evaluator for your idea. What would you like to do?",
};

const quickActions = [
  {
    label: "Run CTRIQUEST™",
    prompt: "I want to run my idea through CTRIQUEST",
  },
  { label: "Show projects", prompt: "Show me the projects" },
  { label: "What services?", prompt: "What services does Melobix offer?" },
  { label: "Contact Melobix", prompt: "How do I contact Melobix?" },
];

function routeForPrompt(text: string) {
  const t = text.toLowerCase();
  if (/(ctriquest|evaluate.*idea|idea.*evaluat|test.*idea)/.test(t))
    return "/services#ctriquest";
  if (/(project|work|portfolio|built|shipped)/.test(t)) return "/projects";
  if (/(service|offer|price|pricing|hire|work with)/.test(t))
    return "/services";
  if (/(contact|email|talk|hello|reach)/.test(t)) return "/contact";
  if (/(about|who|wonders|founder|story)/.test(t)) return "/about";
  if (/(home|start|main)/.test(t)) return "/";
  return null;
}

export default function AiAssistant() {
  const [, navigate] = useLocation();
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([welcome]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (open) inputRef.current?.focus();
  }, [open]);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight });
  }, [messages, loading, open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  const goTo = (href: string) => {
    setOpen(false);
    if (href.includes("#")) {
      const [path, hash] = href.split("#");
      navigate(path || "/");
      window.setTimeout(() => {
        document
          .getElementById(hash)
          ?.scrollIntoView({ behavior: "smooth", block: "start" });
      }, 250);
    } else {
      navigate(href);
    }
  };

  const send = async (raw: string) => {
    const text = raw.trim();
    if (!text || loading) return;

    const route = routeForPrompt(text);
    const userMessage: ChatMessage = {
      id: `${Date.now()}-user`,
      role: "user",
      content: text,
    };
    const nextMessages = [...messages, userMessage];
    setMessages(nextMessages);
    setInput("");
    setError("");

    if (
      route &&
      /(show|go|open|navigate|take me|run|evaluate|test)/.test(
        text.toLowerCase()
      )
    ) {
      setMessages(prev => [
        ...prev,
        {
          id: `${Date.now()}-nav`,
          role: "assistant",
          content:
            route === "/services#ctriquest"
              ? "Perfect — opening the CTRIQUEST™ AI evaluator on Services. Use a non-confidential summary there to generate your scored report."
              : "Opening that page for you now.",
        },
      ]);
      window.setTimeout(() => goTo(route), 450);
      return;
    }

    setLoading(true);
    try {
      const history = nextMessages
        .filter(m => m.id !== "welcome")
        .slice(-10)
        .map(m => ({ role: m.role, content: m.content }));
      const { reply } = await askAssistant(history);
      setMessages(prev => [
        ...prev,
        { id: `${Date.now()}-ai`, role: "assistant", content: reply },
      ]);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "AI is unavailable right now. Please try again shortly."
      );
    } finally {
      setLoading(false);
    }
  };

  const onSubmit = (event: FormEvent) => {
    event.preventDefault();
    void send(input);
  };

  return createPortal(
    <>
      <button
        type="button"
        onClick={() => setOpen(value => !value)}
        aria-expanded={open}
        aria-controls="melobix-ai-panel"
        aria-label={
          open ? "Close Melobix AI assistant" : "Open Melobix AI assistant"
        }
        className="fixed z-[100] flex h-14 items-center justify-center gap-2 rounded-full px-4 shadow-2xl transition hover:scale-105"
        style={{
          bottom: "calc(1rem + env(safe-area-inset-bottom, 0px))",
          right: "calc(1rem + env(safe-area-inset-right, 0px))",
          background: "var(--accent1)",
          color: "var(--on-accent)",
          boxShadow:
            "0 18px 45px -12px color-mix(in srgb, var(--accent1) 70%, transparent)",
        }}
      >
        <svg
          aria-hidden="true"
          width="22"
          height="22"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          {open ? (
            <path d="m6 6 12 12M6 18 18 6" />
          ) : (
            <path d="M21 11.5a8.4 8.4 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.4 8.4 0 0 1-3.8-.9L3 21l1.9-5.7a8.4 8.4 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.4 8.4 0 0 1 3.8-.9h.5a8.5 8.5 0 0 1 8 8v.5Z" />
          )}
        </svg>
        <span className="text-sm font-bold">{open ? "Close" : "Ask AI"}</span>
      </button>

      {open && (
        <section
          id="melobix-ai-panel"
          role="dialog"
          aria-label="Melobix AI assistant"
          className="fixed z-[100] flex w-[min(calc(100vw-2rem),24rem)] flex-col overflow-hidden rounded-3xl border backdrop-blur-xl"
          style={{
            bottom: "calc(5.5rem + env(safe-area-inset-bottom, 0px))",
            right: "calc(1rem + env(safe-area-inset-right, 0px))",
            maxHeight: "calc(100dvh - 7rem - env(safe-area-inset-bottom, 0px))",
            background: "var(--card)",
            borderColor: "var(--border)",
            color: "var(--text)",
            boxShadow:
              "0 30px 80px -30px color-mix(in srgb, var(--accent1) 55%, transparent)",
          }}
        >
          <header
            className="shrink-0 border-b px-5 py-4"
            style={{ borderColor: "var(--border)" }}
          >
            <p
              className="text-xs font-semibold uppercase tracking-widest"
              style={{ color: "var(--accent2)" }}
            >
              Melobix AI
            </p>
            <h2 className="mt-1 font-display text-xl font-bold">
              Ask, navigate, evaluate
            </h2>
            <p className="mt-1 text-sm" style={{ color: "var(--muted)" }}>
              Ask about Melobix, explore the site, or open the idea evaluator.
            </p>
          </header>

          <div
            ref={scrollRef}
            className="min-h-0 flex-1 space-y-3 overflow-y-auto overscroll-contain px-4 py-4"
          >
            {messages.map(message => (
              <div
                key={message.id}
                className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                  message.role === "user" ? "ml-auto" : "mr-auto"
                }`}
                style={
                  message.role === "user"
                    ? {
                        background: "var(--accent1)",
                        color: "var(--on-accent)",
                      }
                    : {
                        background: "var(--bg)",
                        border: "1px solid var(--border)",
                        color: "var(--text)",
                      }
                }
              >
                {message.role === "user" ? (
                  message.content
                ) : (
                  <div className="ai-message break-words">
                    <ReactMarkdown
                      remarkPlugins={[remarkGfm]}
                      components={{
                        a: ({ href, children }) => {
                          const internal =
                            href?.startsWith("/") && !href.startsWith("//");
                          return (
                            <a
                              href={href}
                              onClick={
                                internal
                                  ? event => {
                                      event.preventDefault();
                                      goTo(href!);
                                    }
                                  : undefined
                              }
                              target={internal ? undefined : "_blank"}
                              rel={internal ? undefined : "noopener noreferrer"}
                              className="underline underline-offset-2"
                            >
                              {children}
                            </a>
                          );
                        },
                        table: ({ children }) => (
                          <div className="overflow-x-auto">
                            <table>{children}</table>
                          </div>
                        ),
                      }}
                    >
                      {message.content}
                    </ReactMarkdown>
                  </div>
                )}
              </div>
            ))}
            {loading && (
              <div
                className="mr-auto max-w-[85%] rounded-2xl border px-4 py-3 text-sm"
                style={{
                  background: "var(--bg)",
                  borderColor: "var(--border)",
                  color: "var(--muted)",
                }}
                aria-live="polite"
              >
                Thinking…
              </div>
            )}
            {error && (
              <p
                role="alert"
                className="rounded-2xl border px-4 py-3 text-sm"
                style={{
                  borderColor: "var(--accent1)",
                  color: "var(--text)",
                  background:
                    "color-mix(in srgb, var(--accent1) 10%, var(--bg))",
                }}
              >
                {error}
              </p>
            )}
          </div>

          <div
            className="shrink-0 border-t px-4 py-3"
            style={{ borderColor: "var(--border)" }}
          >
            <div className="mb-3 flex flex-wrap gap-2">
              {quickActions.map(action => (
                <button
                  key={action.label}
                  type="button"
                  onClick={() => void send(action.prompt)}
                  className="rounded-full border px-3 py-1.5 text-xs font-semibold transition hover:-translate-y-0.5"
                  style={{
                    borderColor: "var(--border)",
                    color: "var(--text)",
                    background: "var(--bg)",
                  }}
                >
                  {action.label}
                </button>
              ))}
            </div>
            <form onSubmit={onSubmit} className="flex gap-2">
              <label htmlFor="melobix-ai-input" className="sr-only">
                Ask Melobix AI
              </label>
              <input
                id="melobix-ai-input"
                ref={inputRef}
                value={input}
                onChange={event => setInput(event.target.value)}
                placeholder="Ask or say: run CTRIQUEST on my idea"
                className="min-w-0 flex-1 rounded-full border bg-transparent px-4 py-2.5 text-base outline-none"
                style={{ borderColor: "var(--border)", color: "var(--text)" }}
              />
              <button
                type="submit"
                disabled={loading || !input.trim()}
                className="rounded-full px-4 py-2.5 text-sm font-bold disabled:opacity-50"
                style={{
                  background: "var(--accent1)",
                  color: "var(--on-accent)",
                }}
              >
                Send
              </button>
            </form>
          </div>
        </section>
      )}
    </>,
    document.body
  );
}
