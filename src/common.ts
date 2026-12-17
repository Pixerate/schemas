import { z } from "zod";

/**
 * Basic contracts shared by the root entry and the grouped entry points (aspect ratios,
 * resolutions, frame and attachment inputs). Grouped modules import these from here, never
 * from ./index.ts, which re-exports them and would create an import cycle.
 */

// --- Aspect Ratios ---
export const AspectRatioSchema = z.enum([
  "1:1",
  "2:3",
  "3:2",
  "3:4",
  "4:3",
  "4:5",
  "5:4",
  "9:16",
  "16:9",
  "21:9",
  "1:4",
  "4:1",
  "1:8",
  "8:1"
]);
export type AspectRatio = z.infer<typeof AspectRatioSchema>;

// --- Image Generation & Perception Contracts ---
export const ImageSizeSchema = z.enum(["512", "1K", "2K", "4K", "8K"]);
export type ImageSize = z.infer<typeof ImageSizeSchema>;

export const ImageBackgroundModeSchema = z.enum(["auto", "transparent", "opaque"]);
export type ImageBackgroundMode = z.infer<typeof ImageBackgroundModeSchema>;

export const ImageThinkingLevelSchema = z.enum(["minimal", "medium", "high"]);
export type ImageThinkingLevel = z.infer<typeof ImageThinkingLevelSchema>;

export const DepthColormapSchema = z.enum(["grayscale", "inferno", "magma", "plasma", "viridis"]);
export type DepthColormap = z.infer<typeof DepthColormapSchema>;

export const ImageColorDirectiveSchema = z.object({
  hex: z.string().regex(/^#[0-9a-fA-F]{6}$/),
  role: z.string().optional(),
  name: z.string().optional()
});
export type ImageColorDirective = z.infer<typeof ImageColorDirectiveSchema>;

export const ImageFontDirectiveSchema = z.object({
  family: z.string().min(1),
  weight: z.union([z.string(), z.number()]).optional(),
  style: z.enum(["normal", "italic"]).optional(),
  role: z.string().optional()
});
export type ImageFontDirective = z.infer<typeof ImageFontDirectiveSchema>;

export const ImageBrandKitDirectiveSchema = z.object({
  name: z.string().optional(),
  colors: z.array(ImageColorDirectiveSchema).optional(),
  fonts: z.array(ImageFontDirectiveSchema).optional(),
  rules: z.array(z.string()).optional()
});
export type ImageBrandKitDirective = z.infer<typeof ImageBrandKitDirectiveSchema>;

// --- Service Client ---
export const ServiceClientSchema = z.enum([
  "pixerate",
  "slopmachine",
  "social",
  "surrealui",
  "surreal-ui",
  "symphonia",
  "flair",
  "operative",
  "uchiage",
  "jazzpaint",
  "swash",
  "unknown"
]);
export type ServiceClient = z.infer<typeof ServiceClientSchema>;

export const VideoAspectRatioSchema = z.enum(["9:16", "16:9"]);
export type VideoAspectRatio = z.infer<typeof VideoAspectRatioSchema>;

export const VideoResolutionSchema = z.enum(["360p", "720p", "1080p", "4k", "360P", "720P", "1080P", "4K"]);
export type VideoResolution = z.infer<typeof VideoResolutionSchema>;

export const VideoFrameImageSchema = z.union([
  z.string(),
  z.object({
    bytesBase64Encoded: z.string().optional(),
    data: z.string().optional(),
    mimeType: z.string().optional()
  })
]);
export type VideoFrameImage = z.infer<typeof VideoFrameImageSchema>;

export const VideoAttachmentSchema = z.union([
  z.string(),
  z.object({
    bytesBase64Encoded: z.string().optional(),
    data: z.any().optional(),
    mimeType: z.string().optional(),
    url: z.string().optional()
  })
]);
export type VideoAttachment = z.infer<typeof VideoAttachmentSchema>;
