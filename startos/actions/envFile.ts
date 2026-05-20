import { mkdir, readFile, writeFile } from 'fs/promises'
import { dirname } from 'path'
import { sdk } from '../sdk'

export type EnvPatch = Record<string, string | null | undefined>

const envPath = () => sdk.volumes.main.subpath('.hermes/.env')

function quoteEnv(value: string): string {
  return `'${value.replace(/'/g, `'\\''`)}'`
}

function parseEnvLine(line: string): [string, string] | null {
  const trimmed = line.trim()
  if (!trimmed || trimmed.startsWith('#') || !trimmed.includes('=')) return null
  const idx = trimmed.indexOf('=')
  const key = trimmed.slice(0, idx).trim()
  const raw = trimmed.slice(idx + 1).trim()
  if (!/^[A-Za-z_][A-Za-z0-9_]*$/.test(key)) return null
  if (
    (raw.startsWith('"') && raw.endsWith('"')) ||
    (raw.startsWith("'") && raw.endsWith("'"))
  ) {
    return [key, raw.slice(1, -1)]
  }
  return [key, raw]
}

export async function readEnv(): Promise<Record<string, string>> {
  const text = await readFile(envPath(), 'utf-8').catch(() => '')
  const env: Record<string, string> = {}
  for (const line of text.split(/\r?\n/)) {
    const parsed = parseEnvLine(line)
    if (parsed) env[parsed[0]] = parsed[1]
  }
  return env
}

export async function mergeEnv(patch: EnvPatch) {
  const path = envPath()
  await mkdir(dirname(path), { recursive: true })
  const current = await readEnv()
  for (const [key, value] of Object.entries(patch)) {
    if (value == null || value === '') delete current[key]
    else current[key] = value
  }
  const ordered = Object.keys(current).sort()
  const body = ordered.map((key) => `${key}=${quoteEnv(current[key])}`).join('\n')
  await writeFile(
    path,
    '# Managed by StartOS actions. Edit carefully; actions may rewrite known keys.\n' +
      body +
      (body ? '\n' : ''),
    'utf-8',
  )
}
