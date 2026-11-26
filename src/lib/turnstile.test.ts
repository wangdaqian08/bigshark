import { test } from 'node:test'
import assert from 'node:assert/strict'
import { isTestKey, testSecretOnLiveSite } from './turnstile.ts'

test('Cloudflare test keys are recognised, real ones are not', () => {
  for (const k of [
    '1x00000000000000000000AA',
    '2x00000000000000000000AB',
    '1x0000000000000000000000000000000AA',
  ])
    assert.ok(isTestKey(k), k)
  for (const k of ['0x4AAAAAAAexample', '', '1x1234']) assert.ok(!isTestKey(k), k)
})

test('a test secret is refused only on a launched site that sends email', () => {
  const secret = '1x0000000000000000000000000000000AA'
  assert.equal(testSecretOnLiveSite(secret, { skeleton: false, demo: false }), true) // launched: no spam check
  assert.equal(testSecretOnLiveSite(secret, { skeleton: true, demo: false }), false) // before launch: the stand-in
  assert.equal(testSecretOnLiveSite(secret, { skeleton: false, demo: true }), false) // preview: sends nothing
  assert.equal(testSecretOnLiveSite('real-secret', { skeleton: false, demo: false }), false)
})
