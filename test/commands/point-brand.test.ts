import { test } from 'node:test'
import assert from 'node:assert/strict'
import { renderMenu } from '../../src/commands/main/menu.ts'

test('Point menu displays the project name', async () => {
  const menu = await renderMenu({ prefix: '.', isOwner: false, elapsedMs: 0, commands: [] })
  assert.ok(menu.startsWith('```\n✦ POINT · v1.4.0'))
})
