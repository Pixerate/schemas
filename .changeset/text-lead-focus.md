---
"@pixerate/schemas": minor
---

Add an optional `focus` to the text-lead requests (`JazzTextLeadRequest` and `JazzTextLeadV2Request`): the UTF-16 range of the sentence the writer just edited in the middle of `paragraph`, so the server can read it with the most care. Swash's as-you-type checks only look behind each word as it is typed, so an edit in the middle of a sentence can leave slips after it. Also generated into JSON Schema and Swift.
