import assert from 'node:assert/strict'
import test from 'node:test'

import { attemptAuthorization, rotateAttemptsByPointer, usesPiAiHeaderAuth } from '../lib/pi-ai-auth.js'

test('attempt authorization uses the selected attempt secret, not the native profile key', () => {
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
  assert.equal(usesPiAiHeaderAuth({ provider: 'opencode-go' }), true)
  assert.equal(usesPiAiHeaderAuth({ provider: 'other-provider' }), false)
})

test('the round-robin pointer alternates a healthy two-key pool', () => {
  let pointer = 0
  const picked = []
  for (let request = 0; request < 4; request++) {
    const { attempts, start } = rotateAttemptsByPointer(['KEY_A', 'KEY_B'], pointer)
    picked.push(attempts[0])
    pointer = (start + 1) % attempts.length
  }
  assert.deepEqual(picked, ['KEY_A', 'KEY_B', 'KEY_A', 'KEY_B'])
})

test('the round-robin pointer wraps, tolerates missing state, and leaves one-key pools alone', () => {
  assert.deepEqual(rotateAttemptsByPointer(['A', 'B', 'C'], 5), { attempts: ['C', 'A', 'B'], start: 2 })
  assert.deepEqual(rotateAttemptsByPointer(['A', 'B', 'C'], undefined), { attempts: ['A', 'B', 'C'], start: 0 })
  assert.deepEqual(rotateAttemptsByPointer(['A', 'B'], -1), { attempts: ['A', 'B'], start: 0 })
  assert.deepEqual(rotateAttemptsByPointer(['A'], 3), { attempts: ['A'], start: null })
  assert.deepEqual(rotateAttemptsByPointer([], 3), { attempts: [], start: null })
})
