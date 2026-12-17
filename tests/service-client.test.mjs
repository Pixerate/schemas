import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { ServiceClientSchema } from "../dist/index.js";

describe("ServiceClientSchema", () => {
  it("accepts the native apps that call pixerate.com", () => {
    for (const client of ["pixerate", "jazzpaint", "swash"]) {
      assert.equal(ServiceClientSchema.parse(client), client);
    }
  });

  it("rejects spellings it doesn't list", () => {
    for (const client of ["jazz-paint", "JazzPaint", "Swash", ""]) {
      assert.equal(ServiceClientSchema.safeParse(client).success, false);
    }
  });
});
