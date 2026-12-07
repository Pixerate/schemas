import { z } from "zod";
import { partialRecord } from "./zod-compat.js";

/**
 * Generative UI contracts used by @pixerate/genui-core: multi-platform components, design
 * tokens, UI component generation, generative forms and ephemeral interactive UI blocks.
 *
 * Also available as the `@pixerate/schemas/genui` entry point, which client bundles
 * should prefer: it doesn't pull in the rest of the schemas.
 */

// --- Surreal UI & Multi-Platform Component Domain Schemas ---
export const PlatformLanguageSchema = z.enum(["svelte", "react", "webcomponent"]);
export type PlatformLanguage = z.infer<typeof PlatformLanguageSchema>;

/**
 * Every platform a component package can target: the web languages generators emit
 * (`PlatformLanguage`), native UI, and `html-page`, a sandboxed page built on a kit (engine
 * components and generated data visuals).
 */
export const PlatformTargetSchema = z.enum(["svelte", "react", "webcomponent", "swiftui", "compose", "html-page"]);
export type PlatformTarget = z.infer<typeof PlatformTargetSchema>;

/** Any JSON value: example props and data, and JSON Schema documents. */
export type JsonValue = string | number | boolean | null | JsonValue[] | { [key: string]: JsonValue };
export const JsonValueSchema: z.ZodType<JsonValue> = z.lazy(() =>
  z.union([z.string(), z.number(), z.boolean(), z.null(), z.array(JsonValueSchema), z.record(z.string(), JsonValueSchema)])
);

/** A JSON Schema document, kept as JSON (props, data, event payloads). */
export const JsonSchemaDocumentSchema = z
  .record(z.string(), JsonValueSchema)
  .describe("A JSON Schema (draft 2020-12 or 7) as a JSON object, e.g. { type: 'object', properties: { … } }");
export type JsonSchemaDocument = z.infer<typeof JsonSchemaDocumentSchema>;

/**
 * Which `ui-aesthetic` skill (and which version of it) something was made with or should use.
 * See `UiAestheticProfileSchema` and `@pixerate/schemas/skills`.
 */
export const UiAestheticRefSchema = z.object({
  skillId: z.string().min(1).describe("The aesthetic skill's id, e.g. 'glassmorphism'"),
  version: z.string().optional().describe("The skill's semver; absent means the latest"),
  contentHash: z.string().optional().describe("The skill's contentHash when the thing was made")
});
export type UiAestheticRef = z.infer<typeof UiAestheticRefSchema>;

export const ThemeSupportSchema = z.enum(["default", "light-and-dark"]);
export type ThemeSupport = z.infer<typeof ThemeSupportSchema>;

export const ComponentPropDocSchema = z.object({
  name: z.string(),
  type: z.string(),
  default: z.string().optional(),
  description: z.string()
});
export type ComponentPropDoc = z.infer<typeof ComponentPropDocSchema>;

// Backward compatibility alias
export const ComponentPropDefinitionSchema = ComponentPropDocSchema;
export type ComponentPropDefinition = ComponentPropDoc;

export const ComponentDocsSchema = z.object({
  usage: z.string().describe("Usage instructions and import examples"),
  props: z.array(ComponentPropDocSchema).describe("List of prop definitions and types"),
  notes: z.string().optional().describe("Additional usage or architectural notes")
});
export type ComponentDocs = z.infer<typeof ComponentDocsSchema>;

export const PreviewHarnessSchema = z.object({
  driverCode: z
    .string()
    .describe(
      "Complete, runnable preview driver code harness demonstrating usage of the component with snippets/children or mock props"
    ),
  mockProps: z.record(z.string(), z.any()).describe("JSON map of realistic mock prop values passed to the component"),
  wrapperClass: z.string().optional().describe("Tailwind CSS class string for wrapping the preview container")
});
export type PreviewHarness = z.infer<typeof PreviewHarnessSchema>;

export const GenerateHarnessOptionsSchema = z.object({
  code: z.string(),
  language: PlatformLanguageSchema,
  componentName: z.string(),
  docsProps: z.array(ComponentPropDocSchema).optional()
});
export type GenerateHarnessOptions = z.infer<typeof GenerateHarnessOptionsSchema>;

export const InternalComponentDependencySchema = z.object({
  type: z.literal("surreal"),
  componentTypeId: z.string().describe("Slug of target component type (e.g. 'button')"),
  aestheticId: z.string().optional().describe("Aesthetic style ID (e.g. 'glassmorphism')"),
  variantId: z.string().optional().describe("Variant ID (e.g. 'glass-action-button')"),
  versionRange: z.string().default("^1.0.0").describe("Semver range required"),
  importedAs: z.string().describe("Local identifier name (e.g. 'Button')")
});
export type InternalComponentDependency = z.infer<typeof InternalComponentDependencySchema>;

export const ExternalPackageDependencySchema = z.object({
  type: z.literal("npm"),
  packageName: z.string().describe("NPM package name (e.g. 'bits-ui', '@radix-ui/react-dialog')"),
  versionRange: z.string().default("^1.0.0").describe("Semver range (e.g. '^1.0.0', '^1.1.2')"),
  isPeerDependency: z.boolean().default(false),
  importSpecifiers: z.array(z.string()).optional()
});
export type ExternalPackageDependency = z.infer<typeof ExternalPackageDependencySchema>;

export const ComponentDependencySchema = z.discriminatedUnion("type", [
  InternalComponentDependencySchema,
  ExternalPackageDependencySchema
]);
export type ComponentDependency = z.infer<typeof ComponentDependencySchema>;

export const ComponentSynthesisSchema = z.object({
  title: z.string().describe("Title of the synthesized component"),
  description: z.string().describe("Detailed description of the component"),
  tags: z.array(z.string()).describe("Keywords and categorization tags"),
  platforms: z.object({
    svelte: z
      .string()
      .describe("Self-contained Svelte 5 component with runes ($props, $state, onclick, snippets, etc.)"),
    react: z.string().describe("Self-contained React 19 TSX component with all subcomponents defined and exported"),
    webcomponent: z
      .string()
      .describe("Self-contained WebComponent custom element extending HTMLElement")
  }),
  harnesses: z
    .object({
      svelte: PreviewHarnessSchema,
      react: PreviewHarnessSchema,
      webcomponent: PreviewHarnessSchema
    })
    .optional(),
  dependencies: z
    .object({
      svelte: z.array(ComponentDependencySchema).default([]),
      react: z.array(ComponentDependencySchema).default([]),
      webcomponent: z.array(ComponentDependencySchema).default([])
    })
    .optional(),
  docs: ComponentDocsSchema,
  isValid: z.boolean().optional().describe("Whether synthesized code passed validation"),
  validationAttempts: z.number().int().optional().describe("Total number of validation/repair attempts"),
  validationError: z.string().optional().describe("Validation error if still failing after max retries")
});
export type ComponentSynthesisPayload = z.infer<typeof ComponentSynthesisSchema>;

export const ComponentTransformationResultSchema = z.object({
  title: z.string(),
  description: z.string(),
  tags: z.array(z.string()),
  platforms: partialRecord(PlatformLanguageSchema, z.string()),
  harnesses: partialRecord(PlatformLanguageSchema, PreviewHarnessSchema),
  dependencies: z
    .object({
      svelte: z.array(ComponentDependencySchema).default([]),
      react: z.array(ComponentDependencySchema).default([]),
      webcomponent: z.array(ComponentDependencySchema).default([])
    })
    .optional(),
  docs: ComponentDocsSchema,
  detectedLanguage: PlatformLanguageSchema,
  themeSupport: ThemeSupportSchema
});
export type ComponentTransformationResult = z.infer<typeof ComponentTransformationResultSchema>;

// --- Component contracts, provider descriptors, sources and runtimes ---

/**
 * Standard colour roles. Components and provider items bind colours to roles; an aesthetic
 * (`UiAestheticProfile.roles`) says what each role is. Other kebab-case roles are allowed.
 */
export const UI_COLOR_ROLES = [
  "surface",
  "surface-raised",
  "ink",
  "ink-muted",
  "accent",
  "accent-ink",
  "border",
  "focus",
  "track-on",
  "track-off",
  "success",
  "warning",
  "danger",
  "overlay"
] as const;
export const UiColorRoleSchema = z
  .string()
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/)
  .describe("A colour role, e.g. surface, ink, accent, track-on (see UI_COLOR_ROLES)");
export type UiColorRole = z.infer<typeof UiColorRoleSchema>;

export const UiComponentGroupSchema = z
  .enum(["baseline", "data-visual", "paradigm"])
  .describe(
    "baseline: the shadcn set; data-visual: charts and diagrams whose layout follows the data; paradigm: new kinds of UI (3-D, instruments)"
  );
export type UiComponentGroup = z.infer<typeof UiComponentGroupSchema>;

export const UiStateFieldSchema = z.object({
  name: z.string().min(1).describe("The controlled value's prop name, e.g. 'checked', 'value', 'progress'"),
  schema: JsonSchemaDocumentSchema.optional(),
  event: z.string().optional().describe("The event fired when it changes, e.g. 'change'"),
  description: z.string().optional()
});
export type UiStateField = z.infer<typeof UiStateFieldSchema>;

export const UiEventSchema = z.object({
  name: z.string().min(1).describe("e.g. 'change', 'select', 'open'"),
  payload: JsonSchemaDocumentSchema.optional(),
  description: z.string().optional()
});
export type UiEvent = z.infer<typeof UiEventSchema>;

export const UiA11ySchema = z.object({
  role: z.string().optional().describe("ARIA role, e.g. 'switch', 'progressbar', 'img', 'figure'"),
  keyboard: z.record(z.string(), z.string()).default({}).describe("Key → what it does, e.g. { Space: 'toggle', Enter: 'toggle' }"),
  labelFrom: z
    .enum(["prop", "children", "aria-label", "content"])
    .optional()
    .describe("Where the accessible name comes from; 'content' means a description built from the data"),
  reducedMotionAt: z
    .number()
    .min(0)
    .max(1)
    .optional()
    .describe("Progress (0–1) to show, still, under prefers-reduced-motion; 1 is the rest state")
});
export type UiA11y = z.infer<typeof UiA11ySchema>;

export const UiSizingSchema = z.object({
  mode: z.enum(["intrinsic", "fill"]).default("intrinsic"),
  minWidth: z.number().nonnegative().optional().describe("CSS px"),
  minHeight: z.number().nonnegative().optional().describe("CSS px"),
  aspectRatio: z.number().positive().optional().describe("width / height, for components that keep a shape")
});
export type UiSizing = z.infer<typeof UiSizingSchema>;

/** What a component type takes and does, independent of any platform or aesthetic. */
export const UiComponentContractSchema = z.object({
  props: JsonSchemaDocumentSchema.optional().describe("JSON Schema for props (or, for an engine, its data)"),
  state: z.array(UiStateFieldSchema).default([]),
  events: z.array(UiEventSchema).default([]),
  a11y: UiA11ySchema.optional(),
  colorRoles: z.array(UiColorRoleSchema).default([]).describe("The colour roles the component draws with"),
  motion: z.boolean().default(false).describe("Whether it follows the page motion contract (PageMotionInfoSchema)"),
  sizing: UiSizingSchema.optional()
});
export type UiComponentContract = z.infer<typeof UiComponentContractSchema>;
export type UiComponentContractInput = z.input<typeof UiComponentContractSchema>;

/**
 * What a data visual or paradigm renders as where it can't run (no WebGL or script, reduced
 * motion): a baseline component type and its props, made from the item's own data by the
 * provider's runtime (e.g. a chart as a `table`, a gauge as a `progress`).
 */
export const UiFallbackSchema = z.object({
  implements: z.string().min(1).describe("The baseline type it renders as, e.g. 'table' or 'progress'"),
  props: z.record(z.string(), JsonValueSchema).describe("That type's props, made from the item's data")
});
export type UiFallback = z.infer<typeof UiFallbackSchema>;

/**
 * The baseline `table` type's props, shared so providers can produce a table fallback without
 * depending on a component library: a caption, column headings and rows of cells.
 */
export const UiTablePropsSchema = z.object({
  caption: z.string().optional().describe("What the table shows; also its accessible name"),
  columns: z.array(z.string()).min(1).describe("Column headings, in order"),
  rows: z
    .array(z.array(z.union([z.string(), z.number(), z.null()])))
    .describe("Rows of cells, one per column; null for an empty cell"),
  rowHeaders: z.boolean().optional().describe("The first cell of each row names the row (a row header)")
});
export type UiTableProps = z.infer<typeof UiTablePropsSchema>;

