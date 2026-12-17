# @pixerate/schemas

## 2.23.0

### Minor Changes

- 0c584c0: `ServiceClientSchema` (and the Swift `ServiceClient` enum) gain `jazzpaint` and `swash`, so model calls and analytics can say which native app made them.

## 2.22.0

### Minor Changes

- c0d5382: Add an optional `focus` to the text-lead requests (`JazzTextLeadRequest` and `JazzTextLeadV2Request`): the UTF-16 range of the sentence the writer just edited in the middle of `paragraph`, so the server can read it with the most care. Swash's as-you-type checks only look behind each word as it is typed, so an edit in the middle of a sentence can leave slips after it. Also generated into JSON Schema and Swift.

## 2.21.0

### Minor Changes

- 3a57d73: Text lead: requests carry `engagementMode` (`copyedit` or `ghostwrite`, absent means `copyedit`), and a pause suggestion may be a `tone` rewrite of the paragraph, which only a `ghostwrite` request gets (`JazzTextLeadSuggestionKindSchema`).

## 2.20.0

### Minor Changes

- a963afc: Add `VideoDeliverySpecSchema` (what a destination such as an App Store preview takes: exact size, duration range, frame-rate cap, codec, profile, pixel format, audio rule, size and bit-rate limits, whether it shows a poster frame), `VideoSpecCheckSchema` (a file checked against one) and `VideoTimecodeSchema` (`HH:MM:SS:FF`). `MediaProbeResultSchema` gains optional `pixelFormat` and `videoProfile`.

## 2.19.0

### Minor Changes

- 80d379a: Add `sourceVideoUrl` / `videoUrl` to image and ideation job schemas for Nano Banana 3 video-to-image generation, and add `DecomposeLayersSchema` (`decompose_layers`) for on-demand multi-layer scene decomposition.

## 2.18.0

### Minor Changes

- 79ec671: Add optional `aspectRatio`, `colors`, `fonts`, `brandKit`, and `brandKitAssetUrls` fields to image job schemas (`PromptToImageSchema`, `BasicImageSchema`, `BasicVariantSchema`, `BasicIterationSchema`, `ApplyEditsSchema`, `CombineImagePromptsSchema`, `CreateIdeasSchema`) plus `sourceImageUrls` on `CombineImagePromptsSchema`.

## 2.17.0

### Minor Changes

- 1524a92: Add Nano Banana 3 image contracts: panoramic aspect ratios (1:4, 4:1, 1:8, 8:1), ImageSizeSchema (with 512/8K), ImageBackgroundModeSchema, ImageThinkingLevelSchema, DepthColormapSchema, and ImageColorDirective/ImageFontDirective/ImageBrandKitDirective schemas.

## 2.16.0

### Minor Changes

- be38528: Add text dream contracts (`JazzTextDreamKindSchema`, `JazzTextDreamBeatSchema`, `JazzTextDreamSchema`, `JazzTextDreamRequestSchema`, `JazzTextDreamResponseSchema`) and optional ephemeral dream metadata on `JazzTextLeadV2RequestSchema`, `JazzTextEditSchema`, and `JazzTextFeedbackItemSchema`.

## 2.15.0

### Minor Changes

- d7bd6f1: Add `runtime_error` signal type, `fingerprint` / `fingerprints` fields, and `ClientErrorSourceSchema` / `ClientErrorItemSchema` / `ClientErrorBatchSchema` contracts to `@pixerate/schemas/insights`.

## 2.14.0

### Minor Changes

- 953d2cf: Text lead v1: add `acceptsUnchanged` to `JazzTextLeadRequestSchema` and `unchanged` to `JazzTextLeadResponseSchema` (and the generated Swift `TextLeadRequest` / `TextLeadResponse`). A client that sends `acceptsUnchanged: true` understands a response with `unchanged: true`, which means "keep your current genre, palette and disabled rules, no suggestions"; the response still carries placeholder `genre` / `palette` / `why` so older parsers accept it. Servers may skip their model call and answer `unchanged` only when the request set the flag; older clients, which rebuild their settings from every response, keep getting a full answer.

## 2.13.0

### Minor Changes

