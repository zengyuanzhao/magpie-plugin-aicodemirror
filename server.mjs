import { MODELS, endpoint, pickBaseURL, variants } from "./catalog.mjs"

// A separate ID lets an existing hand-configured provider keep its models and credentials.
const providerID = "aicodemirror-plugin"
const packages = {
  anthropic: "@opencode/ai/providers/anthropic-compatible",
  responses: "@opencode/ai/providers/openai-compatible/responses",
}

function modelInfo(model, origin) {
  const [input, output, write, read] = model.cost
  return {
    id: model.id,
    modelID: model.id,
    providerID,
    name: model.name,
    package: packages[model.protocol],
    settings: { baseURL: endpoint(model, origin).base },
    capabilities: { tools: true, temperature: true, input: model.input, output: ["text"] },
    variants: Object.entries(variants(model)).map(([id, settings]) => ({ id, settings })),
    cost: [{ input, output, cache: { read, write } }],
    limit: { context: model.context, output: model.output },
    time: { released: 0 },
    status: "active",
    enabled: true,
  }
}

export default {
  id: "aicodemirror.provider",
  async setup(ctx) {
    const origin = pickBaseURL(ctx.options.baseURL)
    await ctx.integration.transform((editor) => {
      editor.method.update({
        integrationID: providerID,
        method: { type: "key", label: "AICodeMirror API Key" },
      })
      editor.update(providerID, (integration) => {
        integration.name = "AICodeMirror"
      })
    })
    await ctx.provider.transform((editor) => {
      editor.add({
        info: {
          id: providerID,
          name: "AICodeMirror",
          integrationID: providerID,
          activation: "auto",
          package: packages.anthropic,
        },
        models: MODELS.map((model) => modelInfo(model, origin)),
      })
    })
  },
}