/**
 * How to read one part of a data visual or paradigm: a visual channel (a mark's length, position,
 * colour, angle, size …) and the data it shows, or, with `decoration`, a part that shows no data
 * at all (a glow, a texture, a flourish), so readers know not to read it as data. A type's
 * `encodings` list them in the order a reader would look.
 */
export const UiEncodingSchema = z
  .object({
    channel: z
      .string()
      .min(1)
      .describe("The visual channel as a reader sees it, e.g. 'Bar length', 'Needle angle', 'Line colour', 'Glow'"),
    field: z
      .string()
      .min(1)
      .optional()
      .describe("The data it shows, as a path into the props or data, e.g. 'series[].values[]', 'value'; absent for decoration"),
    meaning: z
      .string()
      .min(1)
      .describe("What it means, in a sentence, e.g. 'Each bar's length is its value, measured from zero.'"),
    decoration: z
      .boolean()
      .optional()
      .describe("True when it shows no data (style or motion only); absent or false when it does")
  })
  .refine((e) => (e.decoration === true ? e.field === undefined : e.field !== undefined), {
    message: "An encoding names the field it shows, unless it is decoration, which shows none",
    path: ["field"]
  });
export type UiEncoding = z.infer<typeof UiEncodingSchema>;

/**
 * One part of a paradigm's chrome: a baseline component the host draws around the engine, outside
 * its sandbox and in the page's aesthetic, e.g. a toggle group that picks a 3-D chart's camera
 * view. The engine draws the data; its chrome is ordinary UI, so it looks like the rest of the page
 * and works with the keyboard and assistive tech the host already supports. `binds` names the
 * contract state field it shows and sets; a choice's options are that field's `enum` values, named
 * by `labels`.
 */
export const UiChromePartSchema = z.object({
  implements: z
    .string()
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/)
    .describe("The baseline component type it is, e.g. 'toggle-group', 'button', 'select'"),
  role: z.string().min(1).describe("What it is for, as a reader sees it, e.g. 'View'; also its accessible name"),
  binds: z
    .string()
    .min(1)
    .optional()
    .describe("The contract state field it shows and sets (its event reports changes), e.g. 'view'"),
  labels: z
    .record(z.string(), z.string().min(1))
    .optional()
    .describe("For a choice: each of the bound field's enum values → the label shown for it")
});
export type UiChromePart = z.infer<typeof UiChromePartSchema>;

/** What an engine needs from the host to run; where it lacks one, the host shows the fallback. */
export const UiEngineNeedSchema = z
  .enum(["script", "webgl", "motion"])
  .describe("script: runs JavaScript; webgl: a WebGL context; motion: animates (reduced motion shows it still or falls back)");
export type UiEngineNeed = z.infer<typeof UiEngineNeedSchema>;

/**
 * What a provider (Flair, editor, …) attaches to an item it offers as a UI component. A registry
 * stores it as it is, so a sync copies rather than translates. An item without one isn't UI.
 */
export const UiDescriptorSchema = z.object({
  implements: z.string().min(1).describe("The component type id it implements, e.g. 'switch', or a new type such as 'gauge'"),
  group: UiComponentGroupSchema.optional().describe("For a new type: which group it belongs to"),
  contract: UiComponentContractSchema.partial().optional().describe("Overrides or additions to the type's contract"),
  platforms: z.array(PlatformTargetSchema).default([]).describe("Platforms the provider can render it on"),
  swiftReady: z.boolean().optional(),
  example: z.record(z.string(), JsonValueSchema).optional().describe("Example props or data, for previews and checks"),
  fallback: z
    .string()
    .min(1)
    .optional()
    .describe("For a data visual or paradigm: the baseline type its runtime's fallback(data) renders as (UiFallbackSchema)"),
  encodings: z
    .array(UiEncodingSchema)
    .optional()
    .describe("For a data visual or paradigm: what each visual channel shows, and which parts are decoration"),
  chrome: z
    .array(UiChromePartSchema)
    .optional()
    .describe("For a paradigm: the baseline components the host draws around the engine (its internal dependencies)"),
  kits: z
    .array(z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/))
    .optional()
    .describe("For an html-page engine: the strings-only kits its page inlines, e.g. 'page-kit', 'three-kit'; a host serves them beside it"),
  needs: z
    .array(UiEngineNeedSchema)
    .optional()
    .describe("What the engine needs from the host; where any is missing, the host shows the fallback"),
  contentHash: z.string().optional().describe("Changes whenever the item's output changes, so a sync can tell")
});
export type UiDescriptor = z.infer<typeof UiDescriptorSchema>;
export type UiDescriptorInput = z.input<typeof UiDescriptorSchema>;

export const ComponentSourceSchema = z.object({
  provider: z.enum(["flair", "editor", "generated", "manual"]),
  itemId: z.string().optional().describe("The provider's id for the item, e.g. Flair's 'toggle-switch'"),
  version: z.string().optional().describe("The provider package's version, or the generator's"),
  contentHash: z.string().optional()
});
export type ComponentSource = z.infer<typeof ComponentSourceSchema>;

export const ComponentRuntimeSchema = z
  .enum(["code", "engine"])
  .describe("code: source you install and own; engine: a fixed, reviewed runtime that takes data");
export type ComponentRuntime = z.infer<typeof ComponentRuntimeSchema>;

export const ComponentScreenshotsSchema = z.object({
  light: z.string().optional().describe("URL or data URI of a real render in light mode"),
  dark: z.string().optional().describe("URL or data URI of a real render in dark mode")
});
export type ComponentScreenshots = z.infer<typeof ComponentScreenshotsSchema>;

export const ComponentPackageSchema = z.object({
  language: PlatformLanguageSchema,
  code: z.string().describe("Formatted code bundle with trimmed leading whitespace"),
  docs: ComponentDocsSchema,
  screenshot: z.string().describe("Deprecated, use screenshots. Data URI or URL of actual rendered component"),
  themeSupport: ThemeSupportSchema,
  tags: z.array(z.string()),
  dependencies: z.array(ComponentDependencySchema).default([]),
  previewHarness: PreviewHarnessSchema.optional(),
  source: ComponentSourceSchema.optional().describe("Where the package came from; absent for packages made before sources were recorded"),
  runtime: ComponentRuntimeSchema.optional().describe("Absent means 'code'"),
  screenshots: ComponentScreenshotsSchema.optional()
});
export type ComponentPackage = z.infer<typeof ComponentPackageSchema>;

export const UIComponentTypeSchema = z.object({
  id: z.string().describe("Slug, e.g., 'button'"),
  name: z.string().describe("e.g. 'Button'"),
  description: z.string().describe("Official description e.g. from Shadcn documentation"),
  tags: z.array(z.string()).describe("Freeform tags e.g. ['form', 'action']"),
  group: UiComponentGroupSchema.optional().describe("Absent means 'baseline'"),
  contract: UiComponentContractSchema.optional(),
  fallback: z.string().optional().describe("A type id to use where this one can't run (no WebGL, reduced motion)"),
  encodings: z
    .array(UiEncodingSchema)
    .optional()
    .describe("For a data visual or paradigm: what each visual channel shows, and which parts are decoration"),
  chrome: z
    .array(UiChromePartSchema)
    .optional()
    .describe("For a paradigm: the baseline components drawn around the engine (its internal dependencies)"),
  createdAt: z.string().describe("ISO timestamp"),
  updatedAt: z.string().describe("ISO timestamp")
});
export type UIComponentType = z.infer<typeof UIComponentTypeSchema>;

export const ComponentVariantSchema = z.object({
  id: z.string().describe("Slug, e.g., 'glass-card' or 'glassmorphism'"),
  componentTypeId: z.string().describe("References UIComponentType.id"),
  name: z.string().describe("e.g. 'Glass Action Button'"),
  aestheticId: z
    .string()
    .describe("Deprecated mirror of aesthetic.skillId. Style aesthetic, e.g. 'glassmorphism', 'neubrutalism', 'minimalist', 'modern', 'shadcn'"),
  aesthetic: UiAestheticRefSchema.optional().describe("The ui-aesthetic skill (and version) this variant is styled by"),
  recommendedThemeId: z.string().optional().describe("Optional recommended theme ID (e.g., 'shadcn-zinc', 'tokyo-night')"),
  description: z.string().optional().describe("Style & business logic description"),
  imageUrl: z.string().optional().describe("Optional image URL"),
  image: z.string().optional(),
  screenshot: z.string().optional(),
  createdAt: z.string().describe("ISO timestamp"),
  updatedAt: z.string().describe("ISO timestamp")
});
export type ComponentVariant = z.infer<typeof ComponentVariantSchema>;

export const AestheticSchema = ComponentVariantSchema;
export type Aesthetic = ComponentVariant;

export const ComponentVersionSchema = z.object({
  id: z.string().describe("Unique version ID e.g. 'button-glass-action-button-v1.0.0'"),
  componentTypeId: z.string().describe("References UIComponentType.id"),
  variantId: z.string().describe("References ComponentVariant.id"),
  aestheticId: z.string().describe("Deprecated mirror of aesthetic.skillId. References Aesthetic style e.g. 'glassmorphism'"),
  aesthetic: UiAestheticRefSchema.optional().describe("The ui-aesthetic skill version this version was built from"),
  version: z.string().describe("Semver e.g. '1.0.0'"),
  changelogNote: z.string(),
  createdBy: z.string(),
  createdAt: z.string().describe("ISO timestamp"),
  packages: partialRecord(PlatformTargetSchema, ComponentPackageSchema)
});
export type ComponentVersion = z.infer<typeof ComponentVersionSchema>;

export const ActivityActionSchema = z.enum([
  "CREATED",
  "UPDATED",
  "REVERTED",
  "PACKAGE_GENERATED",
  "DELETED"
]);
export type ActivityAction = z.infer<typeof ActivityActionSchema>;

export const ActivityLogSchema = z.object({
  id: z.string(),
  componentTypeId: z.string(),
  componentTypeName: z.string(),
  variantId: z.string().optional(),
  aestheticId: z.string(),
  action: ActivityActionSchema,
  version: z.string(),
  details: z.string(),
  timestamp: z.string()
});
export type ActivityLog = z.infer<typeof ActivityLogSchema>;

export const IngestionInputSchema = z.object({
  codeBundle: z.string().describe("Raw code bundle provided"),
  css: z.string().optional().describe("Optional raw CSS or CSS bundle to extract and inline"),
  componentTypeId: z.string().describe("Slug or Name of UI Component Type (e.g., 'button')"),
  variantName: z.string().describe("Mandatory Variant Name text input (e.g., 'Glass Action Button')"),
  variantId: z.string().optional().describe("Optional custom slug or ID for variant"),
  aestheticId: z.string().optional().describe("Dropdown value for aesthetic style (e.g., 'glassmorphism', 'neubrutalism', 'minimalist', 'modern', 'shadcn')"),
  recommendedThemeId: z.string().optional().describe("Optional recommended theme ID"),
  componentTypeName: z.string().optional().describe("Optional display name if creating new component type"),
  componentTypeDescription: z.string().optional().describe("Optional description if creating new component type"),
  variantDescription: z.string().optional().describe("Optional description if creating new variant"),
  aestheticName: z.string().optional().describe("Optional display name for aesthetic"),
  aestheticDescription: z.string().optional().describe("Optional description if creating new aesthetic"),
  sourcePlatform: PlatformLanguageSchema.optional().describe("Optional source platform - detected automatically if omitted"),
  changelogNote: z.string().optional(),
  tags: z.array(z.string()).optional()
});
export type IngestionInput = z.infer<typeof IngestionInputSchema>;

// --- Design Tokens & Theme Schemas ---
export const ThemeColorsSchema = z.object({
  primary: z.string(),
  primaryForeground: z.string().optional(),
  secondary: z.string().optional(),
  secondaryForeground: z.string().optional(),
  accent: z.string().optional(),
  accentForeground: z.string().optional(),
  background: z.string(),
  foreground: z.string(),
  surface: z.string().optional(),
  surfaceForeground: z.string().optional(),
  muted: z.string().optional(),
  mutedForeground: z.string().optional(),
  destructive: z.string().optional(),
  destructiveForeground: z.string().optional(),
  border: z.string().optional(),
  ring: z.string().optional(),
  customProperties: z.record(z.string(), z.string()).optional()
});
export type ThemeColors = z.infer<typeof ThemeColorsSchema>;

