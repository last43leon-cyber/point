import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'

// Keep Point's fork identity and update/install paths from drifting back upstream.
const root = join(import.meta.dirname, '..', '..')
const packageJson = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8'))
const lock = JSON.parse(readFileSync(join(root, 'package-lock.json'), 'utf8'))
const installer = readFileSync(join(root, 'install.sh'), 'utf8')
const updater = readFileSync(join(root, 'src', 'lib', 'updater.ts'), 'utf8')

test('Point package metadata is consistent with the lockfile', () => {
  assert.equal(packageJson.name, 'point-whatsapp-bot')
  assert.equal(lock.name, packageJson.name)
  assert.equal(lock.packages[''].name, packageJson.name)
})

test('installer clones Point and defaults to the main branch', () => {
  assert.match(installer, /REPO="https:\/\/github\.com\/last43leon-cyber\/point\.git"/)
  assert.match(installer, /BRANCH="\$\{POINT_BRANCH:-main\}"/)
  assert.match(installer, /git clone --depth 1 --branch "\$BRANCH" "\$REPO" point/)
})

test('updater tracks Point main, not Wakaru master', () => {
  assert.match(updater, /origin\/main/)
  assert.doesNotMatch(updater, /origin\/master/)
})
