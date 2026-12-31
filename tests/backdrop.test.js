import test from 'node:test'
import assert from 'node:assert/strict'
import { blank, clean } from '../backend/lib/validate.js'

const site = { ...blank, title: 'A', url: 'https://example.com' }
const video = '/media/' + 'a'.repeat(64) + '.mp4'

test('custom backgrounds: defaults, valid video and rejected values', () => {
  assert.equal(clean(site).bgMode, 'preset')
  assert.equal(clean({ ...site, bgMode: 'video', bgVideo: video }).bgVideo, video)
  assert.throws(() => clean({ ...site, bgImage: video }))
  assert.throws(() => clean({ ...site, bgVideo: 'https://example.com/a.mp4' }))
  assert.throws(() => clean({ ...site, bgOpacity: 100 }))
})
