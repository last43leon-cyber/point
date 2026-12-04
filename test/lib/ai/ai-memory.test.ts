import { after, test } from 'node:test'
import assert from 'node:assert/strict'
import { mkdtemp, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

const dir = await mkdtemp(join(tmpdir(), 'wakaru-memory-'))
process.env.WAKARU_DATA_DIR = dir
const mem = await import('../../../src/lib/ai/aiMemory.ts')
const disk = await import('../../../src/lib/disk.ts')

after(async () => {
  disk.flushAll()
  await disk.whenIdle()
  await rm(dir, { recursive: true, force: true })
  delete process.env.WAKARU_DATA_DIR
})

test('facts are deduped and capped', () => {
  mem.addFacts('chat:one', ['suka kopi', 'Suka Kopi', 'tinggal di Bandung'])
  assert.deepEqual(mem.getMemory('chat:one').facts, ['suka kopi', 'tinggal di Bandung'])
  for (let i = 0; i < 15; i++) mem.addFacts('chat:one', [`fact ${i}`])
  assert.equal(mem.getMemory('chat:one').facts.length, 10)
})

test('summary is trimmed to the budget', () => {
  mem.setSummary('chat:two', 'x'.repeat(1_000))
  assert.equal(mem.getMemory('chat:two').summary.length, 600)
})

test('oldest keys are pruned beyond the cap', () => {
  for (let i = 0; i < mem.MEMORY_MAX_KEYS + 1; i++) mem.addFacts(`k${i}`, [`v${i}`])
  assert.equal(mem.getMemory('k0').facts.length, 0)
  assert.deepEqual(mem.getMemory(`k${mem.MEMORY_MAX_KEYS}`).facts, [`v${mem.MEMORY_MAX_KEYS}`])
})

test('Arabic explicit remember and forget intents work', () => {
  assert.equal(mem.handleMemoryIntent('arabic:user', 'تذكر أني أحب البرمجة'), 'remembered')
  assert.deepEqual(mem.getMemory('arabic:user').facts, ['أني أحب البرمجة'])
  assert.equal(mem.handleMemoryIntent('arabic:user', 'احفظ: أتعلم البرمجة'), 'remembered')
  assert.deepEqual(mem.getMemory('arabic:user').facts, ['أني أحب البرمجة', 'أتعلم البرمجة'])
  assert.equal(mem.handleMemoryIntent('arabic:user', 'امسح الذاكرة'), 'forgot')
  assert.deepEqual(mem.getMemory('arabic:user').facts, [])
})

test('memory keys keep different users isolated', () => {
  mem.addFacts('user:a', ['A'])
  mem.addFacts('user:b', ['B'])
  assert.deepEqual(mem.getMemory('user:a').facts, ['A'])
  assert.deepEqual(mem.getMemory('user:b').facts, ['B'])
})

test('automatic memory skips contact and credential data', async () => {
  const key = 'auto-memory-safety'
  const history = Array.from({ length: 6 }, (_, i) => ({ role: (i % 2 ? 'assistant' : 'user') as 'assistant' | 'user', content: 'ordinary chat' }))
  mem.scheduleMemoryRefresh(key, history, async () => JSON.stringify({
    summary: 'User likes coding. Phone: 5551234567',
    facts: ['Likes programming', 'Email: test@example.com', 'API token: abc123secret', 'Enjoys debugging'],
  }))
  for (let i = 0; i < 30 && mem.getMemory(key).facts.length === 0; i++) {
    await new Promise((resolve) => setTimeout(resolve, 10))
  }
  assert.deepEqual(mem.getMemory(key).facts, ['Likes programming', 'Enjoys debugging'])
  assert.equal(mem.getMemory(key).summary, '')
})

test('clearing memory prevents a pending automatic refresh from restoring it', async () => {
  const key = 'auto-memory-clear-race'
  const history = Array.from({ length: 6 }, (_, i) => ({ role: (i % 2 ? 'assistant' : 'user') as 'assistant' | 'user', content: 'ordinary chat' }))
  let resolveRefresh!: (value: string) => void
  const pending = new Promise<string>((resolve) => { resolveRefresh = resolve })
  mem.scheduleMemoryRefresh(key, history, () => pending)
  mem.clearMemory(key)
  resolveRefresh(JSON.stringify({ summary: 'Should not return', facts: ['should not return'] }))
  await new Promise((resolve) => setTimeout(resolve, 20))
  assert.deepEqual(mem.getMemory(key).facts, [])
  assert.equal(mem.getMemory(key).summary, '')
})

test('clear removes one key only', () => {
  mem.addFacts('chat:keep', ['keep'])
  mem.addFacts('chat:drop', ['drop'])
  mem.clearMemory('chat:drop')
  assert.deepEqual(mem.getMemory('chat:keep').facts, ['keep'])
  assert.deepEqual(mem.getMemory('chat:drop').facts, [])
})
