import { i18n } from './i18n'
import { sdk } from './sdk'
import { apiPort, dashboardPort } from './utils'

export const setInterfaces = sdk.setupInterfaces(async ({ effects }) => {
  const dashboardHost = sdk.MultiHost.of(effects, 'dashboard-multi')
  const dashboardOrigin = await dashboardHost.bindPort(dashboardPort, {
    protocol: 'http',
  })
  const dashboard = sdk.createInterface(effects, {
    name: i18n('Dashboard'),
    id: 'dashboard',
    description: i18n(
      'Experimental Hermes dashboard. It can expose API keys and agent controls; use only on trusted development servers.',
    ),
    type: 'ui',
    masked: false,
    schemeOverride: null,
    username: null,
    path: '',
    query: {},
  })

  const apiHost = sdk.MultiHost.of(effects, 'api-multi')
  const apiOrigin = await apiHost.bindPort(apiPort, { protocol: 'http' })
  const api = sdk.createInterface(effects, {
    name: i18n('API Server'),
    id: 'api',
    description: i18n(
      'OpenAI-compatible Hermes API server. Use the generated API token from the Set API Token action.',
    ),
    type: 'api',
    masked: false,
    schemeOverride: null,
    username: null,
    path: '',
    query: {},
  })

  return [await dashboardOrigin.export([dashboard]), await apiOrigin.export([api])]
})
