import { sdk } from './sdk'

export const apiPort = 8642
export const dashboardPort = 9119

// Keep aligned with the StartOS 0.4.0 target used by the OpenClaw wrapper.
export const STARTOS_VERSION = '0.4.0-alpha.20'

export function mainMounts() {
  return sdk.Mounts.of().mountVolume({
    volumeId: 'main',
    subpath: null,
    mountpoint: '/data',
    readonly: false,
  })
}
