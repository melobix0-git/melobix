import { test, after } from "node:test";
import assert from "node:assert/strict";
import handler from "../netlify/functions/ai.mjs";

const originalFetch = globalThis.fetch;
const originalEnv = { ...process.env };
after(() => {
  globalThis.fetch = originalFetch;
  for (const key of ["GROQ_API_KEY", "GROQ_MODEL", "OPENAI_API_KEY"]) {
    if (originalEnv[key] === undefined) delete process.env[key];
    else process.env[key] = originalEnv[key];
  }
});
const request = payload =>
  new Request("https://example.com/api/ai", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
const chat = {
  messages: [{ role: "user", content: "What services do you offer?" }],
};

test("Groq handles chat and JSON evaluation; failures do not fall back", async () => {
  process.env.GROQ_API_KEY = "test-only-key";
  process.env.OPENAI_API_KEY = "unused-test-key";
  delete process.env.GROQ_MODEL;
  let calls = 0;
  let payload;
  globalThis.fetch = async (url, options) => {
    calls++;
    assert.equal(url, "https://api.groq.com/openai/v1/chat/completions");
    assert.equal(options.headers.Authorization, "Bearer test-only-key");
    payload = JSON.parse(options.body);
    return Response.json({
      choices: [
        {
          message: {
            content: payload.response_format
              ? JSON.stringify({
                  overall: 65,
                  summary: "Test report",
                  dimensions: [],
                })
              : "Hello from Groq",
          },
        },
      ],
    });
  };
  let res = await handler(request(chat));
  assert.equal(res.status, 200);
  assert.equal((await res.json()).provider, "groq");
  assert.equal(payload.model, "openai/gpt-oss-20b");
  assert.equal(payload.messages[0].role, "system");

  process.env.GROQ_MODEL = "custom-model";
  res = await handler(
    request({
      mode: "ctriquest",
      idea: {
        name: "StudyLoop",
        oneLiner: "A daily revision planner for university students.",
        problem: "Students struggle to organize their revision schedule.",
        solution: "Create a daily study plan based on their course notes.",
      },
    })
  );
  assert.equal(res.status, 200);
  const data = await res.json();
  assert.equal(data.provider, "groq");
  assert.equal(data.report.dimensions.length, 8);
  assert.equal(payload.model, "custom-model");
  assert.deepEqual(payload.response_format, { type: "json_object" });

  globalThis.fetch = async () => {
    calls++;
    return Response.json(
      { error: { message: "private diagnostic" } },
      { status: 429 }
    );
  };
  const before = calls;
  res = await handler(request(chat));
  assert.equal(res.status, 429);
  assert.equal(calls, before + 1);
  assert.ok(!(await res.text()).includes("private diagnostic"));

  globalThis.fetch = async () => Response.json({ choices: [] });
  res = await handler(request(chat));
  assert.equal(res.status, 502);
});
