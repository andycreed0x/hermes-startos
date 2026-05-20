import { setupManifest } from '@start9labs/start-sdk'
import { STARTOS_VERSION } from '../utils'
import { installAlert, long, short } from './i18n'

export const manifest = setupManifest({
  id: 'hermes',
  title: 'Hermes Agent',
  license: 'MIT',
  packageRepo: 'https://github.com/Start9-Community/hermes-startos',
  upstreamRepo: 'https://github.com/NousResearch/hermes-agent',
  marketingUrl: 'https://hermes-agent.nousresearch.com/docs/',
  donationUrl: null,
  docsUrls: ['https://hermes-agent.nousresearch.com/docs/'],
  description: { short, long },
  volumes: ['main'],
  images: {
    main: {
      source: {
        dockerBuild: {
          workdir: '.',
          buildArgs: {
            STARTOS_VERSION,
          },
        },
      },
      arch: ['x86_64', 'aarch64'],
    },
  },
  alerts: {
    install: installAlert,
    update: null,
    uninstall: null,
    restore: null,
    start: null,
    stop: null,
  },
  dependencies: {},
})
