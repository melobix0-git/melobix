import {
  useMemo,
  useRef,
  useState,
  type ChangeEvent,
  type FormEvent,
} from "react";
import Magnetic from "@/components/Magnetic";
import Parallax from "@/components/Parallax";
import Reveal from "@/components/Reveal";
import { ctriquest } from "@/data/about";
import {
  emptyIdea,
  evidenceOptions,
  ideaLabCopy,
  revenueModelOptions,
  sampleIdea,
  stageOptions,
} from "@/data/ctriquest";
import { useDocumentTitle } from "@/hooks/useDocumentTitle";
import {
  evaluateIdea,
  reportToMarkdown,
  type CtriquestReport,
  type IdeaInput,
} from "@/lib/ctriquest";

type FormErrors = Partial<Record<keyof IdeaInput, string>>;

function validate(input: IdeaInput): FormErrors {
  const errors: FormErrors = {};
  if (input.name.trim().length < 2) errors.name = "Give the idea a name.";
  if (input.oneLiner.trim().length < 40)
    errors.oneLiner = "Add at least 40 characters: user + pain + outcome.";
  if (input.targetUser.trim().length < 20)
    errors.targetUser = "Name the first user in at least 20 characters.";
  if (input.problem.trim().length < 40)
    errors.problem = "Describe the pain in at least 40 characters.";
  if (input.solution.trim().length < 40)
    errors.solution = "Describe the solution in at least 40 characters.";
  return errors;
}

function FieldError({ id, message }: { id: string; message?: string }) {
  if (!message) return null;
  return (
    <p id={id} className="mt-2 text-sm" style={{ color: "var(--accent3)" }}>
      ! {message}
    </p>
  );
}

function ScoreRing({ score }: { score: number }) {
  return (
    <div
      className="relative flex h-36 w-36 items-center justify-center rounded-full"
      role="img"
      aria-label={`Overall score ${score} out of 100`}
      style={{
        background: `conic-gradient(var(--accent2) ${score}%, color-mix(in srgb, var(--border) 70%, transparent) 0)`,
      }}
    >
      <div
        className="flex h-28 w-28 flex-col items-center justify-center rounded-full"
        style={{ background: "var(--card)" }}
      >
        <span className="font-display text-4xl font-extrabold">{score}</span>
        <span
          className="text-xs uppercase tracking-widest"
          style={{ color: "var(--muted)" }}
        >
          / 100
        </span>
      </div>
    </div>
  );
}

