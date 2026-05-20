import { FileHelper, z } from '@start9labs/start-sdk'
import { sdk } from '../sdk'

const shape = z.object({
  apiServer: z
    .object({
      key: z.string().optional().catch(undefined),
    })
    .catch(() => ({})),
  modelConfigured: z.boolean().optional().catch(false),
  telegramConfigured: z.boolean().optional().catch(false),
})

export const hermesStateJson = FileHelper.json(
  { base: sdk.volumes.main, subpath: '.hermes/startos.json' },
  shape,
)
