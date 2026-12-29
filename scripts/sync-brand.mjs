// Sync authoritative brand assets & local textures from brand/ into public/
import { cpSync, existsSync, mkdirSync, readdirSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { dirname, resolve } from 'node:path'

const here = dirname(fileURLToPath(import.meta.url))
const repoRoot = resolve(here, '..')
const brandDir = resolve(repoRoot, 'brand')
const publicDir = resolve(here, '../public')

mkdirSync(publicDir, { recursive: true })

const files = [
  'logo-mark.svg',
  'logo-mark-dark-bg.svg',
  'logo-lockup.svg',
  'logo-lockup-dark-bg.svg',
  'social-preview.png',
  'hero-terminal.svg',
  'favicon.ico',
]

const renamed = [
  ['favicon-mark.svg', 'favicon.svg'],
  ['apple-touch-icon-180.png', 'apple-touch-icon.png'],
]

for (const f of files) {
  cpSync(resolve(brandDir, f), resolve(publicDir, f))
}
for (const [src, dst] of renamed) {
  cpSync(resolve(brandDir, src), resolve(publicDir, dst))
}

const texturesSrc = resolve(brandDir, 'textures')
const texturesDst = resolve(publicDir, 'textures')
let texCount = 0
if (existsSync(texturesSrc)) {
  mkdirSync(texturesDst, { recursive: true })
  for (const name of readdirSync(texturesSrc)) {
    if (name.endsWith('.webp') || name.endsWith('.avif') || name.endsWith('.svg')) {
      cpSync(resolve(texturesSrc, name), resolve(texturesDst, name))
      texCount++
    }
  }
}

console.log(`synced ${files.length + renamed.length} brand assets + ${texCount} local textures -> public/`)
