import { sdk } from '../sdk'
import { configureModel } from './configureModel'
import { connectTelegram } from './connectTelegram'
import { doctor } from './doctor'
import { setApiToken } from './setApiToken'

export const actions = sdk.Actions.of()
  .addAction(setApiToken)
  .addAction(configureModel)
  .addAction(connectTelegram)
  .addAction(doctor)
