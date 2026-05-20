import { utils } from '@start9labs/start-sdk'
import { hermesStateJson } from '../fileModels/hermesState.json'
import { i18n } from '../i18n'
import { sdk } from '../sdk'

export const setApiToken = sdk.Action.withoutInput(
  'set-api-token',
  async ({ effects }) => {
    const hasToken = !!(await hermesStateJson.read((s) => s.apiServer.key).once())
    return {
      name: hasToken ? i18n('Reset API Token') : i18n('Set API Token'),
      description: i18n('Generate the token required for the Hermes API server.'),
      warning: hasToken
        ? i18n('Existing API clients using the old token will stop working after restart.')
        : null,
      allowedStatuses: 'any',
      group: i18n('Configuration'),
      visibility: 'enabled',
    }
  },
  async ({ effects }) => {
    const key = utils.getDefaultString({ charset: 'a-z,A-Z,0-9', len: 48 })
    await hermesStateJson.merge(effects, { apiServer: { key } })
    return {
      version: '1' as const,
      title: i18n('API Token Generated'),
      message: i18n('Use this as a Bearer token for the Hermes API server. Restart Hermes to reload it.'),
      result: {
        type: 'single' as const,
        name: i18n('API Token'),
        description: null,
        value: key,
        masked: true,
        copyable: true,
        qr: false,
      },
    }
  },
)
