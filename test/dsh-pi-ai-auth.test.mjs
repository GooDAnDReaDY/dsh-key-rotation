import assert from 'node:assert/strict'
import test from 'node:test'

import { attemptAuthorization, rotateAttemptsAfterLastUsed, usesPiAiHeaderAuth } from '../lib/pi-ai-auth.js'

test('attempt authorization is limited to the verified OpenAI-compatible model', () => {
  const store = {
    piAiHeaderAuth: true,
    pool: { provider: 'opencode-go' },
    attemptRef: 'KEY_A',
    attemptSecret: 'secret-from-attempt',
  }
  assert.equal(attemptAuthorization(store, { provider: 'opencode-go' }), 'Bearer secret-from-attempt')
  assert.equal(attemptAuthorization(store, { provider: 'other-provider' }), undefined)
  assert.equal(attemptAuthorization({ ...store, attemptSecret: undefined }, { provider: 'opencode-go' }), undefined)
  assert.equal(attemptAuthorization(undefined, { provider: 'opencode-go' }), undefined)
  assert.equal(usesPiAiHeaderAuth({ provider: 'opencode-go' }, 'deepseek-v4.1-flash'), true)
  assert.equal(usesPiAiHeaderAuth({ provider: 'opencode-go' }, 'another-wire-protocol-model'), false)
  assert.equal(usesPiAiHeaderAuth({ provider: 'other-provider' }, 'deepseek-v4.1-flash'), false)
})

test('round-robin alternates a healthy two-key pool after the last success', () => {
  const picked = []
  let lastUsed
  for (let request = 0; request < 4; request++) {
    const { attempts } = rotateAttemptsAfterLastUsed(['KEY_A', 'KEY_B'], lastUsed)
    lastUsed = attempts[0]
    picked.push(lastUsed)
  }
  assert.deepEqual(picked, ['KEY_A', 'KEY_B', 'KEY_A', 'KEY_B'])
})

test('round-robin on a filtered list does not skip healthy keys when the last-used key is cooled', () => {
  let lastUsed = 'A'
  const picked = []
  for (let request = 0; request < 4; request++) {
    const { attempts } = rotateAttemptsAfterLastUsed(['B', 'C'], lastUsed)
    lastUsed = attempts[0]
    picked.push(lastUsed)
  }
  assert.deepEqual(picked, ['B', 'C', 'B', 'C'])
  assert.deepEqual(rotateAttemptsAfterLastUsed(['B', 'C'], 'B'), { attempts: ['C', 'B'], start: 1 })
  assert.deepEqual(rotateAttemptsAfterLastUsed(['B', 'C'], 'C'), { attempts: ['B', 'C'], start: 0 })
})

test('round-robin handles missing last-used state and leaves small pools alone', () => {
  assert.deepEqual(rotateAttemptsAfterLastUsed(['A', 'B', 'C'], undefined), { attempts: ['A', 'B', 'C'], start: 0 })
  assert.deepEqual(rotateAttemptsAfterLastUsed(['A', 'B', 'C'], 'removed'), { attempts: ['A', 'B', 'C'], start: 0 })
  assert.deepEqual(rotateAttemptsAfterLastUsed(['A'], 'A'), { attempts: ['A'], start: null })
  assert.deepEqual(rotateAttemptsAfterLastUsed([], undefined), { attempts: [], start: null })
})