export const ThemeTypographyTokensSchema = z.object({
  fontSans: z.string().optional(),
  fontMono: z.string().optional(),
  fontHeading: z.string().optional(),
  fontImports: z.array(z.string()).optional(),
  fontCss: z.string().optional(),
  fontSize: z.record(z.string(), z.string()).optional(),
  fontWeight: z.record(z.string(), z.string()).optional()
});
export type ThemeTypographyTokens = z.infer<typeof ThemeTypographyTokensSchema>;

export const ThemeTokensSchema = z.object({
  colors: z.object({
    light: ThemeColorsSchema,
    dark: ThemeColorsSchema.partial().optional()
  }),
  typography: ThemeTypographyTokensSchema.optional(),
  radii: z.record(z.string(), z.string().optional()).optional(),
  spacing: z.record(z.string(), z.string()).optional(),
  paddings: z.record(z.string(), z.string()).optional(),
  shadows: z.record(z.string(), z.string()).optional()
});
export type ThemeTokens = z.infer<typeof ThemeTokensSchema>;

export const ThemeSchema = z.object({
  id: z.string().describe("e.g. 'shadcn-zinc', 'tokyo-night', 'glassmorphism-cyber'"),
  name: z.string().describe("e.g. 'Shadcn Zinc Modern'"),
  description: z.string().optional(),
  tokens: ThemeTokensSchema,
  supportsDarkMode: z.boolean().optional(),
  isSystem: z.boolean().optional(),
  createdAt: z.string().describe("ISO timestamp"),
  updatedAt: z.string().describe("ISO timestamp")
});
export type Theme = z.infer<typeof ThemeSchema>;

export const ThemeIngestionInputSchema = z.object({
  id: z.string().optional(),
  name: z.string(),
  description: z.string().optional(),
  tokens: ThemeTokensSchema.optional(),
  rawCss: z.string().optional(),
  supportsDarkMode: z.boolean().optional(),
  isSystem: z.boolean().optional()
});
export type ThemeIngestionInput = z.infer<typeof ThemeIngestionInputSchema>;

// --- UI aesthetics (the `ui-aesthetic` skill kind's profile, aesthetic.json) ---

export const UiAestheticRuleSchema = z.object({
  id: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/).describe("Stable id, so checks and look findings can point at the rule"),
  text: z.string().min(1).describe("One short statement, e.g. 'Only data is coloured; chrome stays neutral'"),
  checkable: z.boolean().default(false).describe("Whether a deterministic check enforces it (listed in checks)")
});
export type UiAestheticRule = z.infer<typeof UiAestheticRuleSchema>;

export const UiAestheticReferenceSchema = z.object({
  id: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
  file: z.string().min(1).describe("Path in the skill folder, e.g. 'references/cards.png'"),
  note: z.string().min(1).describe("What to take from it, and what not to")
});
export type UiAestheticReference = z.infer<typeof UiAestheticReferenceSchema>;

export const UiAestheticExampleSchema = z.object({
  componentTypeId: z.string().min(1),
  props: z.record(z.string(), JsonValueSchema).default({}),
  note: z.string().optional()
});
export type UiAestheticExample = z.infer<typeof UiAestheticExampleSchema>;

/**
 * An aesthetic, as the profile of a `ui-aesthetic` skill. Tokens come inline or from a theme;
 * roles say which token each colour role uses, so components and synced provider items can be
 * restyled without knowing the aesthetic.
 */
export const UiAestheticProfileSchema = z.object({
  profileVersion: z.literal(1),
  tokens: ThemeTokensSchema.optional().describe("The aesthetic's tokens (give tokens or themeId)"),
  themeId: z.string().optional().describe("A theme whose tokens to use instead of inline tokens"),
  roles: z
    .record(z.string(), z.string())
    .default({})
    .describe("Colour role → token path or CSS colour, e.g. { surface: 'colors.surface', accent: 'colors.accent', 'track-on': 'colors.primary' }"),
  motion: z
    .object({
      easing: z.record(z.string(), z.string()).default({}).describe("Name → CSS easing, e.g. { standard: 'cubic-bezier(.2,0,0,1)' }"),
      durations: z.record(z.string(), z.number().nonnegative()).default({}).describe("Name → milliseconds, e.g. { short: 120, long: 360 }"),
      reducedMotion: z.enum(["static", "fade", "shorten"]).default("static")
    })
    .optional(),
  shape: z
    .object({
      radius: z.string().optional().describe("Base radius, e.g. '10px'"),
      borderWidth: z.string().optional(),
      elevation: z.enum(["flat", "low", "high"]).optional(),
      density: z.enum(["compact", "regular", "comfortable"]).optional()
    })
    .optional(),
  rules: z.array(UiAestheticRuleSchema).default([]),
  references: z.array(UiAestheticReferenceSchema).default([]),
  checks: z
    .array(z.string())
    .default([])
    .describe("Ids of checks to run on every component, e.g. 'contrast', 'hit-target', 'reduced-motion', 'look'"),
  overrides: z.record(z.string(), z.string()).default({}).describe("Component type id → notes for that type, e.g. { table: 'No zebra striping' }"),
  examples: z.array(UiAestheticExampleSchema).default([]).describe("What to render on the aesthetic's contact sheet")
});
export type UiAestheticProfile = z.infer<typeof UiAestheticProfileSchema>;
export type UiAestheticProfileInput = z.input<typeof UiAestheticProfileSchema>;

// --- UI Component Generation ---
export const UIGenerationOptionsSchema = z.object({
  prompt: z.string().describe("User prompt or instruction for component generation/modification"),
  currentCode: z.string().optional().describe("Existing component code for iterative modification"),
  platform: PlatformLanguageSchema.optional().default("svelte").describe("Target component platform language"),
  theme: z.string().optional().describe("Theme identifier or token reference"),
  aesthetic: UiAestheticRefSchema.optional().describe("The ui-aesthetic skill to generate in; the generator loads it rather than a slug"),
  systemPrompt: z.string().optional().describe("Custom or override system prompt"),
  maxRetries: z.number().int().nonnegative().optional().default(3).describe("Maximum retry attempts for iterative auto-repair validation"),
  temperature: z.number().optional().describe("Model temperature")
});
export type UIGenerationOptionsPayload = z.input<typeof UIGenerationOptionsSchema>;


export const UIExtractionResultSchema = z.object({
  code: z.string().describe("Clean extracted component code without markdown fences"),
  postamble: z.string().optional().describe("Conversational explanation or summary after the code block"),
  rawText: z.string().optional().describe("Complete raw output from the model")
});
export type UIExtractionResult = z.infer<typeof UIExtractionResultSchema>;

export const UIValidationResultSchema = z.object({
  valid: z.boolean().describe("Whether the component passed syntax and linter validation"),
  error: z.string().optional().describe("Error output from validation if failed"),
  errors: z.array(z.string()).optional().describe("List of parsed validation errors"),
  formattedCode: z.string().optional().describe("Prettier-formatted component code if available")
});
export type UIValidationResult = z.infer<typeof UIValidationResultSchema>;

export const UIGenerationResultSchema = z.object({
  code: z.string().describe("Final validated component code"),
  postamble: z.string().optional().describe("Conversational explanation or summary"),
  rawText: z.string().optional().describe("Complete raw model output"),
  isValid: z.boolean().optional().describe("Whether the final code passed validation"),
  validationAttempts: z.number().int().optional().describe("Total number of generation/repair attempts"),
  validationError: z.string().optional().describe("Validation error if still failing after max retries")
});
export type UIGenerationResult = z.infer<typeof UIGenerationResultSchema>;

// --- Generative Forms Schemas ---
export const ConditionOperatorSchema = z.enum([
  "equals",
  "notEquals",
  "not_equals",
  "includes",
  "contains",
  "greaterThan",
  "greater_than",
  "lessThan",
  "less_than",
  "exists"
]);
export type ConditionOperator = z.infer<typeof ConditionOperatorSchema>;

export const ConditionSchema = z.object({
  field: z.string().optional(),
  fieldId: z.string().optional(),
  operator: ConditionOperatorSchema,
  value: z.union([z.string(), z.number(), z.boolean()]).optional()
});
export type Condition = z.infer<typeof ConditionSchema>;

export const ControlValidationSchema = z.object({
  min: z.number().optional(),
  max: z.number().optional(),
  minLength: z.number().optional(),
  maxLength: z.number().optional(),
  pattern: z.string().optional(),
  message: z.string().optional(),
  unit: z.string().optional()
});
export type ControlValidation = z.infer<typeof ControlValidationSchema>;

export const FormOptionSchema = z.object({
  label: z.string(),
  value: z.string()
});
export type FormOption = z.infer<typeof FormOptionSchema>;

export const ReferenceDataSourceSchema = z.enum(["companies", "users"]);
export type ReferenceDataSource = z.infer<typeof ReferenceDataSourceSchema>;

export const FormControlTypeSchema = z.enum([
  "text",
  "textarea",
  "number",
  "select",
  "multiselect",
  "radio",
  "checkbox",
  "date",
  "file",
  "company",
  "user",
  "slider",
  "computed",
  "repeater"
]);
export type FormControlType = z.infer<typeof FormControlTypeSchema>;

// The answer shapes a control's default can take: text, number, checkbox, or
// multiselect. `z.any()` here became `{}` in the JSON Schema, and Vertex rejects
// TechnicalFormSchema with HTTP 400 when it is sent as `responseJsonSchema`.
export const FormDefaultValueSchema = z.union([
  z.string(),
  z.number(),
  z.boolean(),
  z.array(z.string())
]);
export type FormDefaultValue = z.infer<typeof FormDefaultValueSchema>;

/**
 * Coerces a stored `defaultValue` of any older shape into a `FormDefaultValue`.
 * Scalars are kept, nulls are dropped, array items become strings (objects
 * JSON-encoded), and any other value is JSON-encoded.
 */
export function normalizeFormDefaultValue(value: unknown): FormDefaultValue | undefined {
  if (value === undefined || value === null) return undefined;
  if (typeof value === "string" || typeof value === "boolean") return value;
  if (typeof value === "number") return Number.isFinite(value) ? value : String(value);
  if (Array.isArray(value)) {
    return value
      .filter((item) => item !== undefined && item !== null)
      .map((item) => (typeof item === "object" ? JSON.stringify(item) : String(item)));
  }
  return JSON.stringify(value);
}

export type FormControl = {
  id: string;
  type: FormControlType;
  label: string;
  description?: string;
  helperText?: string;
  placeholder?: string;
  examples?: string[];
  suggestions?: string[];
  required?: boolean;
  defaultValue?: FormDefaultValue;
  options?: FormOption[];
  dataSource?: ReferenceDataSource;
  validation?: ControlValidation;
  pattern?: string;
  min?: number;
  max?: number;
  step?: number;
  minItems?: number;
  maxItems?: number;
  formula?: string;
  computed?: { formula?: string };
  visibleWhen?: Condition;
  condition?: Condition;
  itemControls?: FormControl[];
  controls?: FormControl[];
};

export const BaseFormControlSchema = z.object({
  id: z.string(),
  type: FormControlTypeSchema,
  label: z.string(),
  description: z.string().optional(),
  helperText: z.string().optional(),
  placeholder: z.string().optional(),
  examples: z.array(z.string()).optional(),
  suggestions: z.array(z.string()).optional(),
  required: z.boolean().optional(),
  defaultValue: z.preprocess(normalizeFormDefaultValue, FormDefaultValueSchema.optional()),
  options: z.array(FormOptionSchema).optional(),
  dataSource: ReferenceDataSourceSchema.optional(),
  validation: ControlValidationSchema.optional(),
  pattern: z.string().optional(),
  min: z.number().optional(),
  max: z.number().optional(),
  step: z.number().optional(),
  minItems: z.number().optional(),
  maxItems: z.number().optional(),
  formula: z.string().optional(),
  computed: z.object({ formula: z.string().optional() }).optional(),
  visibleWhen: ConditionSchema.optional(),
  condition: ConditionSchema.optional()
});

export const FormControlSchema: z.ZodType<FormControl> = BaseFormControlSchema.extend({
  itemControls: z.array(BaseFormControlSchema).optional(),
  controls: z.array(BaseFormControlSchema).optional()
});

export const FormSectionSchema = z.object({
  id: z.string(),
  title: z.string(),
  description: z.string().optional(),
  controls: z.array(FormControlSchema),
  visibleWhen: ConditionSchema.optional(),
  condition: ConditionSchema.optional()
});
export type FormSection = z.infer<typeof FormSectionSchema>;

export const FormStageSchema = z.object({
  id: z.string(),
  title: z.string(),
  description: z.string().optional(),
  sections: z.array(FormSectionSchema),
  gate: z.string().optional()
});
export type FormStage = z.infer<typeof FormStageSchema>;

