import { configureModel } from '../actions/configureModel'
import { connectTelegram } from '../actions/connectTelegram'
import { i18n } from '../i18n'
import { sdk } from '../sdk'

export const installTasks = sdk.setupOnInit(async (effects, kind) => {
  if (kind !== 'install') return
  await sdk.action.createOwnTask(effects, configureModel, 'critical', {
    reason: i18n('Configure an AI provider and model before using Hermes.'),
  })
  await sdk.action.createOwnTask(effects, connectTelegram, 'important', {
    reason: i18n('Connect a messaging channel such as Telegram, or use the API/dashboard manually.'),
  })
})
