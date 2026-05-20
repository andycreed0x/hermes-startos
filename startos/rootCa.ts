import { SubContainer, T } from '@start9labs/start-sdk'
import { appendFile } from 'fs/promises'
import { sdk } from './sdk'

export async function installRootCA(
  effects: T.Effects,
  subcontainer: SubContainer<typeof sdk.manifest>,
) {
  const hostnames = [`${sdk.manifest.id}.startos`]
  const certs = await sdk.getSslCertificate(effects, hostnames).const()
  const [rootCa] = certs.slice(-1)

  await subcontainer.writeFile('/usr/share/ca-certificates/startos-root-ca.crt', rootCa)
  await appendFile(
    `${subcontainer.rootfs}/etc/ca-certificates.conf`,
    'startos-root-ca.crt\n',
  )
  await subcontainer.execFail(['update-ca-certificates'], { user: 'root' })
}
