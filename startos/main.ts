import { mkdir } from 'fs/promises'
import { hermesStateJson } from './fileModels/hermesState.json'
import { startCliConfigYaml } from './fileModels/startCliConfig.yaml'
import { i18n } from './i18n'
import { installRootCA } from './rootCa'
import { sdk } from './sdk'
import { apiPort, dashboardPort, mainMounts } from './utils'

export const main = sdk.setupMain(async ({ effects }) => {
  console.info(i18n('Starting Hermes Agent'))

  const osIp = await sdk.getOsIp(effects)
  await mkdir(sdk.volumes.main.subpath('.startos'), { recursive: true })
  await startCliConfigYaml.merge(effects, { host: `https://${osIp}` })

  const apiKey = await hermesStateJson.read((s) => s.apiServer.key).const(effects)
  if (!apiKey) {
    throw new Error(i18n('Hermes API token is missing. Run the Set API Token action.'))
  }

  const hermesSub = await sdk.SubContainer.of(
    effects,
    { imageId: 'main' },
    mainMounts(),
    'hermes-sub',
  )

  return sdk.Daemons.of(effects)
    .addOneshot('install-root-ca', {
      subcontainer: hermesSub,
      exec: {
        fn: async (subcontainer) => {
          await installRootCA(effects, subcontainer)
          return null
        },
      },
      requires: [],
    })
    .addOneshot('chown', {
      subcontainer: hermesSub,
      exec: {
        command: ['chown', '-R', 'node:node', '/data'],
      },
      requires: [],
    })
    .addDaemon('primary', {
      subcontainer: hermesSub,
      exec: {
        command: ['/usr/local/bin/hermes-startos-entrypoint'],
        user: 'node',
        env: {
          HOME: '/data',
          HERMES_HOME: '/data/.hermes',
          HERMES_ACCEPT_HOOKS: '1',
          HERMES_DASHBOARD: '1',
          HERMES_DASHBOARD_TUI: '1',
          HERMES_DASHBOARD_HOST: '0.0.0.0',
          HERMES_DASHBOARD_PORT: dashboardPort.toString(),
          HERMES_GATEWAY_HEALTH_URL: `http://127.0.0.1:${apiPort}`,
          API_SERVER_ENABLED: 'true',
          API_SERVER_HOST: '0.0.0.0',
          API_SERVER_PORT: apiPort.toString(),
          API_SERVER_KEY: apiKey,
          TERMINAL_CWD: '/data/workspace',
          NODE_EXTRA_CA_CERTS: '/etc/ssl/certs/ca-certificates.crt',
        },
      },
      ready: {
        display: i18n('Hermes API'),
        fn: () =>
          sdk.healthCheck.checkWebUrl(
            effects,
            `http://hermes.startos:${apiPort}/health`,
            {
              successMessage: i18n('Hermes API server is ready'),
              errorMessage: i18n('Hermes API server is not ready'),
            },
          ),
        gracePeriod: 60_000,
      },
      requires: ['install-root-ca', 'chown'],
    })
})
