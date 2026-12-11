import { test } from 'node:test';
import assert from 'node:assert/strict';
import { VideoDeliverySpecSchema, VideoSpecCheckSchema, VideoTimecodeSchema } from '../dist/media.js';

const macPreview = {
  id: 'mac-app-store-preview',
  label: 'Mac App Store app preview',
  source: 'https://developer.apple.com/help/app-store-connect/reference/app-preview-specifications',
  checkedOn: '2026-12-11',
  width: 1920,
  height: 1080,
  durationSeconds: { min: 15, max: 30 },
  maxFps: 30,
  videoCodec: 'h264',
  profile: 'high',
  pixelFormat: 'yuv420p',
  audio: 'stereo-aac',
  maxBytes: 500_000_000,
  posterFrame: true,
};

test('a store preview spec parses', () => {
  assert.deepEqual(VideoDeliverySpecSchema.parse(macPreview), macPreview);
});

test('a spec needs a whole positive size, a known codec and audio rule', () => {
  assert.equal(VideoDeliverySpecSchema.safeParse({ ...macPreview, width: 1920.5 }).success, false);
  assert.equal(VideoDeliverySpecSchema.safeParse({ ...macPreview, videoCodec: 'vp9' }).success, false);
  assert.equal(VideoDeliverySpecSchema.safeParse({ ...macPreview, audio: 'mono' }).success, false);
  assert.equal(VideoDeliverySpecSchema.safeParse({ ...macPreview, checkedOn: '11/12/2026' }).success, false);
});

test('timecodes are HH:MM:SS:FF', () => {
  for (const ok of ['00:00:00:00', '00:00:05:01', '01:59:59:29']) assert.equal(VideoTimecodeSchema.safeParse(ok).success, true, ok);
  for (const bad of ['0:00:05:01', '00:00:05', '00:60:00:00', '00:00:05.01']) assert.equal(VideoTimecodeSchema.safeParse(bad).success, false, bad);
});

test('a spec check carries the probe and its problems', () => {
  const check = { specId: 'mac-app-store-preview', ok: false, problems: ['12.0 s long; it must run 15–30 s.'], probe: { width: 1920, height: 1080, pixelFormat: 'yuv420p', videoProfile: 'High' }, posterTimecode: '00:00:00:00' };
  assert.deepEqual(VideoSpecCheckSchema.parse(check), check);
});