export const DecisionGateKindSchema = z.enum(["approval", "review", "decision"]);
export type DecisionGateKind = z.infer<typeof DecisionGateKindSchema>;

export const DecisionGateSchema = z.object({
  id: z.string(),
  title: z.string(),
  description: z.string().optional(),
  stageId: z.string(),
  kind: DecisionGateKindSchema.optional(),
  trigger: z.string().optional(),
  requiredAction: z.string().optional(),
  consequence: z.string().optional(),
  condition: z.union([ConditionSchema, z.string()]).optional(),
  blocking: z.boolean(),
  reviewerRole: z.string().optional()
});
export type DecisionGate = z.infer<typeof DecisionGateSchema>;

export const ScoringRuleSchema = z.object({
  field: z.string(),
  optionPoints: z.record(z.string(), z.number()).optional(),
  ranges: z.array(
    z.object({
      min: z.number().optional(),
      max: z.number().optional(),
      points: z.number()
    })
  ).optional(),
  multiplier: z.number().optional(),
  truePoints: z.number().optional(),
  falsePoints: z.number().optional()
});
export type ScoringRule = z.infer<typeof ScoringRuleSchema>;

export const ScoringDimensionSchema = z.object({
  id: z.string(),
  label: z.string(),
  description: z.string().optional(),
  weight: z.number().optional(),
  rules: z.array(ScoringRuleSchema)
});
export type ScoringDimension = z.infer<typeof ScoringDimensionSchema>;

export const ScoreBandSchema = z.object({
  id: z.string(),
  label: z.string(),
  min: z.number(),
  max: z.number().optional()
});
export type ScoreBand = z.infer<typeof ScoreBandSchema>;

export const ScoringConfigSchema = z.object({
  description: z.string().optional(),
  dimensions: z.array(ScoringDimensionSchema),
  bands: z.array(ScoreBandSchema).optional()
});
export type ScoringConfig = z.infer<typeof ScoringConfigSchema>;

export const DimensionScoreSchema = z.object({
  dimensionId: z.string(),
  label: z.string(),
  points: z.number(),
  weight: z.number(),
  weighted: z.number()
});
export type DimensionScore = z.infer<typeof DimensionScoreSchema>;

export const SubmissionScoreSchema = z.object({
  total: z.number(),
  dimensions: z.array(DimensionScoreSchema),
  band: z.object({ id: z.string(), label: z.string() }).optional(),
  calculatedAt: z.string(),
  schemaVersion: z.union([z.string(), z.number()])
});
export type SubmissionScore = z.infer<typeof SubmissionScoreSchema>;

// Flat map of scalar settings. A concrete type keeps the JSON Schema bounded:
// `z.any()` becomes `{}`, which leaves Gemini's constrained decoding unbounded
// and stalls generation when the schema is sent as `responseJsonSchema`.
export const FormConfigValueSchema = z.union([z.string(), z.number(), z.boolean()]);
export type FormConfigValue = z.infer<typeof FormConfigValueSchema>;

export const FormConfigSchema = z.record(z.string(), FormConfigValueSchema);
export type FormConfig = z.infer<typeof FormConfigSchema>;

/**
 * Coerces a stored `config` of any older shape into a `FormConfig`.
 * Scalars are kept, nulls are dropped, nested values are JSON-encoded, and a
 * non-object config is wrapped as `{ value }`.
 */
export function normalizeFormConfig(value: unknown): FormConfig | undefined {
  if (value === undefined || value === null) return undefined;
  const toScalar = (entry: unknown): FormConfigValue | undefined => {
    if (entry === undefined || entry === null) return undefined;
    if (typeof entry === "string" || typeof entry === "boolean") return entry;
    if (typeof entry === "number") return Number.isFinite(entry) ? entry : String(entry);
    return JSON.stringify(entry);
  };
  if (typeof value !== "object" || Array.isArray(value)) {
    const scalar = toScalar(value);
    return scalar === undefined ? undefined : { value: scalar };
  }
  const config: FormConfig = {};
  for (const [key, entry] of Object.entries(value)) {
    const scalar = toScalar(entry);
    if (scalar !== undefined) config[key] = scalar;
  }
  return config;
}

const OptionalFormConfigSchema = z.preprocess(normalizeFormConfig, FormConfigSchema.optional());

export const FormValidatorSchema = z.object({
  id: z.string(),
  description: z.string().optional(),
  fields: z.array(z.string()).optional(),
  severity: z.union([z.enum(["error", "warning"]), z.string()]).optional(),
  type: z.string().optional(),
  config: OptionalFormConfigSchema
});
export type FormValidator = z.infer<typeof FormValidatorSchema>;

export const FormHandoffActionSchema = z.object({
  id: z.string().optional(),
  label: z.string().optional(),
  destination: z.string().optional(),
  condition: z.union([ConditionSchema, z.string()]).optional(),
  payloadFields: z.array(z.string()).optional(),
  type: z.string().optional(),
  config: OptionalFormConfigSchema
});
export type FormHandoffAction = z.infer<typeof FormHandoffActionSchema>;

export const FormReviewMetaSchema = z.object({
  humanReviewRequired: z.boolean(),
  reviewAreas: z.array(z.string())
});
export type FormReviewMeta = z.infer<typeof FormReviewMetaSchema>;

export const TechnicalFormSchema = z.object({
  id: z.string().optional(),
  title: z.string().optional(),
  description: z.string().optional(),
  version: z.union([z.string(), z.number()]),
  stages: z.array(FormStageSchema),
  decisionGates: z.array(DecisionGateSchema).optional(),
  validators: z.array(FormValidatorSchema).optional(),
  handoffActions: z.array(FormHandoffActionSchema).optional(),
  review: FormReviewMetaSchema.optional(),
  reviewMetadata: z.object({
    approvers: z.array(z.string()),
    requirements: z.array(z.string())
  }).optional(),
  scoring: ScoringConfigSchema.optional()
});
export type TechnicalSchema = z.infer<typeof TechnicalFormSchema>;

export const SemanticReviewStatusSchema = z.enum(["pass", "flagged", "unavailable"]);
export type SemanticReviewStatus = z.infer<typeof SemanticReviewStatusSchema>;

export const SemanticReviewIssueSchema = z.object({
  id: z.string(),
  severity: z.enum(["warning", "error"]),
  message: z.string(),
  fieldId: z.string().optional(),
  fieldLabel: z.string().optional(),
  suggestion: z.string().optional()
});
export type SemanticReviewIssue = z.infer<typeof SemanticReviewIssueSchema>;

export const SemanticReviewResultSchema = z.object({
  status: SemanticReviewStatusSchema,
  summary: z.string().optional(),
  issues: z.array(SemanticReviewIssueSchema)
});
export type SemanticReviewResult = z.infer<typeof SemanticReviewResultSchema>;

export const FormSubmissionPayloadSchema = z.object({
  id: z.string().optional(),
  answers: z.record(z.string(), z.any()),
  stageReviews: z.array(z.any()).optional(),
  gateDecisions: z.array(z.any()).optional(),
  submittedAt: z.string().optional(),
  score: SubmissionScoreSchema.optional()
});
export type FormSubmissionPayload = z.infer<typeof FormSubmissionPayloadSchema>;

const formJsonCondition = {
  type: "object",
  properties: {
    field: { type: "string" },
    fieldId: { type: "string" },
    operator: {
      enum: [
        "equals",
        "notEquals",
        "not_equals",
        "includes",
        "contains",
        "greaterThan",
        "greater_than",
        "lessThan",
        "less_than",
        "exists",
      ],
    },
    value: { type: ["string", "number", "boolean"] },
  },
  required: ["operator"],
} as const;

const formJsonControl = {
  type: "object",
  properties: {
    id: { type: "string" },
    type: {
      enum: [
        "text",
        "textarea",
        "number",
        "select",
        "multiselect",
        "radio",
        "checkbox",
        "date",
        "file",
        "company",
        "user",
        "slider",
        "computed",
        "repeater",
      ],
    },
    label: { type: "string" },
    description: { type: "string" },
    helperText: { type: "string" },
    placeholder: { type: "string" },
    required: { type: "boolean" },
    defaultValue: {},
    options: {
      type: "array",
      items: {
        type: "object",
        properties: { label: { type: "string" }, value: { type: "string" } },
        required: ["label", "value"],
      },
    },
    dataSource: { enum: ["companies", "users"] },
    validation: {
      type: "object",
      properties: {
        min: { type: "number" },
        max: { type: "number" },
        minLength: { type: "number" },
        maxLength: { type: "number" },
        pattern: { type: "string" },
        message: { type: "string" },
        unit: { type: "string" },
      },
    },
    pattern: { type: "string" },
    min: { type: "number" },
    max: { type: "number" },
    step: { type: "number" },
    minItems: { type: "number" },
    maxItems: { type: "number" },
    formula: { type: "string" },
    computed: { type: "object", properties: { formula: { type: "string" } } },
    visibleWhen: formJsonCondition,
    condition: formJsonCondition,
    itemControls: { type: "array", items: { $ref: "#/$defs/control" } },
    controls: { type: "array", items: { $ref: "#/$defs/control" } },
  },
  required: ["id", "type", "label"],
} as const;

/** Canonical Generative Forms contract, JSON Schema draft 2020-12, version 1. */
export const FORM_SCHEMA_JSON_SCHEMA = {
  $schema: "https://json-schema.org/draft/2020-12/schema",
  $id: "https://workspace.local/schemas/generative-forms/form-schema-v1.json",
  type: "object",
  $defs: { control: formJsonControl },
  properties: {
    id: { type: "string" },
    title: { type: "string" },
    description: { type: "string" },
    version: { type: ["string", "number"] },
    stages: {
      type: "array",
      items: {
        type: "object",
        properties: {
          id: { type: "string" },
          title: { type: "string" },
          description: { type: "string" },
          gate: { type: "string" },
          sections: {
            type: "array",
            items: {
              type: "object",
              properties: {
                id: { type: "string" },
                title: { type: "string" },
                description: { type: "string" },
                controls: { type: "array", items: { $ref: "#/$defs/control" } },
                visibleWhen: formJsonCondition,
                condition: formJsonCondition,
              },
              required: ["id", "title", "controls"],
            },
          },
        },
        required: ["id", "title", "sections"],
      },
    },
    decisionGates: {
      type: "array",
      items: {
        type: "object",
        properties: {
          id: { type: "string" },
          title: { type: "string" },
          description: { type: "string" },
          stageId: { type: "string" },
          kind: { enum: ["approval", "review", "decision"] },
          trigger: { type: "string" },
          requiredAction: { type: "string" },
          consequence: { type: "string" },
          condition: { anyOf: [formJsonCondition, { type: "string" }] },
          blocking: { type: "boolean" },
          reviewerRole: { type: "string" },
        },
        required: ["id", "title", "stageId", "blocking"],
      },
    },
    validators: {
      type: "array",
      items: {
        type: "object",
        properties: {
          id: { type: "string" },
          description: { type: "string" },
          fields: { type: "array", items: { type: "string" } },
          severity: { type: "string" },
          type: { type: "string" },
          config: {},
        },
        required: ["id"],
      },
    },
    handoffActions: {
      type: "array",
      items: {
        type: "object",
        properties: {
          id: { type: "string" },
          label: { type: "string" },
          destination: { type: "string" },
          condition: { anyOf: [formJsonCondition, { type: "string" }] },
          payloadFields: { type: "array", items: { type: "string" } },
          type: { type: "string" },
          config: {},
        },
      },
    },
    review: {
      type: "object",
      properties: {
        humanReviewRequired: { type: "boolean" },
        reviewAreas: { type: "array", items: { type: "string" } },
      },
      required: ["humanReviewRequired", "reviewAreas"],
    },
    reviewMetadata: {
      type: "object",
      properties: {
        approvers: { type: "array", items: { type: "string" } },
        requirements: { type: "array", items: { type: "string" } },
      },
      required: ["approvers", "requirements"],
    },
    scoring: {
      type: "object",
      properties: {
        description: { type: "string" },
        dimensions: {
          type: "array",
          minItems: 1,
          items: {
            type: "object",
            properties: {
              id: { type: "string" },
              label: { type: "string" },
              description: { type: "string" },
              weight: { type: "number" },
              rules: {
                type: "array",
                minItems: 1,
                items: {
                  type: "object",
                  properties: {
                    field: { type: "string" },
                    optionPoints: {
                      type: "object",
                      additionalProperties: { type: "number" },
                    },
                    ranges: {
                      type: "array",
                      items: {
                        type: "object",
                        properties: {
                          min: { type: "number" },
                          max: { type: "number" },
                          points: { type: "number" },
                        },
                        required: ["points"],
                      },
                    },
                    multiplier: { type: "number" },
                    truePoints: { type: "number" },
                    falsePoints: { type: "number" },
                  },
                  required: ["field"],
                },
              },
            },
            required: ["id", "label", "rules"],
          },
        },
        bands: {
          type: "array",
          items: {
            type: "object",
            properties: {
              id: { type: "string" },
              label: { type: "string" },
              min: { type: "number" },
              max: { type: "number" },
            },
            required: ["id", "label", "min"],
          },
        },
      },
      required: ["dimensions"],
    },
  },
  required: ["version", "stages"],
} as const;

