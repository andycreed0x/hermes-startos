import { FileHelper, z } from '@start9labs/start-sdk'
import { sdk } from '../sdk'

const shape = z.object({
  host: z.string().optional().catch(undefined),
})

export const startCliConfigYaml = FileHelper.yaml(
  { base: sdk.volumes.main, subpath: '.startos/config.yaml' },
  shape,
)