- 80c25ff: Paradigms' chrome and engine kits (Pixerate/surreal-ui#38): `UiChromePart` (a baseline type the host draws around an engine, its `role`, the state field it `binds` and option `labels`) as `chrome` on `UiDescriptor` and `UIComponentType`, and on `UiDescriptor` the strings-only `kits` an `html-page` engine inlines and what it `needs` from the host (`UiEngineNeed`: `script`, `webgl`, `motion`).

## 2.12.0

### Minor Changes

- 83630ca: Encodings for data visuals and paradigms (Pixerate/surreal-ui#38): `UiEncodingSchema` says how to read one part of a visual: a `channel` (bar length, needle angle, colour), the data `field` it shows and its `meaning`, or `decoration: true` for a part that shows no data, so readers know not to read it as data. `UiDescriptor.encodings` lets a provider list them for an item, and `UIComponentType.encodings` carries them on the type. A data channel must name its field and decoration must not; the Zod schema checks this, and the exported JSON Schema (and Swift) cannot express it. JSON Schemas and Swift regenerated.

## 2.11.0

### Minor Changes

- 8e22382: Generate Swift `Codable` types for the `genui` module (`Genui.swift`) via `scripts/gen-swift.mjs`, handling colliding enum case names and top-level dictionary/union schemas.

## 2.10.0

### Minor Changes

- 5265551: Add the request / response relay records to `@pixerate/schemas/realtime`: `RelayHostRecordSchema`, `RelayCallRecordSchema` and `RelayResultRecordSchema`, used by `@pixerate/realtime`'s RTDB relay (application data is stored as JSON text) (a browser tab answering calls from a server).

## 2.9.0

### Minor Changes

- 98eefef: Add `AgentInteractionSourceSchema` (`{ url, title?, redirectUrl? }`) and an optional `sources` array on `AgentInteractionResultSchema` (Pixerate/agent-core#105). This lets an interaction's cited web pages travel on the result itself instead of in `metadata.sources`. The Swift types are regenerated.

## 2.8.0

### Minor Changes

- b0f21ef: Add UI dream contracts (#89). `@pixerate/schemas/genui` gains `UiDreamRequest` and `UiDreamResult` (the `ui_dream` endpoint's bodies: stills, and an optional clip between two of them that is always a ref), `UiDreamAnalysis` (version 1: layout elements with 0–1 boxes, components mapped to the catalog with provenance, states, transitions with named motion, a11y, conflicts and dropped items) and `UiDreamComparison`, now an optional `LookResult.dream`. `@pixerate/schemas/jazz` gains `JazzUiDream` (with `JazzUiDreamMedium` and `JazzUiDreamGroup`, also in Swift), and `JazzDreamDropReason` gains `dismissed`. All additive.

## 2.7.0

### Minor Changes

- d3991cc: Add weekly opportunity contracts to `@pixerate/schemas/insights` (`OpportunitySchema`, `OpportunityStatusSchema`, `OpportunityMetricsSchema`, `OpportunityFunnelDropSchema`, `OpportunityScorePartsSchema`, `OpportunityStatusUpdateSchema`) with generated Swift types, for piggyback's `OpportunitySynthesizer` and opportunities route (Pixerate/piggyback#18).

## 2.6.0

### Minor Changes

- b0a4da4: Fallbacks for data visuals and paradigms (Pixerate/surreal-ui#38): `UiDescriptor.fallback` names the baseline type an item falls back to where it can't run (no WebGL or script, reduced motion), matching `UIComponentType.fallback`. `UiFallbackSchema` (`{ implements, props }`) is what a provider's runtime makes from the item's data, and `UiTablePropsSchema` (`caption`, `columns`, `rows`, `rowHeaders`) is the baseline `table`'s props, so providers can produce a table fallback without depending on a component library. JSON Schemas exported.

## 2.5.0

### Minor Changes

- 6d3070e: Jazz usage proposals (Pixerate/jazz#53): a `usage-friction` proposal kind, optional `routes` on `JazzDomain` (route-template prefixes that map a screen to a domain), and `JazzUsageOpportunity` (with `JazzUsageMetrics`, `JazzUsageFunnelDrop` and `JazzUsageReportStatus`), the shape a host maps its usage source's opportunities to.

## 2.4.0

### Minor Changes

- 861c521: Add milestone events (`action: "milestone"` and `milestone: { name, props? }`), versioned flow specs (`FlowSpecSchema`), `flow_progress` on `SessionSummary`, `flow_id` on `Finding`, and generated Swift types (`Insights.swift`) for `@pixerate/schemas/insights`.

## 2.3.0

### Minor Changes

- 30a1f4f: Add text lead v2 for Swash, with jazz on the server (Pixerate/schemas#87): `JazzTextLeadV2Request` (observations of what changed since the last turn, per-rule `JazzTextRuleStats`, batched feedback and a `tier`), `JazzTextLeadV2Response` (suggested `JazzTextEdit`s with an id, `kind`, UTF-16 range, replacement or structural action, confidence, `why` and `assist`/`suggest` mode, plus `genre` and the server-only `holdBack`, `why` and `fuelBalance`) and the free feedback call `JazzTextFeedbackRequest` / `JazzTextFeedbackResponse` (`POST /api/agent/text-feedback`). `JAZZ_TEXT_ON_DEVICE_EDIT_KINDS` and `JAZZ_TEXT_SERVER_ONLY_FIELDS` mark what an on-device answer fills in. Also generated into Swift. The v1 `JazzTextLeadRequest` / `JazzTextLeadResponse` are deprecated but unchanged.

## 2.2.0

### Minor Changes

- fe388d8: Add `@pixerate/schemas/insights` subpath with Session, Signal, IngestBatch, SessionSummary, and Finding contracts for `@pixerate/piggyback` and SlopStats. The insights schemas are also re-exported from the package root. The insights actor type is `InsightsActorTypeSchema` (`"human" | "agent"`), separate from realtime's `ActorTypeSchema`.

## 2.1.0

### Minor Changes

- 7e8cac5: Jazz: dream contracts for the paint duet (`@pixerate/schemas/jazz`). `JazzDream` is an image of where a painting could go, made by an image model and kept across pauses as reference for the bandleader; it is never painted. Adds `JazzDreamRequest` and `JazzDreamResponse` (the bodies of `POST /api/agent/paint-dream`), `JazzDreamImage`, `JazzDreamElement` and `JazzDreamDropReason`, with JSON Schema and Swift types.

## 2.0.0

### Major Changes

- 1129b06: Require zod 4 (`^4.6.6`) and drop zod 3 support. The type declarations were still generated with zod 3,
  so under zod 4 an enum type such as `TeamRole` resolved to the array's methods and properties, and
  `Record<TeamRole, …>` stopped compiling in consumers. The schemas are now written and typed against
  zod 4, which also removes zod 3.25.76 (GHSA-mrhx-c7xc-m3w5, no zod 3 fix) from consumer installs.
  
  Consumers must install zod 4 and use zod 4 APIs wherever they compose these schemas with their own
  (`z.record` needs a key schema; `.default({})` on an object with nested defaults is now `.prefault({})`).
  Runtime parsing and the published `json-schema/` output are unchanged.

## 1.54.0

### Minor Changes

- cde9cf9: Add `ComplimentarySubscriptionSchema` and an optional `complimentary` field on `Organization` and `Team`, for subscriptions granted free of charge by an admin.

## 1.53.0

### Minor Changes

- 6e508b3: Add `JudgeMediaArgsSchema` and `MediaJudgementQuestionSchema` to `@pixerate/schemas/media`: arguments of the `judge_media` agent tool, which asks a decision model typed questions (`yes_no`, `choice`, `score`) about one to six images, videos or audio clips in one call.

## 1.52.0

### Minor Changes

- 2ae2ddd: Skills can hold binary files such as reference pictures. `skillContentHashInput` now takes a binary file as `{ path, sha256 }` (its bytes' sha256) and adds it as `path NUL sha256:<hex> NUL`; text files are unchanged, so a skill with no binary files hashes exactly as before and recorded `contentHash`es stay valid (`SKILL_CONTENT_HASH_FORMAT` is 2). Text and binary are told apart by extension: `skillFileEncoding`, `skillFileMediaType`, `SKILL_TEXT_FILE_EXTENSIONS`, `SKILL_BINARY_FILE_EXTENSIONS` (png, jpg, jpeg, webp, gif, avif, pdf, woff, woff2, ttf, otf). `SkillFile` gains an optional `encoding`. Passing a binary path with text content now throws.

## 1.51.0

### Minor Changes

- 501942c: Support zod 4 (≥ 4.6.6, which fixes GHSA-mrhx-c7xc-m3w5) alongside zod 3: the `zod` dependency is now `^3.23.8 || ^4.6.6`. Enum-keyed records (`platforms`, `harnesses`, `packages`, notification `channels`) stay partial under zod 4 via `z.partialRecord`, and `JazzPolicySchema`'s `tempo`/`budget` still fill their defaults from nothing (zod 4 `.prefault`). zod 3 behaviour and the exported JSON Schema are unchanged.

## 1.50.0

### Minor Changes

- 7159e29: Add contracts for skills and generated UI.
  
  - New `@pixerate/schemas/skills` entry (also re-exported from the root and generated into Swift): `SkillManifest`, `SkillKind` with `BUILT_IN_SKILL_KINDS`, `SkillLayer`, `SkillState`, `SkillBundleManifest` and `skillContentHashInput` (#76).
  - `genui`: the `ui-aesthetic` profile `UiAestheticProfile` and `UiAestheticRef`, recorded on `ComponentVariant`, `ComponentVersion` and `UIGenerationOptions`; `aestheticId` is now a deprecated mirror of `aesthetic.skillId` (#77).
  - `genui`: `UiComponentContract`, `UiDescriptor`, `UiComponentGroup`, `UI_COLOR_ROLES`, `ComponentSource`, `ComponentRuntime`, `ComponentScreenshots` and `PlatformTarget`. `UIComponentType` gains `group`, `contract` and `fallback`; `ComponentPackage` gains `source`, `runtime` and `screenshots` (`screenshot` is deprecated); `ComponentVersion.packages` is keyed by `PlatformTarget`, a superset of `PlatformLanguage` (#78).
  - `genui`: the page contract (`PageMotionInfo`, `PageMessage`, `PageMarks`, `PAGE_MARK_ATTRIBUTES`), `PictureRequest` and `LookResult` with `lookStatus` (#79).
  
  All additions are optional, so existing records parse unchanged.

## 1.49.0

### Minor Changes

- 8ce7732: feat: add optional `ampHtml` (AMP for Email body) and `impersonateUser` (per-message Workspace sender) to `EmailMessageSchema`

## 1.48.0

### Minor Changes

- d9cbce6: Add the `jazz` text-lead request and response contracts (`JazzTextLeadRequest`, `JazzTextLeadResponse`, `JazzTextVoice`, `JazzTextVoiceState`, `JazzTextVoiceStats`, `JazzTextSuggestion`, `JazzTextRange`, `JazzTextGenre`, `JazzTextFlavor`, `JazzTextVoiceId`, `JazzTextSuggestionKind`) for Swash's writing-partner bandleader turns (`POST /api/agent/text-lead`), generated for TypeScript, JSON Schema and Swift.

## 1.47.0

### Minor Changes

- de8617a: `AgentInteractionRequestSchema.agent` is now optional and has no default, so the schema no longer names a specific agent. A parsed request without `agent` now leaves it undefined, and the runtime picks its default.

## 1.46.0

### Minor Changes

- a8947cf: JSON Schema export and generated Swift package (`PixerateSchemas`).
  
  - **JSON Schema export**: `npm run export:json-schema` (run by `npm run build`) writes every schema to `json-schema/<module>/<Name>.json` with an index `json-schema/index.json`, shipped in the npm package (`./json-schema/*`). A schema used inside another one is a `$ref` to its own definition. Defaults computed at parse time (such as `createdAt`) are left out. Also adds the `./common` export.
  - **Swift package**: a root `Package.swift` with the `PixerateSchemas` library (macOS 13+, iOS 16+, Foundation only), generated by `npm run gen:swift` for the `common`, `jazz` and `agent` modules. Shared schemas are shared Swift types, nullable fields are typed optionals, defaults match Zod's, and `swift/GENERATED.md` lists anything the generator could not type. Swift consumers depend on the npm release tags (`from: "1.45.0"`).
  - **Checks**: CI fails when `json-schema/` or the generated Swift is stale. Swift tests decode fixtures written by Zod, encode them again and compare with the original JSON.

## 1.45.0

### Minor Changes

- 905e79b: Jazz product-proposal contracts: `JazzDomain`, `JazzCapability` and `JazzCapabilityIndex`, `JazzEvidence` (including `absence` for a search that found nothing), `JazzProposalKind` and `JazzProposalDraft`. `JazzTargetKind` gains `domain`, `issue`, `pull-request`, `file` and `capability`.

## 1.44.0

### Minor Changes

- b04380e: Add the `@pixerate/schemas/jazz` entry point: contracts for an agent that works alongside a user in an editor (`@pixerate/jazz`). `JazzOrigin` (`user` / `agent:<id>`), `JazzObservation` and `JazzPhrase` for what the user did, `JazzPolicy` (autonomy, tempo, budget; `parse({})` fills every default), `JazzRiff` and `JazzToolCall` for contributions, `JazzFeedback` for the user's answer, and `JazzContext` for what a model decides on. Everything is re-exported from the root entry; all changes are additive.

## 1.43.1

### Patch Changes

- fb76ead: Pin zod ^3.23.8 for full compatibility with Zod 3 consumers and type ScoringRule optionPoints explicitly with string key and number value.

## 1.43.0

### Minor Changes

- 9acfc88: feat(genui): add ChartBlock fields (unit, valueFormat, yLabel, stacked, theme color tokens), SVG validation checks (accessible, reducedMotion), and ComponentSynthesis validation result fields

## 1.42.0

### Minor Changes

- 0f7178e: Add canonical `AnalyticsEventSchema`, `AnalyticsEventNameSchema`, `AnalyticsItemTypeSchema`, and `AnalyticsUserPropertiesSchema` to `@pixerate/schemas/analytics` and root exports for cross-app product analytics with GA4 limits and PII guards.

## 1.41.0

### Minor Changes

- d91e43a: Replace `defaultValue: z.any()` on `BaseFormControlSchema` (and so `FormControlSchema` and `TechnicalFormSchema`) with `FormDefaultValueSchema`: a string, number, boolean or string array. `z.any()` became `{}` in the JSON Schema in three places, and Vertex rejects `TechnicalFormSchema` with HTTP 400 when `generateStructured` sends it (`structuredOutputs: true`, the ai-core 6.5 default). `TechnicalFormSchema` now has no unconstrained subschema. Stored forms with other default shapes still parse: `normalizeFormDefaultValue` (also exported) drops nulls, turns array items into strings, and JSON-encodes objects. The `FormControl` type's `defaultValue` changes from `any` to `FormDefaultValue`.

## 1.40.0

### Minor Changes

- c33d637: Add `ApiKeyOwnerTypeSchema`, `ApiKeyStatusSchema`, `ApiKeySchema`, `PublicApiKeySchema`, and `CreateApiKeyInputSchema` to `@pixerate/schemas/agent` and root exports.

## 1.39.0

### Minor Changes

- 9cf534f: Replace `config: z.any()` on `FormHandoffActionSchema` and `FormValidatorSchema` with `FormConfigSchema`, a flat record of string, number or boolean values. `z.any()` became an unconstrained `{}` in the JSON Schema, which stalled Gemini constrained decoding for `TechnicalFormSchema` once `generateStructured` sends the schema (`structuredOutputs: true`). Stored forms with older config shapes still parse: `normalizeFormConfig` (also exported) drops nulls, JSON-encodes nested values, and wraps a non-object config as `{ value }`.

## 1.38.0

### Minor Changes

- 2928dc1: Structured elicitation (`@pixerate/schemas/genui`):
  
  - **Stricter validation:** `ElicitationRequestSchema` now requires 2–4 options for `single_select`, `multi_select` and `rank_priorities` questions (`ELICITATION_MIN_OPTIONS` / `ELICITATION_MAX_OPTIONS`). Option ids must also be unique within a question. `free_form` questions may still have no options. `@pixerate/genui-core` already enforces both rules in `validateElicitationRequest`, but a request with 0–1 or 5+ choice options, or with duplicate option ids, that used to parse will now be rejected. `ElicitationRequestSchema` is now a refined schema (`ZodEffects`), so `.shape` / `.extend()` are no longer available on it.
  - New optional `header` on requests: a short chip label, at most 12 characters (`ELICITATION_HEADER_MAX_LENGTH`).
  - New optional `preview` on options: content shown while the option is focused, such as a code snippet or a mockup. It is only valid on `single_select` questions. `ElicitationOptionSchema` is now `FormChoiceSchema` extended with `preview`; `FormChoiceSchema` itself is unchanged.
  - New `ElicitationBatchSchema` (1–4 questions with unique ids, `ELICITATION_MAX_BATCH_QUESTIONS`) and `ElicitationBatchResponseSchema` (1–4 responses with unique `requestId`s). The single-question schemas keep working as before.
  - Recommendations still use the existing `isRecommended` flag on options.
  
  `ElicitationResponseSchema` is unchanged.

## 1.37.0

### Minor Changes

- eb417ac: Add "prompt-driven" to SvgStyleArchetypeSchema to allow unconstrained visual styling in SVG generation
- 7267e90: Add agent workspace entry, change tracking diff, and human-in-the-loop approval contracts.

## 1.36.0

### Minor Changes

- eb417ac: Add "prompt-driven" to SvgStyleArchetypeSchema to allow unconstrained visual styling in SVG generation

## 1.35.0

### Minor Changes

- 394f599: Add schemas and contracts for SVG and animated SVG generation, kinetic blueprints, and visual QA audits

## 1.34.0

### Minor Changes

- d9ed800: Add `ServiceAccountSchema`, `CreateServiceAccountInputSchema`, `ApiKeyLookupSchema`, `ActiveAgentTaskSchema`, and `AgentDirectoryEntrySchema` to `@pixerate/schemas/agent` and root exports.

## 1.33.0

### Minor Changes

- 7e80a35: Generative UI (`@pixerate/schemas/genui`):
  - New `FormChoiceSchema` (`id`, `label`, `description`, `isRecommended`).
  - `FormQuestionSchema` gains `choices` (choices with stable ids), `allowCustom` and a `rank` question type. `options` is unchanged.
  - New structured elicitation contracts: `ElicitationQuestionTypeSchema`, `ElicitationOptionSchema` (the same schema as `FormChoiceSchema`), `ElicitationRequestSchema` and `ElicitationResponseSchema`. They match `@pixerate/genui-core`'s existing types exactly, so genui-core can import them instead of defining its own.
  
  Agent runtime (`@pixerate/schemas/agent`): `WebsiteCrawlScopeSchema` gains `urlMatchPattern`, `urlExcludePattern` and `maxPageBytes` (default 5 MB), which `@pixerate/agent-core` already supports.
  
  All changes are additive.

## 1.32.0

### Minor Changes

- 889ff70: Add the `@pixerate/schemas/agent` entry point for agent runtime contracts: agent tools, environments, configs and interactions, plus website crawling and caching. They moved from `src/index.ts` to `src/agent.ts` and are still re-exported from the root entry, so existing imports are unchanged. `@pixerate/agent-core` should import from `@pixerate/schemas/agent`.

## 1.31.0

### Minor Changes

- aa038cc: Add `@pixerate/schemas/jobs` entry point exporting unified AI queue job schemas and discriminated union.
  
  - Defines schemas for queue payloads: `PromptToImageSchema`, `BasicImageSchema`, `BasicVariantSchema`, `BasicIterationSchema`, `CombineImagePromptsSchema`, `ApplyEditsSchema`, `GenerateElementSchema`, `CreatePropertiesSchema`, `CreateLayersSchema`, `ImageToGenerationSchema`, `VideoToGenerationSchema`, `CreateIdeasSchema`, `PromptToVideoSchema`, and `EmptyParamsSchema`.
  - Exports `JobSchemaMap`, `JobType`, `QueueJobSchema` (discriminated union on `process`), and `QueueJob`.
  - Omits deprecated and unsupported processes (`create_depthmap`, `update_missing_depthmaps`, `populate_subcategory`).
  - Re-exports all job schemas and types from the root `@pixerate/schemas` entry point as well as `@pixerate/schemas/jobs`.

## 1.30.0

### Minor Changes

- 0a71f76: Add the `@pixerate/schemas/media` entry point for media processing contracts:
  - text overlays and watermarks
  - transcoding
  - video and image compositing
  - audio mixing
  - subtitles and visualizers
  - Ken Burns motion
  - ducking and normalization
  - media probing
  - vector tracing and perceptual hashing
  - document generation
  
  Shared basics (aspect ratios, resolutions, frame and attachment inputs) move to an internal `src/common.ts`. Everything is still re-exported from the root entry, so existing imports are unchanged. `@pixerate/media-core` and client bundles should import from `@pixerate/schemas/media`.

## 1.29.0

### Minor Changes

- b25699e: Add the `@pixerate/schemas/genui` entry point for generative UI contracts: multi-platform components, design tokens, UI component generation, generative forms and ephemeral interactive UI blocks. The schemas moved from `src/index.ts` to `src/genui.ts` and are still re-exported from the root entry, so existing imports are unchanged. Client bundles (and `@pixerate/genui-core`) should import from `@pixerate/schemas/genui` so they don't pull in every schema.

## 1.28.0

### Minor Changes

- a9cf71a: Add `SocialPostMetricsSchema`, `SocialPostVisibilitySchema` and `SocialMetricFieldSchema` for reading engagement back from published social posts, and an optional `metrics` field on `SocialProviderCapabilitiesSchema` listing which counters a provider can read.

## 1.27.0

### Minor Changes

- 4e17615: Add a `@pixerate/schemas/realtime` entry point, mark the package side-effect free, and add optional `off()` to `IRealtimeChannel`.
  
  - The realtime collaboration contracts (presence, cursors, indicators, record locks, activity, OT/CRDT, channels, grid events) now live in `src/realtime.ts`. `@pixerate/schemas` re-exports them unchanged, so the root entry's exports are identical.
  - Importing them from `@pixerate/schemas/realtime` bundles about 5 KB instead of about 53 KB (minified, zod excluded), because client bundles no longer pull in every other schema. `@pixerate/realtime` will import from it.
  - `"sideEffects": false` lets bundlers drop entry points an app doesn't use.
  - `IRealtimeChannel.off?(type, filter, callback?)` removes listeners. It's optional, so existing adapters still compile. It matches the interface `@pixerate/realtime-core` has used since 1.7.

## 1.26.0

### Minor Changes

- 37d3504: Add optional scheduling fields to `NotificationDeliveryRecordSchema` (`recipientId`, `attempts`, `lastAttemptAt`, `nextAttemptAt`, `deferredReason`) and a new `NotificationDeferredReasonSchema` (`retry` | `quiet_hours` | `digest`). These let `@pixerate/notifications` queue retries, hold emails during quiet hours, and batch email digests. All fields are optional, so existing records stay valid.

## 1.25.0

### Minor Changes

- 501f207: Add optional `mainImageWidth`, `mainImageHeight`, `squareImageWidth` and `squareImageHeight` (positive integers) to `MetaConfigSchema` so metadata builders can emit accurate `og:image:width` / `og:image:height` instead of assuming 1200×630 / 400×400.

## 1.24.0

### Minor Changes

- ec35d89: Add `SocialProviderCapabilitiesSchema` / `SocialProviderCapabilities` and `SocialTextLengthUnitSchema` so social providers (e.g. `@pixerate/circus`) can declare their text limits, supported media, tag support, replies and URL behaviour. Add optional `altText` to `SocialPostPayloadSchema`.

## 1.23.0

### Minor Changes

- 42ee270: Recategorize audio mixing, ducking, and visualizer schemas under dedicated audio schemas, separate video compositing into distinct text and graphic/image composite schemas, and clean up VideoPipelineSchema.

## 1.22.0

### Minor Changes

- 4a4fa51: Add FormBlockSchema, FormQuestionSchema, and built-in ephemeral languages for interactive form and clarification blocks

## 1.21.0

### Minor Changes

- 5145c9b: Add ProposalsBlockSchema and ProposalItemSchema for ephemeral UI task proposals

## 1.20.0

### Minor Changes

- 49938d1: Add Stripe subscription and billing lifecycle fields to TeamSchema and OrganizationSchema

## 1.19.0

### Minor Changes

- e65d32f: Add position, padding, scale, opacity, width, and height to VideoOverlayOptionsSchema and ImageOverlayOptionsSchema.
  Add Ephemeral Interactive UI Blocks (stats, callout, actions, chart, tree, node diagram, orgchart).
  Add Audio Diarization schemas.
  Add Website Crawling and Caching schemas.
  Add Social Media Publishing (Circus) schemas.
  Add Marketing, SEO, UTM, and LLMS/GEO schemas.
  Add Realtime Channel, Grid, and OT collaboration types and schemas.
  Use input types for function options schemas to support partial inputs with defaults.

## 1.18.0

### Minor Changes

- ab4b43f: Add examples and suggestions fields to FormControl and BaseFormControlSchema

## 1.17.1

### Patch Changes

- 8b6a50e: Prevent recursive schema warnings and generation failures in \`FormControlSchema\` by extracting non-recursive \`BaseFormControlSchema\` for repeater controls.

## 1.17.0

### Minor Changes

- 647bccc: Add `uchiage` client to `ServiceClientSchema` enum (formerly `operative`).

## 1.16.0

### Minor Changes

- 7f45d01: Add optional `lowCost` flag to `VideoGenerationSchema` and `SocialVideoGenerationSchema`.

## 1.15.0

### Minor Changes

- 01de124: Add comprehensive notification, email message, user preference, and task unread summary schemas and types

## 1.14.0

### Minor Changes

- a10318a: Add schemas and TypeScript types for AuthUser, UserProfile, Organization, OrgMember, Team, TeamMember, Invite, WaitlistEntry, and FuelTransaction

## 1.13.0

### Minor Changes

- e3c6953: Add component dependency schemas (`InternalComponentDependencySchema`, `ExternalPackageDependencySchema`, `ComponentDependencySchema`) and add dependencies field to `ComponentPackageSchema` and synthesis schemas.

## 1.12.0

### Minor Changes

- 910b0cf: Add 360p/360P to VideoResolutionSchema and add resolution, task, and previousInteractionId to VideoModificationSchema.

## 1.11.0

### Minor Changes

- a8a3fc8: Add VideoAttachmentSchema and add image, images, and attachments fields to VideoGenerationSchema

## 1.10.0

### Minor Changes

- 1a3b898: Add schemas and types for subtitles, audio visualizers, ken burns effects, audio ducking, loudness normalization, silence trimming, media probing, vector tracing, perceptual hashing, and enhanced document options.
- 1a3b898: Add schemas and types for realtime collaboration, operational transformation, presence tracking, and AI agent behavior telemetry:
  - Add `PresenceColorSchema`, `PresenceStatusSchema` (including agent lifecycle statuses: `planning`, `thinking`, `executing_tool`, `waiting_for_input`, `waiting_for_agent`, `streaming`, `paused`, `error`), and `ActorTypeSchema` (`human`, `agent`, `system`)
  - Add `AgentActorMetadataSchema` and extend `PresenceUserSchema`
  - Add `ViewportTransformSchema`, `CursorPositionSchema`, and `PresenceStateSchema`
  - Add `ViewingIndicatorSchema`, `TypingIndicatorSchema`, and `FieldPresenceSchema`
  - Add record locking schemas: `RecordLockSchema`, `LockClaimRequestSchema`, `LockReleaseRequestSchema`, `LockHeartbeatRequestSchema`
  - Add `ActivityEventSchema`, `ActivityActorSchema`, and `ActivityActionTypeSchema` (including agent actions: `agent:thought`, `agent:plan_updated`, `agent:tool_start`, `agent:tool_end`, `agent:approval_requested`, `agent:approval_resolved`, `agent:error`)
  - Add operational transformation and CRDT schemas: `OTTextOpSchema`, `OTJsonOpSchema`, `OTOperationSchema`, `OTRevisionSchema`, `CRDTSnapshotSchema`

## 1.9.0

### Minor Changes

- 223501a: Add schemas and types for subtitles, audio visualizers, ken burns effects, audio ducking, loudness normalization, silence trimming, media probing, vector tracing, perceptual hashing, and enhanced document options.

## 1.8.0

### Minor Changes

- 0fa9fff: Add advanced image compositing schemas: PerspectiveWarp, DisplacementMap, ArcDistort, AutoFitCaption, AnimatedGifComposite, and ImagePipeline.
