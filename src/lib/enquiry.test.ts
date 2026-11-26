import { test } from 'node:test'
import assert from 'node:assert/strict'
import { parseEnquiry, jobSize, HONEYPOT } from './enquiry.ts'
import { checkPhotos } from './photos.ts'
import { text } from './text.ts'

test('photos: up to 5 images, 25 MB in total', () => {
  const mb = 1024 * 1024
  assert.equal(checkPhotos([]), null)
  assert.equal(
    checkPhotos([
      { type: 'image/jpeg', size: 4 * mb },
      { type: 'image/heic', size: 3 * mb },
    ]),
    null,
  )
  assert.equal(checkPhotos(Array(6).fill({ type: 'image/png', size: mb })), 'tooMany')
  assert.equal(checkPhotos([{ type: 'application/pdf', size: mb }]), 'notImage')
  assert.equal(
    checkPhotos([
      { type: 'image/jpeg', size: 20 * mb },
      { type: 'image/jpeg', size: 6 * mb },
    ]),
    'tooBig',
  )
  // A browser that cannot show HEIC sends it with no type: the extension decides.
  assert.equal(checkPhotos([{ type: '', size: mb, name: 'IMG_1234.HEIC' }]), null)
  assert.equal(checkPhotos([{ type: '', size: mb, name: 'photo.jpeg' }]), null)
  assert.equal(checkPhotos([{ type: '', size: mb, name: 'quote.pdf' }]), 'notImage')
  assert.equal(checkPhotos([{ type: '', size: mb, name: 'no-extension' }]), 'notImage')
  assert.equal(checkPhotos([{ type: 'application/octet-stream', size: mb, name: 'IMG_1234.HEIC' }]), null)
  assert.equal(checkPhotos([{ type: 'application/octet-stream', size: mb, name: 'x.pdf' }]), 'notImage')
  assert.equal(checkPhotos([{ type: 'application/pdf', size: mb, name: 'fake.heic' }]), 'notImage')
  assert.equal(text('en').errors.photos.tooBig, 'The photos add up to more than 25 MB. Please choose fewer.')
})

const good = {
  name: 'Sam Lee',
  phone: '0400 000 000',
  email: 'sam@example.com',
  suburb: 'Newtown',
  houseType: 'Terrace',
  message: 'New ensuite',
}

test('accepts a complete enquiry', () => {
  const r = parseEnquiry(good)
  assert.ok(r.ok && !r.spam)
  assert.equal(r.ok && r.value.suburb, 'Newtown')
})

test('email is optional, phone is not', () => {
  assert.ok(parseEnquiry({ ...good, email: '' }).ok)
  assert.equal(parseEnquiry({ ...good, phone: '' }).ok, false)
})

test('rejects a bad email and an unknown home type', () => {
  assert.equal(parseEnquiry({ ...good, email: 'not-an-email' }).ok, false)
  assert.equal(parseEnquiry({ ...good, houseType: 'Castle' }).ok, false)
})

test('strips line breaks from single-line fields so they cannot inject email headers', () => {
  const r = parseEnquiry({ ...good, name: 'Sam\r\nBcc: x@example.com' })
  assert.ok(r.ok && !/[\r\n]/.test(r.value.name))
})

test('services: none, one or several, kept in list order; unknown ones rejected', () => {
  const none = parseEnquiry(good)
  assert.ok(none.ok && none.value.services.length === 0)
  const one = parseEnquiry({ ...good, services: 'move' })
  assert.deepEqual(one.ok && one.value.services, ['move'])
  const many = parseEnquiry({ ...good, services: ['lighting', 'full', 'full'] })
  assert.deepEqual(many.ok && many.value.services, ['full', 'lighting'])
  assert.equal(parseEnquiry({ ...good, services: ['full', 'pool'] }).ok, false)
})

test('job size is the largest service ticked', () => {
  assert.equal(jobSize(['lighting', 'full']), 'large')
  assert.equal(jobSize(['lighting', 'move']), 'medium')
  assert.equal(jobSize(['lighting']), 'small')
  assert.equal(jobSize([]), null)
})

test('a filled honeypot is flagged as spam', () => {
  const r = parseEnquiry({ ...good, [HONEYPOT]: 'Acme' })
  assert.ok(r.ok && r.spam)
})

test('fields that autofill fills are never the honeypot', () => {
  for (const name of ['company', 'organization', 'name', 'email', 'url', 'website', 'nickname', 'address'])
    assert.ok(!HONEYPOT.toLowerCase().includes(name), `${HONEYPOT} contains "${name}"`)
  const r = parseEnquiry({ ...good, company: 'Acme Pty Ltd', organization: 'Acme' })
  assert.ok(r.ok && !r.spam, 'an autofilled company is a real enquiry')
})

test('a form from a Chinese page gets its errors in Chinese', () => {
  const r = parseEnquiry({ lang: 'zh', name: '', phone: '0412 345 678', suburb: 'Ryde' })
  assert.deepEqual(r, { ok: false, error: '请填写您的姓名。' })
  assert.equal(parseEnquiry({ name: '', phone: '0412 345 678', suburb: 'Ryde' }).ok, false)
  assert.equal(text('zh').errors.photos.tooMany, '最多可选 5 张照片。')
})