// ============================================================================
// --- Ephemeral Interactive UI Blocks ---
// ============================================================================

export const StatItemSchema = z.object({
  icon: z.string().optional(),
  label: z.string().min(1),
  value: z.string().min(1),
  delta: z.string().optional(),
  tone: z.enum(["up", "down", "neutral"]).optional()
});
export type StatItem = z.infer<typeof StatItemSchema>;

export const StatsBlockSchema = z.object({
  kind: z.literal("stats"),
  items: z.array(StatItemSchema).min(1)
});
export type StatsBlockData = z.infer<typeof StatsBlockSchema>;

export const CalloutBlockSchema = z.object({
  kind: z.literal("callout"),
  severity: z.enum(["risk", "opportunity", "info", "success"]),
  title: z.string().min(1),
  body: z.string().optional()
});
export type CalloutBlockData = z.infer<typeof CalloutBlockSchema>;

export const ActionItemSchema = z.object({
  icon: z.string().optional(),
  text: z.string().min(1),
  owner: z.string().optional(),
  due: z.string().optional()
});
export type ActionItem = z.infer<typeof ActionItemSchema>;

export const ActionsBlockSchema = z.object({
  kind: z.literal("actions"),
  title: z.string().optional(),
  items: z.array(ActionItemSchema).min(1)
});
export type ActionsBlockData = z.infer<typeof ActionsBlockSchema>;

export const ChartThemeTokenSchema = z.enum([
  "chart-1",
  "chart-2",
  "chart-3",
  "chart-4",
  "chart-5"
]);
export type ChartThemeToken = z.infer<typeof ChartThemeTokenSchema>;

export const ChartValueFormatSchema = z.enum(["number", "percent", "currency"]);
export type ChartValueFormat = z.infer<typeof ChartValueFormatSchema>;

export const ChartSeriesSchema = z.object({
  name: z.string(),
  data: z.array(z.number()),
  color: ChartThemeTokenSchema.optional()
});
export type ChartSeries = z.infer<typeof ChartSeriesSchema>;

export const ChartDrilldownSchema = z.object({
  title: z.string().optional(),
  details: z.record(z.string(), z.unknown()).optional(),
  followUps: z.array(z.string()).optional()
});
export type ChartDrilldown = z.infer<typeof ChartDrilldownSchema>;

export const ChartBlockSchema = z.object({
  kind: z.literal("chart"),
  chartType: z.enum(["bar", "line", "pie", "radar", "area"]),
  title: z.string().optional(),
  description: z.string().optional(),
  unit: z.string().optional(),
  valueFormat: ChartValueFormatSchema.optional(),
  yLabel: z.string().optional(),
  stacked: z.boolean().optional(),
  categories: z.array(z.string()).optional(),
  series: z.array(ChartSeriesSchema),
  drilldown: ChartDrilldownSchema.optional(),
  followUps: z.array(z.string()).optional()
});
export type ChartBlockData = z.infer<typeof ChartBlockSchema>;

export interface TreeNode {
  id: string;
  label?: string;
  name?: string;
  type?: string;
  subtitle?: string;
  role?: string;
  icon?: string;
  badge?: string;
  badgeTone?: "success" | "warning" | "error" | "info" | "gray";
  status?: string;
  data?: Record<string, unknown>;
  children?: TreeNode[];
}

export const TreeNodeSchema: z.ZodType<TreeNode> = z.lazy(() =>
  z.object({
    id: z.string().min(1),
    label: z.string().optional(),
    name: z.string().optional(),
    type: z.string().optional(),
    subtitle: z.string().optional(),
    role: z.string().optional(),
    icon: z.string().optional(),
    badge: z.string().optional(),
    badgeTone: z.enum(["success", "warning", "error", "info", "gray"]).optional(),
    status: z.string().optional(),
    data: z.record(z.string(), z.unknown()).optional(),
    children: z.array(z.lazy(() => TreeNodeSchema)).optional()
  })
);

export const TreeEdgeSchema = z.object({
  from: z.string().optional(),
  source: z.string().optional(),
  to: z.string().optional(),
  target: z.string().optional(),
  label: z.string().optional(),
  style: z.enum(["solid", "dashed", "dotted"]).optional()
});
export type TreeEdge = z.infer<typeof TreeEdgeSchema>;

export const TreeBlockSchema = z.object({
  kind: z.enum(["tree", "node-diagram", "node_diagram", "orgchart"]).default("tree"),
  title: z.string().optional(),
  description: z.string().optional(),
  layout: z.enum(["hierarchical", "radial", "flow", "horizontal", "vertical"]).optional(),
  root: TreeNodeSchema.optional(),
  nodes: z.array(TreeNodeSchema).optional(),
  edges: z.array(TreeEdgeSchema).default([]),
  company: z.string().optional(),
  people: z.array(TreeNodeSchema).optional(),
  reports: z.array(TreeEdgeSchema).optional()
});
export type TreeBlockData = z.infer<typeof TreeBlockSchema>;

export const NodeDiagramBlockSchema = TreeBlockSchema;
export type NodeDiagramBlockData = TreeBlockData;

export const OrgChartBlockSchema = TreeBlockSchema;
export type OrgChartBlockData = TreeBlockData;
export const OrgChartPersonSchema = TreeNodeSchema;
export type OrgChartPerson = TreeNode;
export const OrgChartReportSchema = TreeEdgeSchema;
export type OrgChartReport = TreeEdge;

export const ProposalItemSchema = z.object({
  id: z.string().optional(),
  title: z.string().min(1),
  description: z.string().min(1),
  rationale: z.string().optional(),
  status: z.string().optional(),
  priority: z.enum(["low", "medium", "high", "urgent"]).optional(),
  estimatedHours: z.number().optional()
});
export type ProposalItem = z.infer<typeof ProposalItemSchema>;

export const ProposalsBlockSchema = z.object({
  kind: z.enum(["proposals", "followup", "follow-up"]).default("proposals"),
  title: z.string().optional(),
  description: z.string().optional(),
  items: z.array(ProposalItemSchema).min(1)
});
export type ProposalsBlockData = z.infer<typeof ProposalsBlockSchema>;

/**
 * A selectable choice with a stable id. Used by form questions (`FormQuestion.choices`) and,
 * as the same contract, by structured elicitation (`ElicitationOption`, which adds `preview`).
 */
export const FormChoiceSchema = z.object({
  id: z.string(),
  label: z.string(),
  description: z.string().optional(),
  isRecommended: z.boolean().optional()
});
export type FormChoice = z.infer<typeof FormChoiceSchema>;

export const FormQuestionSchema = z.object({
  id: z.string().optional(),
  label: z.string().optional(),
  question: z.string().optional(),
  /** `rank`: order every choice; the submitted value is the list of choice ids in rank order. */
  type: z.enum(["text", "textarea", "radio", "select", "checkbox", "rank"]).optional(),
  /** Plain string choices. Prefer `choices` when the answer needs stable ids or descriptions. */
  options: z.array(z.string()).optional(),
  /** Choices with stable ids. When present, hosts submit choice ids instead of labels. */
  choices: z.array(FormChoiceSchema).optional(),
  /** Allow a free-text answer alongside (or instead of) the listed choices. */
  allowCustom: z.boolean().optional(),
  placeholder: z.string().optional(),
  required: z.boolean().optional(),
  defaultValue: z.any().optional()
});
export type FormQuestion = z.infer<typeof FormQuestionSchema>;

export const FormBlockSchema = z.object({
  kind: z.enum(["form", "clarification", "question"]).default("form"),
  title: z.string().optional(),
  description: z.string().optional(),
  questions: z.array(FormQuestionSchema).optional(),
  fields: z.array(FormQuestionSchema).optional(),
  submitLabel: z.string().optional()
});
export type FormBlockData = z.infer<typeof FormBlockSchema>;

// --- Structured Elicitation ---
// A structured clarification question an agent asks instead of an open-ended one. It's a
// one-question form: hosts can render it as a `clarification` form block (see
// `elicitationToFormBlock` in @pixerate/genui-core), and its options are `FormChoice`s.
// Mark the recommended option with `isRecommended` and list it first. Hosts supply their own
// "Other" entry when `allowCustomResponse` is set, so don't add one to `options`.

export const ElicitationQuestionTypeSchema = z.enum(["single_select", "multi_select", "free_form", "rank_priorities"]);
export type ElicitationQuestionType = z.infer<typeof ElicitationQuestionTypeSchema>;

/** Fewest and most options a choice question (anything but `free_form`) may offer. */
export const ELICITATION_MIN_OPTIONS = 2;
export const ELICITATION_MAX_OPTIONS = 4;
/** Most questions in one `ElicitationBatch`. */
export const ELICITATION_MAX_BATCH_QUESTIONS = 4;
/** Longest `header` chip label. */
export const ELICITATION_HEADER_MAX_LENGTH = 12;

export const ElicitationOptionSchema = FormChoiceSchema.extend({
  /**
   * Content shown while the option is focused, such as a code snippet or a mockup.
   * Only valid on `single_select` questions.
   */
  preview: z.string().optional()
});
export type ElicitationOption = z.infer<typeof ElicitationOptionSchema>;

function addDuplicateIssues(ids: string[], path: string, label: string, ctx: z.RefinementCtx) {
  const seen = new Set<string>();
  ids.forEach((id, index) => {
    if (seen.has(id)) {
      ctx.addIssue({ code: z.ZodIssueCode.custom, path: [path, index], message: `Duplicate ${label} "${id}".` });
    }
    seen.add(id);
  });
}

export const ElicitationRequestSchema = z
  .object({
    id: z.string(),
    question: z.string(),
    /** Short chip label for the question, e.g. "Auth method". */
    header: z.string().max(ELICITATION_HEADER_MAX_LENGTH).optional(),
    type: ElicitationQuestionTypeSchema,
    /**
     * `ELICITATION_MIN_OPTIONS`–`ELICITATION_MAX_OPTIONS` options with unique ids; `free_form`
     * may have none.
     */
    options: z.array(ElicitationOptionSchema),
    contextRationale: z.string().optional(),
    allowCustomResponse: z.boolean().optional()
  })
  .superRefine((request, ctx) => {
    if (request.type !== "free_form") {
      const count = request.options.length;
      if (count < ELICITATION_MIN_OPTIONS || count > ELICITATION_MAX_OPTIONS) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["options"],
          message: `A ${request.type} question must offer ${ELICITATION_MIN_OPTIONS} to ${ELICITATION_MAX_OPTIONS} options (got ${count}).`
        });
      }
    }
    addDuplicateIssues(request.options.map((o) => o.id), "options", "option id", ctx);
    if (request.type !== "single_select") {
      request.options.forEach((option, index) => {
        if (option.preview !== undefined) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            path: ["options", index, "preview"],
            message: "Option previews are only valid on single_select questions."
          });
        }
      });
    }
  });
export type ElicitationRequest = z.infer<typeof ElicitationRequestSchema>;

export const ElicitationResponseSchema = z.object({
  requestId: z.string(),
  selectedOptionIds: z.array(z.string()).optional(),
  customText: z.string().optional(),
  rankings: z.array(z.string()).optional()
});
export type ElicitationResponse = z.infer<typeof ElicitationResponseSchema>;

/** Several related questions asked together, answered with one `ElicitationBatchResponse`. */
export const ElicitationBatchSchema = z
  .object({
    id: z.string(),
    questions: z.array(ElicitationRequestSchema).min(1).max(ELICITATION_MAX_BATCH_QUESTIONS)
  })
  .superRefine((batch, ctx) => {
    addDuplicateIssues(batch.questions.map((q) => q.id), "questions", "question id", ctx);
  });
export type ElicitationBatch = z.infer<typeof ElicitationBatchSchema>;

