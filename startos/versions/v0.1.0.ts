import { IMPOSSIBLE, VersionInfo } from '@start9labs/start-sdk'

export const v_0_1_0 = VersionInfo.of({
  version: '0.1.0:1',
  releaseNotes: {
    en_US: 'Initial experimental Hermes Agent wrapper for StartOS 0.4.0.',
  },
  migrations: {
    up: async ({ effects }) => {},
    down: IMPOSSIBLE,
  },
})
