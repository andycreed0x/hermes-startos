import { hermesConfigYaml } from '../fileModels/hermesConfig.yaml'
import { hermesStateJson } from '../fileModels/hermesState.json'
import { i18n } from '../i18n'
import { sdk } from '../sdk'
import { mergeEnv, readEnv } from './envFile'

const { InputSpec, Value } = sdk

const inputSpec = InputSpec.of({
  botToken: Value.text({
    name: i18n('Bot Token'),
    description: i18n('Telegram bot token from @BotFather.'),
    required: true,
    default: null,
    masked: true,
    placeholder: '123456789:ABC...',
  }),
  allowedUsers: Value.text({
    name: i18n('Allowed Users'),
    description: i18n(
      'Optional comma-separated Telegram user IDs. Strongly recommended; empty means Hermes may allow broader access depending on upstream defaults.',
    ),
    required: false,
    default: null,
    masked: false,
    placeholder: '123456789,987654321',
  }),
  requireMention: Value.toggle({
    name: i18n('Require Mention'),
    description: i18n('Require bot mention in Telegram groups.'),
    default: true,
  }),
})

export const connectTelegram = sdk.Action.withInput(
  'connect-telegram',
  async ({ effects }) => ({
    name: i18n('Connect Telegram'),
    description: i18n('Configure a Telegram bot for the Hermes gateway.'),
    warning: i18n(
      'Telegram messages may trigger Hermes tool use. Use an allowlist and do not connect this bot to untrusted chats.',
    ),
    allowedStatuses: 'any',
    group: i18n('Channels'),
    visibility: 'enabled',
  }),
  inputSpec,
  async ({ effects }) => {
    const env = await readEnv()
    return {
      botToken: env.TELEGRAM_BOT_TOKEN ?? '',
      allowedUsers: env.TELEGRAM_ALLOWED_USERS ?? '',
      requireMention: (env.TELEGRAM_REQUIRE_MENTION ?? 'true') !== 'false',
    }
  },
  async ({ effects, input }) => {
    await mergeEnv({
      TELEGRAM_BOT_TOKEN: input.botToken,
      TELEGRAM_ALLOWED_USERS: input.allowedUsers || null,
      TELEGRAM_REQUIRE_MENTION: input.requireMention ? 'true' : 'false',
    })
    await hermesConfigYaml.merge(effects, {
      platforms: {
        telegram: {
          reply_to_mode: 'first',
        },
      },
      platform_toolsets: {
        telegram: ['hermes-telegram'],
      },
    })
    await hermesStateJson.merge(effects, { telegramConfigured: true })

    return {
      version: '1' as const,
      title: i18n('Telegram Configured'),
      message: i18n('Telegram was configured. Restart Hermes for the gateway to reconnect.'),
      result: null,
    }
  },
)