/** One `ElicitationResponse` per answered question, keyed by `requestId`. */
export const ElicitationBatchResponseSchema = z
  .object({
    batchId: z.string(),
    responses: z.array(ElicitationResponseSchema).min(1).max(ELICITATION_MAX_BATCH_QUESTIONS)
  })
  .superRefine((response, ctx) => {
    addDuplicateIssues(response.responses.map((r) => r.requestId), "responses", "requestId", ctx);
  });
export type ElicitationBatchResponse = z.infer<typeof ElicitationBatchResponseSchema>;

export const BUILT_IN_EPHEMERAL_LANGS = [
  "stats",
  "callout",
  "actions",
  "chart",
  "tree",
  "node-diagram",
  "proposals",
  "followup",
  "form",
  "clarification",
  "question"
] as const;
export type BuiltInEphemeralLang = (typeof BUILT_IN_EPHEMERAL_LANGS)[number];

export type BuiltInEphemeralBlockData =
  | StatsBlockData
  | CalloutBlockData
  | ActionsBlockData
  | ChartBlockData
  | TreeBlockData
  | ProposalsBlockData
  | FormBlockData;

// --- SVG and Animated SVG Generation ---
export const SvgStyleArchetypeSchema = z.enum([
  "minimalist",
  "neubrutalist",
  "skeuomorphic",
  "flat",
  "custom",
  "prompt-driven"
]);
export type SvgStyleArchetype = z.infer<typeof SvgStyleArchetypeSchema>;

export const SvgReferenceArtifactSchema = z.object({
  type: z.enum(["image", "video", "document"]).describe("Reference artifact type"),
  url: z.string().describe("Asset URL or data URL"),
  mimeType: z.string().optional().describe("MIME type if known"),
  description: z.string().optional().describe("Contextual description or role of this reference")
});
export type SvgReferenceArtifact = z.infer<typeof SvgReferenceArtifactSchema>;

export const SvgPaletteTokensSchema = z.object({
  canvasBg: z.string().optional().describe("Canvas background color (default transparent)"),
  chassis: z.string().optional().describe("Main body / subject color"),
  stroke: z.string().optional().describe("Primary stroke color"),
  accent1: z.string().optional().describe("Primary accent color"),
  accent2: z.string().optional().describe("Secondary accent color"),
  shadow: z.string().optional().describe("Shadow color with opacity"),
  custom: z.record(z.string(), z.string()).optional().describe("Additional custom CSS color variables")
});
export type SvgPaletteTokens = z.infer<typeof SvgPaletteTokensSchema>;

export const KineticBlueprintSchema = z.object({
  title: z.string().optional().describe("Title of the kinetic illustration"),
  loopDurationMs: z.number().positive().describe("Harmonic time base loop duration in milliseconds (e.g. 2400, 3600, 4800)"),
  motionPersonality: z.string().describe("Motion personality (e.g. bouncy, snappy, smooth, mechanical, organic)"),
  styleArchetype: SvgStyleArchetypeSchema.optional().describe("Visual style archetype derived from references or prompt"),
  palette: SvgPaletteTokensSchema.describe("Palette color tokens for adaptive theming"),
  primaryAnchor: z.string().describe("Primary anchor animation cycle (e.g. idle breathing, floating, or rotating cycle)"),
  secondaryMechanics: z.array(z.string()).optional().describe("Secondary mechanics (e.g. conveyors, gears, fluid flow)"),
  eventActions: z.array(z.string()).optional().describe("Event actions (e.g. droplets, sparks, pulses with delays)"),
  ambientParticles: z.array(z.string()).optional().describe("Ambient particles drifting with staggered offsets")
});
export type KineticBlueprint = z.infer<typeof KineticBlueprintSchema>;

export const SvgValidationCheckSchema = z.object({
  selfContained: z.boolean().describe("Whether the SVG contains no external url() or scripts"),
  responsive: z.boolean().describe("Whether viewBox is defined with width/height 100%"),
  stackingOrderValid: z.boolean().describe("Whether foreground and labels sit at the end of the DOM"),
  transformIsolated: z.boolean().describe("Whether animated elements separate coordinate translate from keyframe motion"),
  boundaryClamped: z.boolean().describe("Whether moving elements stay within canvas bounds"),
  dualThemeVerified: z.boolean().describe("Whether dark mode media query and CSS custom properties are properly defined"),
  accessible: z.boolean().default(true).describe("Whether the SVG includes role=\"img\" and title/aria-labelledby accessibility attributes"),
  reducedMotion: z.boolean().default(true).describe("Whether animated SVG provides @media (prefers-reduced-motion: reduce) rules")
});
export type SvgValidationCheck = z.infer<typeof SvgValidationCheckSchema>;

export const VisualQAAuditSchema = z.object({
  passed: z.boolean().describe("Whether visual QA passed all criteria"),
  checks: SvgValidationCheckSchema.optional(),
  frameSlicesCount: z.number().int().nonnegative().optional().describe("Number of frame slices captured and audited"),
  issues: z.array(z.string()).default([]).describe("Issues detected during static or multimodal visual audit"),
  recommendations: z.array(z.string()).default([]).describe("Refinement suggestions applied or needed")
});
export type VisualQAAudit = z.infer<typeof VisualQAAuditSchema>;

export const SvgGenerationOptionsSchema = z.object({
  prompt: z.string().describe("User prompt describing the SVG subject, style, and motion"),
  animated: z.boolean().optional().default(true).describe("Whether to generate an animated SVG or static SVG"),
  currentSvg: z.string().optional().describe("Existing SVG for iterative modification"),
  archetype: SvgStyleArchetypeSchema.optional().describe("Preferred stylistic archetype"),
  viewBox: z.string().optional().default("0 0 512 512").describe("SVG viewBox dimensions"),
  loopDurationMs: z.number().optional().describe("Target loop duration in ms (default 3600ms)"),
  references: z.array(SvgReferenceArtifactSchema).optional().describe("Reference artifacts (video/image/document)"),
  visualQA: z.boolean().optional().default(true).describe("Whether to run the visual QA audit loop"),
  maxRetries: z.number().int().nonnegative().optional().default(2).describe("Maximum retries for visual/code refinement"),
  systemPrompt: z.string().optional().describe("Custom system prompt override"),
  temperature: z.number().optional().describe("Model temperature")
});
export type SvgGenerationOptionsPayload = z.input<typeof SvgGenerationOptionsSchema>;

export const SvgGenerationResultSchema = z.object({
  svg: z.string().describe("Clean, self-contained SVG markup"),
  animated: z.boolean().describe("Whether the SVG is animated"),
  viewBox: z.string().describe("ViewBox of the generated SVG"),
  blueprint: KineticBlueprintSchema.optional().describe("Kinetic blueprint generated for animated SVG"),
  qaAudit: VisualQAAuditSchema.optional().describe("Visual QA audit results"),
  rawOutput: z.string().optional().describe("Raw LLM output")
});
export type SvgGenerationResult = z.infer<typeof SvgGenerationResultSchema>;


// --- Page contract, picture requests and look results (sandboxed pages and engine components) ---

/**
 * A page's motion, as it reports it. The page exposes `window[global] = { duration, seek(p),
 * play() }`: `seek` is frame-pure (the picture at p depends on p alone), p = 1 is the rest
 * state, and the page never autoplays while hidden or under prefers-reduced-motion.
 */
export const PageMotionInfoSchema = z.object({
  global: z.string().min(1).describe("The window property holding the motion object, e.g. 'diagramMotion'"),
  duration: z.number().nonnegative().describe("Length of play() in milliseconds")
});
export type PageMotionInfo = z.infer<typeof PageMotionInfoSchema>;

/** The attributes a page marks itself with, so hosts can capture, chrome and describe it without knowing it. */
export const PAGE_MARK_ATTRIBUTES = {
  picture: "data-picture",
  control: "data-control",
  chrome: "data-chrome",
  about: "data-about"
} as const;

export const PageControlSchema = z.object({
  id: z.string().min(1),
  label: z.string(),
  kind: z.enum(["range", "select", "toggle", "text", "button"]),
  value: z.union([z.string(), z.number(), z.boolean()]).optional(),
  options: z.array(z.object({ value: z.string(), label: z.string() })).optional(),
  min: z.number().optional(),
  max: z.number().optional(),
  step: z.number().optional()
});
export type PageControl = z.infer<typeof PageControlSchema>;

/** What a page reports about itself (from its marks). */
export const PageMarksSchema = z.object({
  pictureLayers: z.number().int().nonnegative().describe("Canvas and SVG layers inside the data-picture container"),
  controls: z.array(PageControlSchema).default([]),
  about: z.string().optional().describe("Plain-text description from data-about"),
  motion: PageMotionInfoSchema.optional()
});
export type PageMarks = z.infer<typeof PageMarksSchema>;

export const PageThemeModeSchema = z.enum(["light", "dark"]);
export type PageThemeMode = z.infer<typeof PageThemeModeSchema>;

/** Messages between a host and a sandboxed page over postMessage. Every message carries `v: 1`. */
export const PageMessageSchema = z.discriminatedUnion("type", [
  z.object({ v: z.literal(1), type: z.literal("ready"), marks: PageMarksSchema.optional() }),
  z.object({ v: z.literal(1), type: z.literal("seek"), p: z.number().min(0).max(1) }),
  z.object({ v: z.literal(1), type: z.literal("replay") }),
  z.object({
    v: z.literal(1),
    type: z.literal("theme"),
    mode: PageThemeModeSchema,
    tokens: z.record(z.string(), z.string()).optional().describe("CSS custom property → value")
  }),
  z.object({ v: z.literal(1), type: z.literal("marks-request") }),
  z.object({ v: z.literal(1), type: z.literal("marks"), marks: PageMarksSchema }),
  z.object({ v: z.literal(1), type: z.literal("control"), id: z.string(), value: z.union([z.string(), z.number(), z.boolean()]) }),
  z.object({ v: z.literal(1), type: z.literal("error"), message: z.string(), detail: z.string().optional() })
]);
export type PageMessage = z.infer<typeof PageMessageSchema>;

/** What pictures to take of a component or page. One shape for every renderer. */
export const PictureRequestSchema = z.object({
  widths: z.array(z.number().int().positive()).min(1).default([1200]).describe("CSS px"),
  height: z.number().int().positive().optional().describe("CSS px; absent means the content's height"),
  themes: z.array(PageThemeModeSchema).min(1).default(["light", "dark"]),
  at: z.array(z.number().min(0).max(1)).min(1).default([1]).describe("Motion progress values; 1 is at rest"),
  hover: z.string().optional().describe("CSS selector of an element to hover before each picture"),
  scale: z.number().positive().max(4).default(1).describe("Device pixel ratio"),
  format: z.enum(["png", "jpeg"]).default("png")
});
export type PictureRequest = z.infer<typeof PictureRequestSchema>;
export type PictureRequestInput = z.input<typeof PictureRequestSchema>;

export const PictureRefSchema = z.object({
  ref: z.string().min(1).describe("URL, data URI or storage path of the image"),
  width: z.number().int().positive(),
  height: z.number().int().positive(),
  theme: PageThemeModeSchema,
  at: z.number().min(0).max(1).default(1),
  hover: z.string().optional()
});
export type PictureRef = z.infer<typeof PictureRefSchema>;

export const LookStatusSchema = z.enum(["pass", "warn", "fail"]);
export type LookStatus = z.infer<typeof LookStatusSchema>;

export const LookCheckSchema = z.object({
  id: z.string().min(1).describe("Check id, e.g. 'contrast', 'hit-target', 'reduced-motion', 'axe'"),
  status: LookStatusSchema,
  message: z.string(),
  target: z.string().optional().describe("What it's about: a CSS selector, a prop, or an element description"),
  ruleId: z.string().optional().describe("The aesthetic rule it enforces, if any"),
  picture: z.number().int().nonnegative().optional().describe("Index into LookResult.pictures")
});
export type LookCheck = z.infer<typeof LookCheckSchema>;

export const LookFindingSchema = z.object({
  text: z.string().min(1).describe("What a look (vision) check saw"),
  severity: LookStatusSchema.default("warn"),
  ruleId: z.string().optional().describe("The aesthetic rule it relates to"),
  referenceId: z.string().optional().describe("The aesthetic reference it relates to"),
  picture: z.number().int().nonnegative().optional()
});
export type LookFinding = z.infer<typeof LookFindingSchema>;

