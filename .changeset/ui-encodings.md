---
"@pixerate/schemas": minor
---

Encodings for data visuals and paradigms (Pixerate/surreal-ui#38): `UiEncodingSchema` says how to read one part of a visual: a `channel` (bar length, needle angle, colour), the data `field` it shows and its `meaning`, or `decoration: true` for a part that shows no data, so readers know not to read it as data. `UiDescriptor.encodings` lets a provider list them for an item, and `UIComponentType.encodings` carries them on the type. A data channel must name its field and decoration must not; the Zod schema checks this, and the exported JSON Schema (and Swift) cannot express it. JSON Schemas and Swift regenerated.
