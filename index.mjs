import { GLOBAL_ORIGIN, CHINA_ORIGIN, ORIGINS, PROTOCOL, MODELS, pickBaseURL, endpoint, variants, cost } from "./catalog.mjs"

const PROVIDER = "aicodemirror"

function entry(m, origin = GLOBAL_ORIGIN) {
  const p = endpoint(m, origin)
  return {
    name: m.name,
    provider: { npm: p.npm, api: p.base },
    limit: { context: m.context, output: m.output },
    reasoning: true,
    tool_call: true,
    attachment: m.input.length > 1,
    modalities: { input: m.input, output: ["text"] },
    cost: cost(m),
    variants: variants(m),
  }
}

function configModels(origin) {
  return Object.fromEntries(MODELS.map((m) => [m.id, entry(m, origin)]))
}

function mergeModels(defaults, user) {
  const out = { ...defaults }
  for (const [id, value] of Object.entries(user ?? {})) {
    out[id] = out[id] ? { ...out[id], ...value } : value
  }
  return out
}

function model(m, origin = GLOBAL_ORIGIN) {
  const e = entry(m, origin)
  const p = endpoint(m, origin)
  return {
    id: m.id,
    providerID: PROVIDER,
    name: m.name,
    api: { id: m.id, url: p.base, npm: p.npm },
    status: "active",
    cost: {
      input: e.cost.input,
      output: e.cost.output,
      cache: { read: e.cost.cache_read, write: e.cost.cache_write },
    },
    limit: e.limit,
    options: {},
    headers: {},
    capabilities: {
      temperature: true,
      reasoning: true,
      attachment: e.attachment,
      toolcall: true,
      input: {
        text: true,
        image: m.input.includes("image"),
        audio: m.input.includes("audio"),
        video: m.input.includes("video"),
        pdf: m.input.includes("pdf"),
      },
      output: { text: true, image: false, audio: false, video: false, pdf: false },
      interleaved: false,
    },
    release_date: "",
    variants: e.variants,
  }
}

function staticModels(origin) {
  return Object.fromEntries(MODELS.map((m) => [m.id, model(m, origin)]))
}

function authHeaders(key) {
  return { authorization: `Bearer ${key}`, "x-api-key": key }
}

export const AICodeMirrorAuthPlugin = async (input, options) => {
  const configuredOrigin = pickBaseURL(options?.baseURL)
  const origin = () =>
    input?.magpie?.option(PROVIDER, "china_optimized") ? CHINA_ORIGIN : configuredOrigin

  return {
    config: async (cfg) => {
      const base = origin()
      cfg.provider ??= {}
      const was = cfg.provider[PROVIDER] ?? {}
      cfg.provider[PROVIDER] = {
        name: "AICodeMirror",
        npm: PROTOCOL.anthropic.npm,
        api: `${base}${PROTOCOL.anthropic.path}`,
        ...was,
        models: mergeModels(configModels(base), was.models),
      }
    },

    auth: {
      provider: PROVIDER,
      options: [
        {
          key: "china_optimized",
          label: "国内优化线路",
          description: "开启后使用 api.claudecode.net.cn；关闭时使用全球高保线路 api.aicodemirror.ai。",
        },
      ],
      methods: [{ type: "api", label: "AICodeMirror API Key", placeholder: "sk-…" }],
      async loader(getAuth) {
        const auth = await getAuth()
        if (auth?.type !== "api" || typeof auth.key !== "string" || !auth.key.trim()) return {}
        const key = auth.key.trim()
        return {
          apiKey: key,
          async fetch(request, init) {
            const headers = new Headers(init?.headers ?? request?.headers ?? {})
            headers.set("authorization", `Bearer ${key}`)
            headers.set("x-api-key", key)
            return fetch(request, { ...init, headers })
          },
        }
      },
    },

    provider: {
      id: PROVIDER,
      async models(provider, { auth } = {}) {
        if (auth?.type !== "api" || !auth.key) return provider.models
        return staticModels(origin())
      },
    },
  }
}

export const _internal = {
  PROVIDER,
  GLOBAL_ORIGIN,
  CHINA_ORIGIN,
  ORIGINS,
  PROTOCOL,
  MODELS,
  pickBaseURL,
  endpoint,
  variants,
  cost,
  entry,
  configModels,
  mergeModels,
  model,
  staticModels,
  authHeaders,
}
