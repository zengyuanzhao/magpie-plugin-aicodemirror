const GLOBAL_ORIGIN = "https://api.aicodemirror.ai"
const CHINA_ORIGIN = "https://api.claudecode.net.cn"
const ORIGINS = [GLOBAL_ORIGIN, CHINA_ORIGIN]

const PROTOCOL = {
  anthropic: {
    npm: "@ai-sdk/anthropic",
    path: "/api/claudecode/v1",
  },
  responses: {
    npm: "@ai-sdk/openai",
    path: "/v1",
  },
}

const EFFORTS = ["low", "medium", "high"]
const BUDGET = { low: 4096, medium: 8192, high: 16_000 }
const CLAUDE = { protocol: "anthropic", context: 1_000_000, output: 128_000, input: ["text", "image", "pdf"] }
const OPENAI = { protocol: "responses", context: 1_050_000, output: 128_000, input: ["text", "image", "pdf"] }
const GEMINI = { protocol: "responses", context: 1_048_576, output: 65_536, input: ["text", "image"] }
const GROK = { protocol: "responses", context: 500_000, output: 500_000, input: ["text", "image"] }

const MODELS = [
  { ...CLAUDE, id: "claude-fable-5-2", name: "Claude Fable 5.2", cost: [8, 40, 10, 0.2] },
  { ...CLAUDE, id: "claude-fable-5-1", name: "Claude Fable 5.1", cost: [10, 50, 12.5, 0.25] },
  { ...CLAUDE, id: "claude-opus-5-5", name: "Claude Opus 5.5", cost: [4, 20, 5, 0.2] },
  { ...CLAUDE, id: "claude-sonnet-5-5", name: "Claude Sonnet 5.5", cost: [2, 10, 2.5, 0.1] },
  { ...CLAUDE, id: "claude-haiku-5-5", name: "Claude Haiku 5.5", cost: [0.1, 0.5, 0.125, 0.01] },
  { ...CLAUDE, id: "claude-opus-5", name: "Claude Opus 5", cost: [5, 25, 6.25, 0.5] },
  { ...CLAUDE, id: "claude-fable-5", name: "Claude Fable 5", cost: [10, 50, 12.5, 1] },
  { ...CLAUDE, id: "claude-sonnet-5", name: "Claude Sonnet 5", cost: [2, 10, 2.5, 0.2] },
  { ...CLAUDE, id: "claude-opus-4-8", name: "Claude Opus 4.8", output: 32_000, cost: [5, 25, 6.25, 0.5] },
  { ...CLAUDE, id: "claude-opus-4-7", name: "Claude Opus 4.7", cost: [5, 25, 6.25, 0.5] },
  { ...CLAUDE, id: "claude-opus-4-6", name: "Claude Opus 4.6", cost: [5, 25, 6.25, 0.5] },
  { ...CLAUDE, id: "claude-sonnet-4-6", name: "Claude Sonnet 4.6", output: 64_000, cost: [3, 15, 3.75, 0.3] },
  { ...CLAUDE, id: "claude-haiku-4-5-20251001", name: "Claude Haiku 4.5", context: 200_000, output: 64_000, cost: [1, 5, 1.25, 0.1] },

  { ...OPENAI, id: "gpt-6.2-astra", name: "GPT-6.2 Astra", cost: [8, 40, 10, 0.4] },
  { ...OPENAI, id: "gpt-6.2-sol", name: "GPT-6.2 Sol", cost: [2, 10, 2.5, 0.1] },
  { ...OPENAI, id: "gpt-6-astra", name: "GPT-6 Astra", cost: [10, 50, 12.5, 1] },
  { ...OPENAI, id: "gpt-6.1-terra", name: "GPT-6.1 Terra", cost: [1, 5, 1.25, 0.05] },
  { ...OPENAI, id: "gpt-6.1-sol", name: "GPT-6.1 Sol", cost: [2, 10, 2.5, 0.1] },
  { ...OPENAI, id: "gpt-6-sol", name: "GPT-6 Sol", cost: [2, 10, 2.5, 0.2] },
  { ...OPENAI, id: "gpt-5.6-sol", name: "GPT-5.6 Sol", context: 1_000_000, cost: [5, 30, 6.25, 0.5] },
  { ...OPENAI, id: "gpt-5.6-terra", name: "GPT-5.6 Terra", context: 1_000_000, cost: [2, 12, 2.5, 0.2] },

  { ...GEMINI, id: "gemini-4-hydrogen", name: "Gemini 4 Hydrogen", cost: [1.5, 7.5, 0, 0.075] },
  { ...GEMINI, id: "gemini-4-carbon", name: "Gemini 4 Carbon", cost: [2, 10, 0, 0.1] },
  { ...GEMINI, id: "gemini-4-argon", name: "Gemini 4 Argon", output: 32_768, cost: [2, 10, 0, 0.1] },
  { ...GEMINI, id: "gemini-3.8-flash", name: "Gemini 3.8 Flash", cost: [0.75, 3.75, 0, 0.075] },
  { ...GEMINI, id: "gemini-3-flash-preview", name: "Gemini 3 Flash Preview", cost: [0.5, 3, 0, 0.05] },

  { ...GROK, id: "grok-4.7", name: "Grok 4.7", input: ["text", "image", "pdf"], cost: [2, 6, 0, 0.5] },
  { ...GROK, id: "grok-4.6", name: "Grok 4.6", cost: [2, 6, 0, 0.5] },
  { ...GROK, id: "grok-4.5", name: "Grok 4.5", cost: [2, 6, 0, 0.3] },
  { ...GROK, id: "grok-build-0.1", name: "Grok Build 0.1", context: 256_000, output: 256_000, input: ["text", "image", "pdf"], cost: [1, 2, 0, 0.2] },
].map((m) => ({ ...m, efforts: EFFORTS }))

function pickBaseURL(value) {
  const origin = typeof value === "string" ? value.trim().replace(/\/+$/, "") : ""
  return ORIGINS.includes(origin) ? origin : GLOBAL_ORIGIN
}

function endpoint(m, origin = GLOBAL_ORIGIN) {
  const p = PROTOCOL[m.protocol]
  return { npm: p.npm, base: `${origin}${p.path}` }
}

function variants(m) {
  return Object.fromEntries(
    m.efforts.map((effort) =>
      m.protocol === "anthropic"
        ? [effort, { thinking: { type: "enabled", budgetTokens: BUDGET[effort] } }]
        : [effort, { reasoningEffort: effort }],
    ),
  )
}

function cost(m) {
  return {
    input: m.cost[0],
    output: m.cost[1],
    cache_read: m.cost[3],
    cache_write: m.cost[2],
  }
}

export { GLOBAL_ORIGIN, CHINA_ORIGIN, ORIGINS, PROTOCOL, MODELS, pickBaseURL, endpoint, variants, cost }
