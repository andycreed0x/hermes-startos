import { FileHelper, z } from '@start9labs/start-sdk'
import { sdk } from '../sdk'

const shape = z
  .object({
    model: z.any().optional().catch(undefined),
    terminal: z.any().optional().catch(undefined),
    agent: z.any().optional().catch(undefined),
    platform_toolsets: z.any().optional().catch(undefined),
    platforms: z.any().optional().catch(undefined),
  })
  .passthrough()

export const hermesConfigYaml = FileHelper.yaml(
  { base: sdk.volumes.main, subpath: '.hermes/config.yaml' },
  shape,
)