export default function Ctriquest() {
  useDocumentTitle("CTRIQUEST Idea Lab");
  const [form, setForm] = useState<IdeaInput>(emptyIdea);
  const [errors, setErrors] = useState<FormErrors>({});
  const [report, setReport] = useState<CtriquestReport | null>(null);
  const [copied, setCopied] = useState(false);
  const resultsRef = useRef<HTMLDivElement>(null);

  const markdown = useMemo(
    () => (report ? reportToMarkdown(report) : ""),
    [report]
  );

  const handleChange = (
    event: ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >
  ) => {
    const { name, value } = event.target;
    setForm(prev => ({ ...prev, [name]: value }));
    setErrors(prev => ({ ...prev, [name]: undefined }));
  };

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    const nextErrors = validate(form);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;
    const nextReport = evaluateIdea(form);
    setReport(nextReport);
    setCopied(false);
    window.setTimeout(() => {
      resultsRef.current?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    }, 80);
  };

  const loadSample = () => {
    setForm(sampleIdea);
    setErrors({});
    setReport(null);
    setCopied(false);
  };

  const clearForm = () => {
    setForm(emptyIdea);
    setErrors({});
    setReport(null);
    setCopied(false);
  };

  const copyReport = async () => {
    if (!markdown) return;
    try {
      await navigator.clipboard.writeText(markdown);
    } catch {
      const textarea = document.createElement("textarea");
      textarea.value = markdown;
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand("copy");
      textarea.remove();
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2500);
  };

  const downloadReport = () => {
    if (!markdown || !report) return;
    const blob = new Blob([markdown], { type: "text/markdown" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `${report.input.name || "ctriquest"}-report.md`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const inputClass =
    "w-full rounded-xl border bg-transparent px-4 py-3 outline-none transition focus:border-[var(--accent2)]";
  const inputStyle = {
    borderColor: "var(--border)",
    color: "var(--text)",
  } as const;
  const labelClass =
    "mb-2 block text-xs font-semibold uppercase tracking-widest";

  return (
    <>
      {/* Brand glow: the same top-right falloff as the home page. */}
      <div
        className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
        aria-hidden="true"
      >
        <Parallax mode="page" offset={0.04} className="absolute inset-0">
          <div
            className="absolute -inset-16 animate-drift"
            style={{
              background:
                "radial-gradient(ellipse 70% 65% at 100% 0%, color-mix(in srgb, var(--accent1) 42%, transparent), transparent 75%)",
            }}
          />
        </Parallax>
      </div>

      <div className="relative z-10">
        <section className="pt-36 pb-16">
          <div className="container">
            <div className="max-w-4xl animate-fadeUp">
              <p
                className="mb-5 text-xs font-semibold uppercase tracking-widest"
                style={{ color: "var(--accent3)" }}
              >
                {ideaLabCopy.eyebrow}
              </p>
              <h1 className="font-display text-5xl font-extrabold leading-tight sm:text-6xl lg:text-7xl">
                {ideaLabCopy.title}
              </h1>
              <p
                className="mt-6 max-w-3xl text-xl leading-relaxed"
                style={{ color: "var(--muted)" }}
              >
                {ideaLabCopy.lead}
              </p>
              <p
                className="mt-4 max-w-3xl text-sm leading-relaxed"
                style={{ color: "var(--muted)" }}
              >
                {ideaLabCopy.privacy}
              </p>

              <div
                className="mt-8 flex flex-wrap gap-2"
                aria-label="CTRIQUEST lenses"
              >
                {ctriquest.letters.map(letter => (
                  <span
                    key={letter.letter}
                    className="inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-semibold"
                    style={{
                      borderColor: "var(--border)",
                      background: "var(--card)",
                      color: "var(--muted)",
                    }}
                  >
                    <span style={{ color: "var(--accent2)" }}>
                      {letter.letter}
                    </span>
                    {letter.name}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </section>

        <section className="pb-24">
          <div className="container grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]">
            <Reveal variant="up" className="h-full">
              <form
                onSubmit={handleSubmit}
                noValidate
                className="rounded-3xl border p-6 sm:p-8"
                style={{
                  background: "var(--card)",
                  borderColor: "var(--border)",
                  boxShadow:
                    "0 30px 80px -40px color-mix(in srgb, var(--accent1) 55%, transparent)",
                }}
                aria-label="CTRIQUEST idea evaluator"
              >
                <div className="mb-8 flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <h2 className="font-display text-3xl font-bold">
                      Describe the idea
                    </h2>
                    <p className="mt-2" style={{ color: "var(--muted)" }}>
                      Rough is fine. Specific beats polished.
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={loadSample}
                      className="rounded-full border px-4 py-2 text-sm font-semibold transition hover:-translate-y-0.5"
                      style={{
                        borderColor: "var(--border)",
                        color: "var(--text)",
                      }}
                    >
                      Load sample
                    </button>
                    <button
                      type="button"
                      onClick={clearForm}
                      className="rounded-full border px-4 py-2 text-sm font-semibold transition hover:-translate-y-0.5"
                      style={{
                        borderColor: "var(--border)",
                        color: "var(--muted)",
                      }}
                    >
                      Clear
                    </button>
                  </div>
                </div>

                <div className="space-y-6">
                  <div>
                    <label
                      htmlFor="idea-name"
                      className={labelClass}
                      style={{ color: "var(--muted)" }}
                    >
                      Idea name
                    </label>
                    <input
                      id="idea-name"
                      name="name"
                      value={form.name}
                      onChange={handleChange}
                      placeholder="Yimba, Trova, …"
                      className={inputClass}
                      style={inputStyle}
                      aria-invalid={Boolean(errors.name)}
                      aria-describedby={errors.name ? "name-error" : undefined}
                    />
                    <FieldError id="name-error" message={errors.name} />
                  </div>

                  <div>
                    <label
                      htmlFor="one-liner"
                      className={labelClass}
                      style={{ color: "var(--muted)" }}
                    >
                      One-liner
                    </label>
                    <textarea
                      id="one-liner"
                      name="oneLiner"
                      value={form.oneLiner}
                      onChange={handleChange}
                      rows={3}
                      placeholder="A free digital storefront for Aba traders that turns WhatsApp chats into searchable catalogues and RFQ orders."
                      className={`${inputClass} resize-y`}
                      style={inputStyle}
                      aria-invalid={Boolean(errors.oneLiner)}
                      aria-describedby={
                        errors.oneLiner ? "one-liner-error" : undefined
                      }
                    />
                    <FieldError
                      id="one-liner-error"
                      message={errors.oneLiner}
                    />
                  </div>

                  <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                    <div>
                      <label
                        htmlFor="target-user"
                        className={labelClass}
                        style={{ color: "var(--muted)" }}
                      >
                        First target user
                      </label>
                      <textarea
                        id="target-user"
                        name="targetUser"
                        value={form.targetUser}
                        onChange={handleChange}
                        rows={4}
                        placeholder="Who exactly feels this pain first?"
                        className={`${inputClass} resize-y`}
                        style={inputStyle}
                        aria-invalid={Boolean(errors.targetUser)}
                        aria-describedby={
                          errors.targetUser ? "target-user-error" : undefined
                        }
                      />
                      <FieldError
                        id="target-user-error"
                        message={errors.targetUser}
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="problem"
                        className={labelClass}
                        style={{ color: "var(--muted)" }}
                      >
                        Problem
                      </label>
                      <textarea
                        id="problem"
                        name="problem"
                        value={form.problem}
                        onChange={handleChange}
                        rows={4}
                        placeholder="What breaks, wastes time, or costs money today?"
                        className={`${inputClass} resize-y`}
                        style={inputStyle}
                        aria-invalid={Boolean(errors.problem)}
                        aria-describedby={
                          errors.problem ? "problem-error" : undefined
                        }
                      />
                      <FieldError id="problem-error" message={errors.problem} />
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="solution"
                      className={labelClass}
                      style={{ color: "var(--muted)" }}
                    >
                      Solution
                    </label>
                    <textarea
                      id="solution"
                      name="solution"
                      value={form.solution}
                      onChange={handleChange}
                      rows={4}
                      placeholder="What changes for the user? How does it work?"
                      className={`${inputClass} resize-y`}
                      style={inputStyle}
                      aria-invalid={Boolean(errors.solution)}
                      aria-describedby={
                        errors.solution ? "solution-error" : undefined
                      }
                    />
                    <FieldError id="solution-error" message={errors.solution} />
                  </div>

                  <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
                    <div>
                      <label
                        htmlFor="revenue-model"
                        className={labelClass}
                        style={{ color: "var(--muted)" }}
                      >
                        Revenue model
                      </label>
                      <select
                        id="revenue-model"
                        name="revenueModel"
                        value={form.revenueModel}
                        onChange={handleChange}
                        className={inputClass}
                        style={{ ...inputStyle, background: "var(--card)" }}
                      >
                        {revenueModelOptions.map(option => (
                          <option key={option.value} value={option.value}>
                            {option.label}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label
                        htmlFor="stage"
                        className={labelClass}
                        style={{ color: "var(--muted)" }}
                      >
                        Stage
                      </label>
                      <select
                        id="stage"
                        name="stage"
                        value={form.stage}
                        onChange={handleChange}
                        className={inputClass}
                        style={{ ...inputStyle, background: "var(--card)" }}
                      >
                        {stageOptions.map(option => (
                          <option key={option.value} value={option.value}>
                            {option.label}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label
                        htmlFor="evidence-level"
                        className={labelClass}
                        style={{ color: "var(--muted)" }}
                      >
                        Evidence level
                      </label>
                      <select
                        id="evidence-level"
                        name="evidenceLevel"
                        value={form.evidenceLevel}
                        onChange={handleChange}
                        className={inputClass}
                        style={{ ...inputStyle, background: "var(--card)" }}
                      >
                        {evidenceOptions.map(option => (
                          <option key={option.value} value={option.value}>
                            {option.label}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="evidence"
                      className={labelClass}
                      style={{ color: "var(--muted)" }}
                    >
                      Evidence
                    </label>
                    <textarea
                      id="evidence"
                      name="evidence"
                      value={form.evidence}
                      onChange={handleChange}
                      rows={4}
                      placeholder="Interviews, waitlist, sales, competitor notes, user quotes, pilot results…"
                      className={`${inputClass} resize-y`}
                      style={inputStyle}
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="risks"
                      className={labelClass}
                      style={{ color: "var(--muted)" }}
                    >
                      Risks & mitigations
                    </label>
                    <textarea
                      id="risks"
                      name="risks"
                      value={form.risks}
                      onChange={handleChange}
                      rows={4}
                      placeholder="What could kill it? What will you do about that?"
                      className={`${inputClass} resize-y`}
                      style={inputStyle}
                    />
                  </div>

                  <Magnetic className="w-full" strength={0.12}>
                    <button
                      type="submit"
                      className="w-full rounded-2xl py-4 font-display text-lg font-bold transition hover:scale-[1.01] active:scale-[0.99]"
                      style={{
                        background: "var(--accent1)",
                        color: "var(--on-accent)",
                        boxShadow:
                          "0 18px 45px -18px color-mix(in srgb, var(--accent1) 80%, transparent)",
                      }}
                    >
                      Evaluate with CTRIQUEST™ →
                    </button>
                  </Magnetic>

                  <p
                    className="text-xs leading-relaxed"
                    style={{ color: "var(--muted)" }}
                  >
                    Scores are a local, deterministic evaluator — a thinking
                    tool, not investment advice. Strong scores mean “test this
                    next,” not “guaranteed to work.”
                  </p>
                </div>
              </form>
            </Reveal>

            <div ref={resultsRef} className="scroll-mt-28">
              <Reveal variant="up" delay={120} className="h-full">
                <section
                  aria-live="polite"
                  className="rounded-3xl border p-6 sm:p-8 lg:sticky lg:top-28"
                  style={{
                    background: "var(--card)",
                    borderColor: "var(--border)",
                    boxShadow:
                      "0 30px 80px -45px color-mix(in srgb, var(--accent2) 55%, transparent)",
                  }}
                >
                  {!report ? (
                    <div>
                      <p
                        className="text-xs font-semibold uppercase tracking-widest"
                        style={{ color: "var(--accent3)" }}
                      >
                        Report
                      </p>
                      <h2 className="mt-3 font-display text-3xl font-bold">
                        Your verdict appears here
                      </h2>
                      <p
                        className="mt-4 leading-relaxed"
                        style={{ color: "var(--muted)" }}
                      >
                        Fill the form, or load the Yimba sample to see the tool
                        in action. The report scores all eight CTRIQUEST™ lenses
                        and gives you the next three experiments.
                      </p>
                      <div className="mt-8 grid grid-cols-2 gap-3">
                        {ctriquest.letters.map(letter => (
                          <div
                            key={letter.letter}
                            className="rounded-2xl border p-4"
                            style={{
                              borderColor: "var(--border)",
                              background: "var(--bg)",
                            }}
                          >
                            <span
                              className="font-display text-2xl font-extrabold"
                              style={{ color: "var(--accent2)" }}
                            >
                              {letter.letter}
                            </span>
                            <p className="mt-1 text-sm font-semibold">
                              {letter.name}
                            </p>
                          </div>
                        ))}
                      </div>
                    </div>
                  ) : (
                    <div>
                      <div className="flex flex-col items-center gap-6 text-center sm:flex-row sm:text-left">
                        <ScoreRing score={report.overall} />
                        <div>
                          <p
                            className="text-xs font-semibold uppercase tracking-widest"
                            style={{ color: "var(--accent3)" }}
                          >
                            {report.input.name} · {report.verdict}
                          </p>
                          <h2 className="mt-2 font-display text-4xl font-extrabold">
                            {report.overall}/100
                          </h2>
                          <p
                            className="mt-3 leading-relaxed"
                            style={{ color: "var(--muted)" }}
                          >
                            {report.summary}
                          </p>
                        </div>
                      </div>

                      <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2">
                        <div
                          className="rounded-2xl border p-4"
                          style={{
                            borderColor: "var(--border)",
                            background: "var(--bg)",
                          }}
                        >
                          <h3
                            className="text-sm font-bold uppercase tracking-widest"
                            style={{ color: "var(--accent2)" }}
                          >
                            Strongest
                          </h3>
                          <ul className="mt-3 space-y-2 text-sm">
                            {report.strengths.map(item => (
                              <li key={item.letter}>
                                <strong>
                                  {item.letter} · {item.name}
                                </strong>{" "}
                                — {item.score}/100
                              </li>
                            ))}
                          </ul>
                        </div>
                        <div
                          className="rounded-2xl border p-4"
                          style={{
                            borderColor: "var(--border)",
                            background: "var(--bg)",
                          }}
                        >
                          <h3
                            className="text-sm font-bold uppercase tracking-widest"
                            style={{ color: "var(--accent3)" }}
                          >
                            Constraints
                          </h3>
                          <ul className="mt-3 space-y-2 text-sm">
                            {report.constraints.map(item => (
                              <li key={item.letter}>
                                <strong>
                                  {item.letter} · {item.name}
                                </strong>{" "}
                                — {item.score}/100
                              </li>
                            ))}
                          </ul>
                        </div>
                      </div>

                      <div className="mt-6 flex flex-wrap gap-3">
                        <button
                          type="button"
                          onClick={copyReport}
                          className="rounded-full px-5 py-3 text-sm font-bold transition hover:-translate-y-0.5"
                          style={{
                            background: "var(--accent2)",
                            color: "var(--bg)",
                          }}
                        >
                          {copied ? "Copied ✓" : "Copy report"}
                        </button>
                        <button
                          type="button"
                          onClick={downloadReport}
                          className="rounded-full border px-5 py-3 text-sm font-bold transition hover:-translate-y-0.5"
                          style={{
                            borderColor: "var(--border)",
                            color: "var(--text)",
                          }}
                        >
                          Download .md
                        </button>
                      </div>

                      <div className="mt-8 space-y-4">
                        {report.dimensions.map(item => (
                          <article
                            key={item.letter}
                            className="rounded-2xl border p-5"
                            style={{
                              borderColor: "var(--border)",
                              background: "var(--bg)",
                            }}
                          >
                            <div className="flex items-start justify-between gap-4">
                              <div className="flex items-center gap-3">
                                <span
                                  className="flex h-11 w-11 items-center justify-center rounded-full border-2 font-display text-lg font-extrabold"
                                  style={{
                                    borderColor: "var(--accent2)",
                                    color: "var(--accent2)",
                                    background:
                                      "color-mix(in srgb, var(--accent2) 10%, transparent)",
                                  }}
                                  aria-hidden="true"
                                >
                                  {item.letter}
                                </span>
                                <div>
                                  <h3 className="font-bold">{item.name}</h3>
                                  <p
                                    className="text-sm"
                                    style={{ color: "var(--muted)" }}
                                  >
                                    {item.question}
                                  </p>
                                </div>
                              </div>
                              <span className="font-display text-2xl font-extrabold">
                                {item.score}
                              </span>
                            </div>

                            <div
                              className="mt-4 h-2 overflow-hidden rounded-full"
                              role="progressbar"
                              aria-label={`${item.name} score`}
                              aria-valuemin={0}
                              aria-valuemax={100}
                              aria-valuenow={item.score}
                              style={{ background: "var(--border)" }}
                            >
                              <div
                                className="h-full rounded-full transition-all duration-700"
                                style={{
                                  width: `${item.score}%`,
                                  background:
                                    "linear-gradient(90deg, var(--accent1), var(--accent2))",
                                }}
                              />
                            </div>

                            <div className="mt-3 flex flex-wrap gap-2 text-xs font-semibold">
                              <span
                                className="rounded-full px-3 py-1"
                                style={{
                                  background: "var(--card)",
                                  color: "var(--accent2)",
                                }}
                              >
                                {item.verdict}
                              </span>
                              <span
                                className="rounded-full px-3 py-1"
                                style={{
                                  background: "var(--card)",
                                  color: "var(--muted)",
                                }}
                              >
                                Confidence: {item.confidence}
                              </span>
                              <span
                                className="rounded-full px-3 py-1"
                                style={{
                                  background: "var(--card)",
                                  color: "var(--muted)",
                                }}
                              >
                                Weight: {item.weight}%
                              </span>
                            </div>

                            <div className="mt-4 grid grid-cols-1 gap-4 text-sm leading-relaxed sm:grid-cols-2">
                              <div>
                                <h4
                                  className="font-bold"
                                  style={{ color: "var(--accent2)" }}
                                >
                                  Signals found
                                </h4>
                                <ul
                                  className="mt-2 list-disc space-y-1 pl-5"
                                  style={{ color: "var(--muted)" }}
                                >
                                  {item.signals.map(signal => (
                                    <li key={signal}>{signal}</li>
                                  ))}
                                </ul>
                              </div>
                              <div>
                                <h4
                                  className="font-bold"
                                  style={{ color: "var(--accent3)" }}
                                >
                                  Gaps
                                </h4>
                                <ul
                                  className="mt-2 list-disc space-y-1 pl-5"
                                  style={{ color: "var(--muted)" }}
                                >
                                  {item.gaps.map(gap => (
                                    <li key={gap}>{gap}</li>
                                  ))}
                                </ul>
                              </div>
                            </div>
                            <p className="mt-4 text-sm font-semibold">
                              Next: {item.nextAction}
                            </p>
                          </article>
                        ))}
                      </div>

                      <div
                        className="mt-8 rounded-2xl border p-5"
                        style={{
                          borderColor: "var(--accent2)",
                          background:
                            "color-mix(in srgb, var(--accent2) 8%, var(--bg))",
                        }}
                      >
                        <h3 className="font-display text-xl font-bold">
                          Next three experiments
                        </h3>
                        <ol className="mt-3 list-decimal space-y-2 pl-5 leading-relaxed">
                          {report.nextExperiments.map(experiment => (
                            <li key={experiment}>{experiment}</li>
                          ))}
                        </ol>
                      </div>
                    </div>
                  )}
                </section>
              </Reveal>
            </div>
          </div>
        </section>
      </div>
    </>
  );
}
