import { hermesConfigYaml } from '../fileModels/hermesConfig.yaml'
import { hermesStateJson } from '../fileModels/hermesState.json'
import { i18n } from '../i18n'
import { sdk } from '../sdk'
import { mergeEnv, readEnv } from './envFile'

const { InputSpec, Value } = sdk

const providerValues = {
  openrouter: 'OpenRouter',
  anthropic: 'Anthropic',
  openai: 'OpenAI',
  'nous-api': 'Nous Portal API Key',
  gemini: 'Google Gemini',
  custom: 'Custom OpenAI-compatible',
}

const providerEnvKey: Record<string, string> = {
  openrouter: 'OPENROUTER_API_KEY',
  anthropic: 'ANTHROPIC_API_KEY',
  openai: 'OPENAI_API_KEY',
  'nous-api': 'NOUS_API_KEY',
  gemini: 'GOOGLE_API_KEY',
  custom: 'OPENAI_API_KEY',
}

const defaultModel: Record<string, string> = {
  openrouter: 'anthropic/claude-sonnet-4.6',
  anthropic: 'claude-sonnet-4-6',
  openai: 'gpt-4o',
  'nous-api': 'Hermes-4',
  gemini: 'gemini-2.5-pro',
  custom: 'model-name',
}

const inputSpec = InputSpec.of({
  provider: Value.select({
    name: i18n('Provider'),
    description: i18n('Hermes model provider to write into config.yaml'),
    default: 'openrouter',
    values: providerValues,
  }),
  model: Value.text({
    name: i18n('Model'),
    description: i18n(
      'Model identifier for the selected provider, for example anthropic/claude-sonnet-4.6 or gpt-4o.',
    ),
    required: true,
    default: 'anthropic/claude-sonnet-4.6',
    masked: false,
    placeholder: 'anthropic/claude-sonnet-4.6',
  }),
  apiKey: Value.text({
    name: i18n('API Key'),
    description: i18n('Stored in /data/.hermes/.env using the provider-specific variable name.'),
    required: true,
    default: null,
    masked: true,
    placeholder: 'paste API key',
  }),
  baseUrl: Value.text({
    name: i18n('Base URL'),
    description: i18n('Optional. Required for custom OpenAI-compatible endpoints.'),
    required: false,
    default: null,
    masked: false,
    placeholder: 'https://example.com/v1',
  }),
  reasoningEffort: Value.select({
    name: i18n('Reasoning Effort'),
    description: i18n('Default Hermes reasoning effort for supported providers.'),
    default: 'medium',
    values: {
      none: 'none',
      low: 'low',
      medium: 'medium',
      high: 'high',
      xhigh: 'xhigh',
    },
  }),
})

export const configureModel = sdk.Action.withInput(
  'configure-model',
  async ({ effects }) => ({
    name: i18n('Configure Model'),
    description: i18n('Configure Hermes provider, model, and API key.'),
    warning: i18n(
      'Prompts, files, tool outputs, and chat history may be sent to this external LLM provider according to Hermes configuration.',
    ),
    allowedStatuses: 'any',
    group: i18n('Configuration'),
    visibility: 'enabled',
  }),
  inputSpec,
  async ({ effects }) => {
    const cfg = await hermesConfigYaml.read((c) => c).once()
    const modelCfg = cfg?.model
    const provider =
      typeof modelCfg === 'object' && modelCfg && 'provider' in modelCfg
        ? String(modelCfg.provider)
        : 'openrouter'
    const model =
      typeof modelCfg === 'object' && modelCfg && 'default' in modelCfg
        ? String(modelCfg.default)
        : defaultModel[provider] || defaultModel.openrouter
    const env = await readEnv()
    const envKey = providerEnvKey[provider] || 'OPENAI_API_KEY'
    return {
      provider: (provider in providerValues ? provider : 'openrouter') as 'openrouter',
      model,
      apiKey: env[envKey] ?? '',
      baseUrl:
        typeof modelCfg === 'object' && modelCfg && 'base_url' in modelCfg
          ? String(modelCfg.base_url)
          : '',
      reasoningEffort: (['none', 'low', 'medium', 'high', 'xhigh'].includes(String((cfg?.agent as any)?.reasoning_effort))
        ? String((cfg?.agent as any).reasoning_effort)
        : 'medium') as 'none' | 'low' | 'medium' | 'high' | 'xhigh',
    }
  },
  async ({ effects, input }) => {
    const envKey = providerEnvKey[input.provider] || 'OPENAI_API_KEY'
    await mergeEnv({ [envKey]: input.apiKey })

    const model: Record<string, string> = {
      provider: input.provider,
      default: input.model,
      model: input.model,
    }
    if (input.baseUrl) model.base_url = input.baseUrl

    await hermesConfigYaml.merge(effects, {
      model,
      agent: {
        reasoning_effort: input.reasoningEffort,
      },
      terminal: {
        backend: 'local',
        cwd: '/data/workspace',
      },
    })
    await hermesStateJson.merge(effects, { modelConfigured: true })

    return {
      version: '1' as const,
      title: i18n('Model Configured'),
      message: i18n('Hermes model configuration was saved. Restart Hermes to reload it.'),
      result: {
        type: 'group' as const,
        value: [
          {
            type: 'single' as const,
            name: i18n('Provider'),
            description: null,
            value: input.provider,
            masked: false,
            copyable: false,
            qr: false,
          },
          {
            type: 'single' as const,
            name: i18n('Model'),
            description: null,
            value: input.model,
            masked: false,
            copyable: true,
            qr: false,
          },
          {
            type: 'single' as const,
            name: i18n('Environment Variable'),
            description: null,
            value: envKey,
            masked: false,
            copyable: false,
            qr: false,
          },
        ],
      },
    }
  },
)