// --- UI dreams ---
// Before generating a UI, an image model can dream key states (stills) and, optionally, a video
// model a short clip of one interaction between two of them. An agent analyses the dream into
// layout, components, states and motion (`UiDreamAnalysis`), which feeds generation and
// render-and-look (`UiDreamComparison` on `LookResult.dream`). The dream is reference material:
// no dream pixel ever ships. See Pixerate/surreal-ui `plans/ui-dreams.md` and Pixerate/schemas#89.
//
// Rules: the analysis has no pixel geometry (boxes are 0–1 fractions of their frame, because image
// models return their own sizes), and no literal colours or milliseconds (the aesthetic skill owns
// the look, so motion durations and easings are names from `UiAestheticProfile.motion`).
//
// Privacy rule: a dream request sends the brief (and any skill references) to an image or video
// model, so a host dreams only when the user has turned dreaming on.

/** Most frames (key states) in one dream. */
export const UI_DREAM_MAX_FRAMES = 6;

/** Most keyframes extracted from one dream clip. */
export const UI_DREAM_MAX_KEYFRAMES = 12;

/** Maximum characters in the user's brief. */
export const UI_DREAM_MAX_BRIEF_CHARS = 4000;

/** Maximum characters in the image or video model's prompt. */
export const UI_DREAM_MAX_PROMPT_CHARS = 8000;

/** Maximum characters in a frame's `ref` when it is a data URL (about 6 MB of image). Clips are never data URLs. */
export const UI_DREAM_MAX_IMAGE_CHARS = 8_000_000;

const UiDreamIdSchema = z.string().min(1).max(64);
const UiDreamNameSchema = z
  .string()
  .regex(/^[a-z][a-z0-9]*(?:-[a-z0-9]+)*$/)
  .max(64);
const UiDreamUnitSchema = z.number().min(0).max(1);
const UiDreamSpanMsSchema = z
  .tuple([z.number().int().nonnegative(), z.number().int().nonnegative()])
  .refine(([from, to]) => from <= to, "A clip span runs forwards: [from, to] with from <= to")
  .describe("[from, to] in milliseconds from the start of the clip");
const UiDreamFlatValueSchema = z
  .union([z.string(), z.number(), z.boolean(), z.null()])
  .describe("A flat JSON value (string, number, boolean or null)");

/** What a dream is made of: key-state stills, or stills plus one clip between two of them. */
export const UiDreamMediumSchema = z.enum(["stills", "clip"]);
export type UiDreamMedium = z.infer<typeof UiDreamMediumSchema>;

/** The target viewport, in CSS px. Every box in an analysis is a fraction of a frame, never of this. */
export const UiDreamViewportSchema = z.object({
  width: z.number().int().positive().max(10_000).describe("CSS px"),
  height: z.number().int().positive().max(10_000).describe("CSS px")
});
export type UiDreamViewport = z.infer<typeof UiDreamViewportSchema>;

/** What the dream is for: the platform, the viewport and the themes to dream in. */
export const UiDreamTargetSchema = z.object({
  platform: PlatformTargetSchema,
  viewport: UiDreamViewportSchema,
  themes: z.array(PageThemeModeSchema).min(1).max(2).default(["light"])
});
export type UiDreamTarget = z.infer<typeof UiDreamTargetSchema>;
export type UiDreamTargetInput = z.input<typeof UiDreamTargetSchema>;

/** One still to dream: a key state such as `default`, `hover`, `open`, `empty`, `loading` or `error`. */
export const UiDreamFramePlanSchema = z.object({
  id: UiDreamIdSchema.describe("Frame id, unique in the request, e.g. 'default' or 'f1'"),
  state: z.string().min(1).max(64).describe("The state it shows, e.g. 'default', 'hover', 'open', 'empty', 'loading', 'error'"),
  note: z.string().max(500).optional().describe("What this frame should show, e.g. 'the menu open with three items'")
});
export type UiDreamFramePlan = z.infer<typeof UiDreamFramePlanSchema>;

/** The clip to dream: one interaction between two dreamed stills, which are its first and last frames. */
export const UiDreamClipPlanSchema = z
  .object({
    fromFrame: UiDreamIdSchema.describe("The still the clip starts on (the video model's first frame)"),
    toFrame: UiDreamIdSchema.describe("The still the clip ends on (the video model's last frame)"),
    interaction: z.string().min(1).max(500).describe("What happens, e.g. 'drag the third card to the top of the list'"),
    durationSeconds: z.number().int().min(4).max(8).describe("Clip length in seconds, 4 to 8")
  })
  .refine((clip) => clip.fromFrame !== clip.toFrame, { message: "A clip runs between two different frames", path: ["toFrame"] });
export type UiDreamClipPlan = z.infer<typeof UiDreamClipPlanSchema>;

/** Request body for a host's UI dream endpoint (`POST /api/agent/ui-dream`, the `ui_dream` capability). */
export const UiDreamRequestSchema = z
  .object({
    brief: z.string().min(1).max(UI_DREAM_MAX_BRIEF_CHARS).describe("The user's request, as given"),
    target: UiDreamTargetSchema,
    medium: UiDreamMediumSchema,
    frames: z.array(UiDreamFramePlanSchema).min(1).max(UI_DREAM_MAX_FRAMES).describe("The stills to dream, frame 1 first"),
    clip: UiDreamClipPlanSchema.optional().describe("Required when medium is 'clip'; absent otherwise"),
    componentTypeIds: z.array(z.string().min(1).max(128)).max(20).optional().describe("Catalog hints: UIComponentType ids"),
    aesthetic: UiAestheticRefSchema.optional().describe("The ui-aesthetic skill to dream in"),
    prompt: z.string().min(1).max(UI_DREAM_MAX_PROMPT_CHARS).describe("The model's prompt, built by genui-core"),
    teamId: z.string().min(1).max(128).optional().describe("Team to bill fuel against when the caller belongs to it")
  })
  .superRefine((request, ctx) => {
    const ids = new Set<string>();
    request.frames.forEach((frame, i) => {
      if (ids.has(frame.id)) ctx.addIssue({ code: "custom", message: `Duplicate frame id '${frame.id}'`, path: ["frames", i, "id"] });
      ids.add(frame.id);
    });
    if (request.medium === "clip" && !request.clip) {
      ctx.addIssue({ code: "custom", message: "A 'clip' dream needs a clip", path: ["clip"] });
    }
    if (request.medium === "stills" && request.clip) {
      ctx.addIssue({ code: "custom", message: "A 'stills' dream has no clip", path: ["clip"] });
    }
    if (request.clip) {
      for (const key of ["fromFrame", "toFrame"] as const) {
        if (!ids.has(request.clip[key])) {
          ctx.addIssue({ code: "custom", message: `Clip ${key} '${request.clip[key]}' is not one of the frames`, path: ["clip", key] });
        }
      }
    }
  });
export type UiDreamRequest = z.infer<typeof UiDreamRequestSchema>;
export type UiDreamRequestInput = z.input<typeof UiDreamRequestSchema>;

/** One dreamed image: a still, or a keyframe extracted from a clip. */
export const UiDreamFrameSchema = z.object({
  id: UiDreamIdSchema.describe("The frame id from the request (for a keyframe, its own id)"),
  state: z.string().min(1).max(64),
  ref: z
    .string()
    .min(1)
    .max(UI_DREAM_MAX_IMAGE_CHARS)
    .regex(/^(?:data:image\/(?:png|jpeg|webp);base64,|(?!data:))/, "A storage ref or URL, or a PNG, JPEG or WebP data URL")
    .describe("Storage path or URL of the image, or a PNG, JPEG or WebP data URL"),
  width: z.number().int().positive().describe("The image's own px; it may differ from the target viewport"),
  height: z.number().int().positive().describe("The image's own px; it may differ from the target viewport"),
  atMs: z.number().int().nonnegative().optional().describe("For a clip keyframe: where in the clip it was taken")
});
export type UiDreamFrame = z.infer<typeof UiDreamFrameSchema>;

/** A dreamed clip. Always a ref: a clip is too big for a data URL. */
export const UiDreamClipSchema = z
  .object({
    ref: z
      .string()
      .min(1)
      .max(2048)
      .regex(/^(?!data:)/, "A clip is a storage ref or URL, never a data URL")
      .describe("Storage path or URL of the video"),
    mimeType: z.string().regex(/^video\/[a-z0-9.+-]+$/).describe("e.g. 'video/mp4'"),
    durationMs: z.number().int().positive(),
    width: z.number().int().positive(),
    height: z.number().int().positive(),
    keyframes: z
      .array(UiDreamFrameSchema)
      .max(UI_DREAM_MAX_KEYFRAMES)
      .default([])
      .describe("Frames extracted at fixed times, for analysis and comparison; each has atMs")
  })
  .superRefine((clip, ctx) => {
    clip.keyframes.forEach((frame, i) => {
      if (frame.atMs === undefined || frame.atMs > clip.durationMs) {
        ctx.addIssue({ code: "custom", message: "A keyframe needs an atMs within the clip", path: ["keyframes", i, "atMs"] });
      }
    });
  });
export type UiDreamClip = z.infer<typeof UiDreamClipSchema>;
export type UiDreamClipInput = z.input<typeof UiDreamClipSchema>;

/** Fuel a dream cost, when metered. */
export const UiDreamFuelSchema = z.object({
  charged: z.number().int().nonnegative().describe("Fuel charged for this dream"),
  balance: z.number().int().optional().describe("Remaining balance after dreaming")
});
export type UiDreamFuel = z.infer<typeof UiDreamFuelSchema>;

/** Response from a host's UI dream endpoint. */
export const UiDreamResultSchema = z
  .object({
    id: UiDreamIdSchema.describe("The dream's id; analyses and comparisons point at it"),
    medium: UiDreamMediumSchema,
    frames: z.array(UiDreamFrameSchema).min(1).max(UI_DREAM_MAX_FRAMES).describe("The stills, in request order"),
    clip: UiDreamClipSchema.optional().describe("Present when medium is 'clip'"),
    model: z.string().min(1).max(128).describe("The model that made it (for a clip, the video model)"),
    createdAt: z.string().datetime({ offset: true }),
    latencyMs: z.number().int().nonnegative().describe("Wall time for the whole dream"),
    fuel: UiDreamFuelSchema.optional()
  })
  .superRefine((result, ctx) => {
    if (result.medium === "clip" && !result.clip) ctx.addIssue({ code: "custom", message: "A 'clip' dream has a clip", path: ["clip"] });
    if (result.medium === "stills" && result.clip) ctx.addIssue({ code: "custom", message: "A 'stills' dream has no clip", path: ["clip"] });
  });
export type UiDreamResult = z.infer<typeof UiDreamResultSchema>;
export type UiDreamResultInput = z.input<typeof UiDreamResultSchema>;

// --- UI dream analysis ---

/** Where an element sits in one frame, as fractions (0–1) of that frame. Never pixels. */
export const UiDreamBoxSchema = z
  .object({
    frameId: UiDreamIdSchema,
    x: UiDreamUnitSchema.describe("Left edge, as a fraction of the frame's width"),
    y: UiDreamUnitSchema.describe("Top edge, as a fraction of the frame's height"),
    w: UiDreamUnitSchema.describe("Width, as a fraction of the frame's width"),
    h: UiDreamUnitSchema.describe("Height, as a fraction of the frame's height")
  })
  .refine((box) => box.x + box.w <= 1 + 1e-6 && box.y + box.h <= 1 + 1e-6, "A box stays inside its frame");
export type UiDreamBox = z.infer<typeof UiDreamBoxSchema>;

export const UiDreamLayoutSchema = z.object({
  direction: z.enum(["row", "column", "grid", "stack", "overlay"]),
  align: z.enum(["start", "center", "end", "stretch", "between"]).optional(),
  gap: z.enum(["tight", "regular", "loose"]).optional().describe("A name, never px: the skill sets the spacing"),
  wrap: z.boolean().optional()
});
export type UiDreamLayout = z.infer<typeof UiDreamLayoutSchema>;

/** A node of the dream's layout tree, with its box in each frame it appears in. */
export const UiDreamElementSchema = z.object({
  id: UiDreamIdSchema,
  parentId: UiDreamIdSchema.optional(),
  label: z.string().min(1).max(120).describe("What it is, e.g. 'primary action', 'results list'"),
  boxes: z.array(UiDreamBoxSchema).max(UI_DREAM_MAX_FRAMES + UI_DREAM_MAX_KEYFRAMES).default([]),
  layout: UiDreamLayoutSchema.optional().describe("How its children are laid out")
});
export type UiDreamElement = z.infer<typeof UiDreamElementSchema>;
export type UiDreamElementInput = z.input<typeof UiDreamElementSchema>;

