import { test } from 'node:test'
import assert from 'node:assert/strict'
import { intlPhone } from './phone.ts'

test('a local or international number gives one international form', () => {
  assert.equal(intlPhone('0431 888 288'), '+61431888288')
  assert.equal(intlPhone('+61 431 888 288'), '+61431888288')
  assert.equal(intlPhone('(04) 3188 8288'), '+61431888288')
})
