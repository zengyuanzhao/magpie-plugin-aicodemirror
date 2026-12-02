import { expect, test } from "bun:test"
import server from "opencode-aicodemirror-auth/server"
import { AICodeMirrorAuthPlugin } from "opencode-aicodemirror-auth"
import { CHINA_ORIGIN, GLOBAL_ORIGIN, MODELS } from "./catalog.mjs"

test.each([
  [undefined, GLOBAL_ORIGIN],
  [CHINA_ORIGIN, CHINA_ORIGIN],
  ["https://invalid.example", GLOBAL_ORIGIN],
])("v2 registers one key login and maps each model to its wire protocol (%s)", async (baseURL, origin) => {
  let auth
  let source
  const integration = {}
  await server.setup({
    options: { baseURL },
    integration: { transform: (edit) => edit({
      method: { update(value) { auth = value } },
      update(id, update) { expect(id).toBe(auth.integrationID); update(integration) },
    }) },
    provider: { transform: (edit) => edit({ add(value) { source = value } }) },
  })
  expect(typeof AICodeMirrorAuthPlugin).toBe("function")
  expect(integration.name).toBe("AICodeMirror")
  expect(auth.method.type).toBe("key")
  expect(source.info.id).toBe("aicodemirror-plugin")
  expect(source.info.integrationID).toBe(auth.integrationID)
  expect(source.info.activation).toBe("auto")
  expect(source.models.map((m) => m.id)).toEqual(MODELS.map((m) => m.id))
  for (const model of source.models) {
    const claude = model.id.startsWith("claude-")
    expect(model.providerID).toBe(source.info.id)
    expect(model.package).toBe(claude
      ? "@opencode/ai/providers/anthropic-compatible"
      : "@opencode/ai/providers/openai-compatible/responses")
    expect(model.settings.baseURL).toBe(origin + (claude ? "/api/claudecode/v1" : "/v1"))
  }
})