/**
 * How a dreamed component maps to the catalog: `catalog` (an existing type), `close` (an existing
 * type that needs a variant), `new-type` (a proposed new type) or `unmapped` (nothing fits).
 */
export const UiDreamComponentMatchSchema = z.enum(["catalog", "close", "new-type", "unmapped"]);
export type UiDreamComponentMatch = z.infer<typeof UiDreamComponentMatchSchema>;

/**
 * Why something is in the dream: the brief asked for it (`requested`), it is needed for what was
 * asked (`implied`), or the model added it (`embellishment`, dropped from generation by default).
 */
export const UiDreamProvenanceSchema = z.enum(["requested", "implied", "embellishment"]);
export type UiDreamProvenance = z.infer<typeof UiDreamProvenanceSchema>;

/** A component in the dream, mapped to the catalog. */
export const UiDreamComponentSchema = z.object({
  id: UiDreamIdSchema,
  elementIds: z.array(UiDreamIdSchema).min(1).max(20).describe("The layout elements it covers"),
  componentTypeId: z.string().min(1).max(128).describe("A UIComponentType.id from the catalog, or a proposed id for a new type"),
  match: UiDreamComponentMatchSchema,
  group: UiComponentGroupSchema.optional().describe("For a new type: which group it belongs to"),
  confidence: UiDreamUnitSchema,
  props: z
    .record(z.string(), UiDreamFlatValueSchema)
    .optional()
    .describe("Guessed props (label, variant, size); placeholder text is listed in inventedText"),
  inventedText: z.array(z.string().max(500)).max(50).optional().describe("Copy the dream made up: never used verbatim"),
  provenance: UiDreamProvenanceSchema
});
export type UiDreamComponent = z.infer<typeof UiDreamComponentSchema>;

/** One controlled value a state sets, in `UiStateField` terms, e.g. `{ componentId, field: 'open', value: true }`. */
export const UiDreamStateValueSchema = z.object({
  componentId: UiDreamIdSchema,
  field: z.string().min(1).max(64).describe("A UiStateField name, e.g. 'open', 'checked', 'value'"),
  value: UiDreamFlatValueSchema
});
export type UiDreamStateValue = z.infer<typeof UiDreamStateValueSchema>;

/** What a frame (or a span of the clip) shows. */
export const UiDreamStateSchema = z.object({
  id: UiDreamIdSchema,
  name: z.string().min(1).max(64).describe("e.g. 'default', 'hover', 'open', 'empty', 'loading', 'error'"),
  frameIds: z.array(UiDreamIdSchema).max(UI_DREAM_MAX_FRAMES + UI_DREAM_MAX_KEYFRAMES).default([]),
  clipSpanMs: UiDreamSpanMsSchema.optional(),
  values: z.array(UiDreamStateValueSchema).max(50).default([])
});
export type UiDreamState = z.infer<typeof UiDreamStateSchema>;
export type UiDreamStateInput = z.input<typeof UiDreamStateSchema>;

export const UiDreamTriggerKindSchema = z.enum(["click", "hover", "focus", "press", "drag", "swipe", "scroll", "pinch", "keyboard", "timer", "data"]);
export type UiDreamTriggerKind = z.infer<typeof UiDreamTriggerKindSchema>;

export const UiDreamTriggerSchema = z.object({
  kind: UiDreamTriggerKindSchema,
  componentId: UiDreamIdSchema.optional().describe("The component the user acts on"),
  key: z.string().min(1).max(32).optional().describe("For a keyboard trigger, e.g. 'Enter', 'Escape', 'ArrowDown'"),
  direction: z.enum(["up", "down", "left", "right", "in", "out"]).optional().describe("For a drag, swipe, scroll or pinch")
});
export type UiDreamTrigger = z.infer<typeof UiDreamTriggerSchema>;

export const UiDreamMotionKindSchema = z.enum([
  "none",
  "fade",
  "slide",
  "scale",
  "expand",
  "morph",
  "shared-element",
  "stagger",
  "spring",
  "follow-pointer"
]);
export type UiDreamMotionKind = z.infer<typeof UiDreamMotionKindSchema>;

/** How a transition moves. Durations and easings are names from `UiAestheticProfile.motion`, never ms or CSS. */
export const UiDreamMotionSchema = z.object({
  kind: UiDreamMotionKindSchema,
  duration: UiDreamNameSchema.optional().describe("A name from UiAestheticProfile.motion.durations, e.g. 'short' (never ms)"),
  easing: UiDreamNameSchema.optional().describe("A name from UiAestheticProfile.motion.easing, e.g. 'standard' (never CSS)"),
  choreography: z.string().max(280).optional().describe("e.g. 'list items stagger in after the panel'"),
  reducedMotion: z.enum(["static", "fade", "shorten"]).optional()
});
export type UiDreamMotion = z.infer<typeof UiDreamMotionSchema>;

/** A move from one state to another: what triggers it, the event it fires and how it moves. */
export const UiDreamTransitionSchema = z.object({
  id: UiDreamIdSchema,
  from: UiDreamIdSchema.describe("State id"),
  to: UiDreamIdSchema.describe("State id"),
  trigger: UiDreamTriggerSchema,
  event: z.string().min(1).max(64).optional().describe("The UiEvent name it fires, e.g. 'change', 'open'"),
  motion: UiDreamMotionSchema,
  evidence: z
    .object({
      frameIds: z.array(UiDreamIdSchema).max(UI_DREAM_MAX_FRAMES + UI_DREAM_MAX_KEYFRAMES).optional(),
      clipSpanMs: UiDreamSpanMsSchema.optional()
    })
    .default({}),
  confidence: UiDreamUnitSchema
});
export type UiDreamTransition = z.infer<typeof UiDreamTransitionSchema>;
export type UiDreamTransitionInput = z.input<typeof UiDreamTransitionSchema>;

export const UiDreamDropReasonSchema = z.enum(["embellishment", "invented", "inconsistent", "unmapped"]);
export type UiDreamDropReason = z.infer<typeof UiDreamDropReasonSchema>;

/**
 * A dream analysed into structure and behaviour, grounded in the catalog (version 1). Generation
 * uses the requested and implied components, the states and the transitions; the aesthetic skill
 * always wins on look. Ids are unique per list, and every reference points at an item in the
 * analysis (frame ids point at the dream's frames, which aren't in it).
 */
export const UiDreamAnalysisSchema = z
  .object({
    version: z.literal(1),
    dreamId: UiDreamIdSchema.describe("The UiDreamResult it analyses"),
    model: z.string().min(1).max(128).describe("The vision model that analysed it"),
    brief: z.string().min(1).max(UI_DREAM_MAX_BRIEF_CHARS),
    viewport: UiDreamViewportSchema.describe("The target viewport; boxes are fractions of a frame, not of this"),
    elements: z.array(UiDreamElementSchema).max(200).default([]),
    components: z.array(UiDreamComponentSchema).max(100).default([]),
    states: z.array(UiDreamStateSchema).max(20).default([]),
    transitions: z.array(UiDreamTransitionSchema).max(40).default([]),
    a11y: z
      .object({
        keyboard: z.record(z.string(), z.string()).default({}).describe("Key → what it does; folds into UiA11y.keyboard"),
        focusOrder: z.array(UiDreamIdSchema).max(100).optional().describe("Component ids in focus order")
      })
      .optional(),
    conflicts: z
      .array(z.object({ ruleId: z.string().optional().describe("The aesthetic rule it contradicts"), text: z.string().min(1).max(500) }))
      .max(50)
      .default([])
      .describe("Where the dream contradicts the aesthetic: the skill wins"),
    dropped: z
      .array(z.object({ what: z.string().min(1).max(280), reason: UiDreamDropReasonSchema }))
      .max(100)
      .default([])
  })
  .superRefine((analysis, ctx) => {
    const unique = (list: { id: string }[], path: string) => {
      const ids = new Set<string>();
      list.forEach((item, i) => {
        if (ids.has(item.id)) ctx.addIssue({ code: "custom", message: `Duplicate ${path} id '${item.id}'`, path: [path, i, "id"] });
        ids.add(item.id);
      });
      return ids;
    };
    const elements = unique(analysis.elements, "elements");
    const components = unique(analysis.components, "components");
    const states = unique(analysis.states, "states");
    unique(analysis.transitions, "transitions");
    const check = (ok: boolean, message: string, path: (string | number)[]) => {
      if (!ok) ctx.addIssue({ code: "custom", message, path });
    };
    analysis.elements.forEach((el, i) => {
      if (el.parentId !== undefined) check(elements.has(el.parentId) && el.parentId !== el.id, `Unknown parent '${el.parentId}'`, ["elements", i, "parentId"]);
    });
    analysis.components.forEach((c, i) =>
      c.elementIds.forEach((id, j) => check(elements.has(id), `Unknown element '${id}'`, ["components", i, "elementIds", j]))
    );
    analysis.states.forEach((s, i) =>
      s.values.forEach((v, j) => check(components.has(v.componentId), `Unknown component '${v.componentId}'`, ["states", i, "values", j, "componentId"]))
    );
    analysis.transitions.forEach((t, i) => {
      check(states.has(t.from), `Unknown state '${t.from}'`, ["transitions", i, "from"]);
      check(states.has(t.to), `Unknown state '${t.to}'`, ["transitions", i, "to"]);
      if (t.trigger.componentId !== undefined) {
        check(components.has(t.trigger.componentId), `Unknown component '${t.trigger.componentId}'`, ["transitions", i, "trigger", "componentId"]);
      }
    });
    analysis.a11y?.focusOrder?.forEach((id, i) => check(components.has(id), `Unknown component '${id}'`, ["a11y", "focusOrder", i]));
  });
export type UiDreamAnalysis = z.infer<typeof UiDreamAnalysisSchema>;
export type UiDreamAnalysisInput = z.input<typeof UiDreamAnalysisSchema>;

// --- UI dream comparison (render-and-look) ---

/** One rendered picture compared with the dream frame of the same state. Structure only: the skill owns the look. */
export const UiDreamComparisonPairSchema = z.object({
  frameId: UiDreamIdSchema.describe("The dream frame"),
  picture: z.number().int().nonnegative().describe("Index into LookResult.pictures"),
  state: z.string().min(1).max(64).describe("The state both show"),
  componentsPresent: z.array(UiDreamIdSchema).max(100).default([]).describe("Analysis component ids found in the picture"),
  missing: z.array(UiDreamIdSchema).max(100).default([]).describe("Analysis component ids not found in the picture"),
  extra: z.array(z.string().min(1).max(120)).max(100).default([]).describe("What the picture has that the dream doesn't, described"),
  layoutMatch: UiDreamUnitSchema.describe("How closely the layout matches; 1 is the same arrangement")
});
export type UiDreamComparisonPair = z.infer<typeof UiDreamComparisonPairSchema>;

/** How a generated result compares with its dream (`LookResult.dream`). */
export const UiDreamComparisonSchema = z.object({
  dreamId: UiDreamIdSchema.optional().describe("The UiDreamResult compared against"),
  pairs: z.array(UiDreamComparisonPairSchema).max(UI_DREAM_MAX_FRAMES + UI_DREAM_MAX_KEYFRAMES).default([]),
  score: UiDreamUnitSchema.describe("Overall structural match; 1 is a perfect match"),
  findings: z
    .array(LookFindingSchema)
    .default([])
    .describe("The comparison's findings, also in LookResult.findings with referenceId 'dream:<frameId>'")
});
export type UiDreamComparison = z.infer<typeof UiDreamComparisonSchema>;
export type UiDreamComparisonInput = z.input<typeof UiDreamComparisonSchema>;

/** The outcome of rendering something and checking the pictures. */
export const LookResultSchema = z.object({
  pictures: z.array(PictureRefSchema).default([]),
  checks: z.array(LookCheckSchema).default([]),
  findings: z.array(LookFindingSchema).default([]),
  score: z.number().min(0).max(1).optional().describe("Overall, from a look check; 1 is a perfect match to the aesthetic"),
  aesthetic: UiAestheticRefSchema.optional(),
  dream: UiDreamComparisonSchema.optional().describe("How the result compares with the UI dream it was built from")
});
export type LookResult = z.infer<typeof LookResultSchema>;

/** The worst status in a look result: 'fail' if any check or finding failed, then 'warn', else 'pass'. */
export function lookStatus(result: Pick<LookResult, "checks" | "findings">): LookStatus {
  const all = [...result.checks.map((c) => c.status), ...result.findings.map((f) => f.severity)];
  return all.includes("fail") ? "fail" : all.includes("warn") ? "warn" : "pass";
}
