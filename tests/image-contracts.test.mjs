import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  AspectRatioSchema,
  ImageSizeSchema,
  ImageBackgroundModeSchema,
  ImageThinkingLevelSchema,
  DepthColormapSchema,
  ImageColorDirectiveSchema,
  ImageFontDirectiveSchema,
  ImageBrandKitDirectiveSchema
} from '../dist/common.js';
import * as root from '../dist/index.js';
import {
  BasicImageSchema,
  CombineImagePromptsSchema,
  CreateIdeasSchema,
  DecomposeLayersSchema,
  PromptToImageSchema,
  QueueJobSchema
} from '../dist/jobs.js';

test('AspectRatioSchema includes panoramic ratios alongside existing ratios', () => {
  for (const ratio of ['1:1', '4:5', '16:9', '21:9', '1:4', '4:1', '1:8', '8:1']) {
    assert.equal(AspectRatioSchema.parse(ratio), ratio);
    assert.equal(root.AspectRatioSchema.parse(ratio), ratio);
  }
  assert.equal(AspectRatioSchema.safeParse('3:1').success, false);
});

test('Nano Banana 3 image generation & perception enums validate expected values', () => {
  for (const size of ['512', '1K', '2K', '4K', '8K']) {
    assert.equal(ImageSizeSchema.parse(size), size);
  }
  for (const bg of ['auto', 'transparent', 'opaque']) {
    assert.equal(ImageBackgroundModeSchema.parse(bg), bg);
  }
  for (const level of ['minimal', 'medium', 'high']) {
    assert.equal(ImageThinkingLevelSchema.parse(level), level);
  }
  for (const map of ['grayscale', 'inferno', 'magma', 'plasma', 'viridis']) {
    assert.equal(DepthColormapSchema.parse(map), map);
  }
});

test('Brand kit, hex color, and font directives validate strictly', () => {
  assert.deepEqual(
    ImageColorDirectiveSchema.parse({ hex: '#ff5a36', role: 'accent', name: 'Signal Orange' }),
    { hex: '#ff5a36', role: 'accent', name: 'Signal Orange' }
  );
  assert.equal(ImageColorDirectiveSchema.safeParse({ hex: 'ff5a36' }).success, false);
  assert.equal(ImageColorDirectiveSchema.safeParse({ hex: '#fff' }).success, false);

  assert.deepEqual(
    ImageFontDirectiveSchema.parse({ family: 'Fraunces', weight: 600, style: 'italic', role: 'display' }),
    { family: 'Fraunces', weight: 600, style: 'italic', role: 'display' }
  );
  assert.equal(ImageFontDirectiveSchema.safeParse({ family: '' }).success, false);

  const brand = ImageBrandKitDirectiveSchema.parse({
    name: 'Green House',
    colors: [{ hex: '#1A4D2E', role: 'primary' }],
    fonts: [{ family: 'Fraunces', role: 'headline' }],
    rules: ['Keep ample negative space around headline']
  });
  assert.equal(brand.name, 'Green House');
  assert.equal(brand.colors?.length, 1);
  assert.equal(brand.fonts?.length, 1);
});

test('Job schemas accept NB3 aspect ratios, style directives, and fusion sourceImageUrls', () => {
  const promptJob = QueueJobSchema.parse({
    process: 'prompt_to_image',
    params: {
      prompt: 'Editorial coffee bag mockup',
      aspectRatio: '4:1',
      colors: [{ hex: '#1A4D2E', role: 'primary' }],
      fonts: [{ family: 'Fraunces', role: 'headline' }],
      brandKit: { name: 'Roastery', rules: ['Keep margins clear'] },
      brandKitAssetUrls: ['https://example.com/logo.png']
    }
  });
  assert.equal(promptJob.params.aspectRatio, '4:1');
  assert.equal(PromptToImageSchema.safeParse({ prompt: 'test', aspectRatio: '99:1' }).success, false);

  const fusionJob = CombineImagePromptsSchema.parse({
    fusionId: 42,
    aspectRatio: '1:8',
    sourceImageUrls: ['https://example.com/a.png', 'https://example.com/b.png']
  });
  assert.equal(fusionJob.aspectRatio, '1:8');
  assert.equal(fusionJob.sourceImageUrls?.length, 2);

  const tooMany = Array.from({ length: 15 }, (_, i) => `https://example.com/${i}.png`);
  assert.equal(CombineImagePromptsSchema.safeParse({ fusionId: 1, sourceImageUrls: tooMany }).success, false);
  assert.equal(PromptToImageSchema.safeParse({ prompt: 't', brandKitAssetUrls: tooMany }).success, false);

  const videoPrompt = PromptToImageSchema.parse({
    prompt: 'Cinematic movie poster for this trailer',
    sourceVideoUrl: 'https://www.youtube.com/watch?v=aqz-KE-bpKQ',
    aspectRatio: '3:4',
  });
  assert.equal(videoPrompt.sourceVideoUrl, 'https://www.youtube.com/watch?v=aqz-KE-bpKQ');

  const videoBasic = BasicImageSchema.parse({
    title: 'Trailer Keyframe',
    sourceVideoUrl: 'gs://pixerate-videos/clip.mp4',
  });
  assert.equal(videoBasic.sourceVideoUrl, 'gs://pixerate-videos/clip.mp4');

  const videoIdeas = CreateIdeasSchema.parse({
    videoUrl: 'https://storage.googleapis.com/bucket/teaser.mp4',
    sourceVideoUrl: 'https://storage.googleapis.com/bucket/teaser.mp4',
    brandKit: { name: 'Studio' },
    maxIdeas: 4,
  });
  assert.equal(videoIdeas.videoUrl, 'https://storage.googleapis.com/bucket/teaser.mp4');
  assert.equal(videoIdeas.brandKit?.name, 'Studio');

  const decompose = QueueJobSchema.parse({
    process: 'decompose_layers',
    params: {
      generationId: 42,
      prompt: 'split foreground and clean plate',
      targetLayerCount: 4,
    },
  });
  assert.equal(decompose.params.generationId, 42);
  assert.equal(DecomposeLayersSchema.safeParse({ targetLayerCount: 1 }).success, false);
  assert.equal(DecomposeLayersSchema.safeParse({ targetLayerCount: 9 }).success, false);
  assert.equal(DecomposeLayersSchema.safeParse({}).success, false);
  assert.equal(DecomposeLayersSchema.safeParse({ imagePath: 'edits/a.png' }).success, true);
});
