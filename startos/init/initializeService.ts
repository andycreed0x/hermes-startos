import { mkdir, writeFile } from 'fs/promises'
import { utils } from '@start9labs/start-sdk'
import { hermesConfigYaml } from '../fileModels/hermesConfig.yaml'
import { hermesStateJson } from '../fileModels/hermesState.json'
import { startCliConfigYaml } from '../fileModels/startCliConfig.yaml'
import { sdk } from '../sdk'

async function writeIfMissing(path: string, content: string) {
  await writeFile(path, content, { encoding: 'utf-8', flag: 'wx' }).catch((err: NodeJS.ErrnoException) => {
    if (err.code !== 'EEXIST') throw err
  })
}

export const initializeService = sdk.setupOnInit(async (effects, kind) => {
  const osIp = await sdk.getOsIp(effects)
  await mkdir(sdk.volumes.main.subpath('.hermes/skills'), { recursive: true })
  await mkdir(sdk.volumes.main.subpath('.hermes/logs'), { recursive: true })
  await mkdir(sdk.volumes.main.subpath('.hermes/sessions'), { recursive: true })
  await mkdir(sdk.volumes.main.subpath('.startos'), { recursive: true })
  await mkdir(sdk.volumes.main.subpath('workspace'), { recursive: true })

  await startCliConfigYaml.merge(effects, { host: `https://${osIp}` })

  const existingKey = await hermesStateJson.read((s) => s.apiServer.key).once()
  if (!existingKey) {
    await hermesStateJson.merge(effects, {
      apiServer: {
        key: utils.getDefaultString({ charset: 'a-z,A-Z,0-9', len: 48 }),
      },
    })
  }

  const currentConfig = await hermesConfigYaml.read((config) => config).once()
  const defaultPatch: Record<string, unknown> = {}

  if (!currentConfig?.terminal) {
    defaultPatch.terminal = {
      backend: 'local',
      cwd: '/data/workspace',
    }
  }

  if (!currentConfig?.agent) {
    defaultPatch.agent = {
      gateway_timeout: 0,
      restart_drain_timeout: 180,
      reasoning_effort: 'medium',
    }
  } else {
    const agentPatch: Record<string, unknown> = {}
    if (currentConfig.agent.gateway_timeout === undefined) agentPatch.gateway_timeout = 0
    if (currentConfig.agent.restart_drain_timeout === undefined) agentPatch.restart_drain_timeout = 180
    if (Object.keys(agentPatch).length > 0) defaultPatch.agent = agentPatch
  }

  if (!currentConfig?.platform_toolsets) {
    defaultPatch.platform_toolsets = {
      cli: ['hermes-cli'],
      telegram: ['hermes-telegram'],
      api_server: ['hermes-cli'],
    }
  }

  if (Object.keys(defaultPatch).length > 0) {
    await hermesConfigYaml.merge(effects, defaultPatch)
  }

  await writeIfMissing(
    sdk.volumes.main.subpath('workspace/README.md'),
    '# Hermes StartOS Workspace\n\nThis directory is persisted in the StartOS `main` volume and is the default working directory for Hermes terminal/file tools. Do not store high-value secrets here unless you intend Hermes and configured LLM providers to see them.\n',
  )
  await writeIfMissing(
    sdk.volumes.main.subpath('workspace/AGENTS.md'),
    '# StartOS Hermes workspace\n\n- You are running inside a StartOS service container.\n- Persistent Hermes state is in `/data/.hermes`.\n- Default workspace is `/data/workspace`.\n- Treat host/server administration as dangerous; do not run `start-cli` commands unless the user explicitly asks and understands the risk.\n- Do not exfiltrate secrets from `/data/.hermes/.env`, `/data/.startos`, or service config.\n',
  )
  await writeIfMissing(
    sdk.volumes.main.subpath('.hermes/HERMES.md'),
    '# Hermes on StartOS\n\nThis profile is managed by the StartOS Hermes package. Configure models and channels through StartOS Actions when possible.\n',
  )
})
