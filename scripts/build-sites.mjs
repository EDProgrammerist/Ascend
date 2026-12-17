import { cpSync, existsSync, mkdirSync, readdirSync, rmSync, writeFileSync } from 'node:fs'
import { execFileSync } from 'node:child_process'
import { basename, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = fileURLToPath(new URL('..', import.meta.url))
const web = join(root, 'web')
const dir = join(root, 'build', 'ascend')
const site = join(web, 'ascend')
const project = join(root, 'apps', 'ascend')
const requested = process.argv.slice(2)
if (!requested.every((app) => app === 'ascend')) {
  throw Error('Choose ascend or leave the name out.')
}

const headers = `/*
  X-Content-Type-Options: nosniff
  Referrer-Policy: no-referrer
  X-Frame-Options: SAMEORIGIN
  Permissions-Policy: camera=(), microphone=(), geolocation=()
`
const copy = (src, dest) =>
  cpSync(src, dest, {
    recursive: true,
    filter: (path) => !basename(path).startsWith('.') &&
      !path.endsWith('.webp.json') && !path.endsWith('.map') &&
      basename(path) !== 'metadata.json',
  })

console.log('Building Ascend')
const expo = join(project, 'node_modules', 'expo', 'bin', 'cli')
if (!existsSync(expo)) throw Error('Run npm ci in apps/ascend first.')
execFileSync(process.execPath, [
  expo, 'export', '--platform', 'web', '--output-dir', join(site, 'app'),
], {
  cwd: project,
  stdio: 'inherit',
  env: { ...process.env, CI: '1', EMBEDDED_DEMO: '1', EXPO_NO_TELEMETRY: '1' },
})

rmSync(dir, { recursive: true, force: true })
mkdirSync(dir, { recursive: true })
copy(site, dir)
copy(join(web, 'shared'), join(dir, 'shared'))
copy(join(web, 'EXPO-LICENSE.txt'), join(dir, 'EXPO-LICENSE.txt'))
// Serve the Expo entry point on refresh without rewriting JS, media or font requests.
const screens = readdirSync(join(project, 'src', 'app'), { recursive: true })
  .map((file) => basename(file))
  .filter((file) => /^[a-z][a-z-]*\.tsx$/.test(file) && file !== 'index.tsx')
  .map((file) => '/app/' + basename(file, '.tsx') + ' /app/ 200')
writeFileSync(join(dir, '_redirects'), screens.sort().join('\n') + '\n')
writeFileSync(join(dir, '_headers'), headers)
