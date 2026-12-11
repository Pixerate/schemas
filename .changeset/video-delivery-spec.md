---
"@pixerate/schemas": minor
---

Add `VideoDeliverySpecSchema` (what a destination such as an App Store preview takes: exact size, duration range, frame-rate cap, codec, profile, pixel format, audio rule, size and bit-rate limits, whether it shows a poster frame), `VideoSpecCheckSchema` (a file checked against one) and `VideoTimecodeSchema` (`HH:MM:SS:FF`). `MediaProbeResultSchema` gains optional `pixelFormat` and `videoProfile`.
