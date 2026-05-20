import { i18n } from '../i18n'
import { sdk } from '../sdk'
import { mainMounts } from '../utils'

export const doctor = sdk.Action.withoutInput(
  'doctor',
  async ({ effects }) => ({
    name: i18n('Run Doctor'),
    description: i18n('Run `hermes doctor` inside the service container.'),
    warning: null,
    allowedStatuses: 'any',
    group: i18n('Diagnostics'),
    visibility: 'enabled',
  }),
  async ({ effects }) => {
    const result = await sdk.SubContainer.withTemp(
      effects,
      { imageId: 'main' },
      mainMounts(),
      'hermes-doctor',
      async (subc) =>
        subc.exec(['hermes', 'doctor'], {
          user: 'root',
          env: { HOME: '/data', HERMES_HOME: '/data/.hermes' },
        }),
    )
    const output = `${result.stdout || ''}\n${result.stderr || ''}`.trim()
    return {
      version: '1' as const,
      title: result.exitCode === 0 ? i18n('Doctor Passed') : i18n('Doctor Report'),
      message: output.slice(0, 6000) || i18n('No output.'),
      result: null,
    }
  },
)
