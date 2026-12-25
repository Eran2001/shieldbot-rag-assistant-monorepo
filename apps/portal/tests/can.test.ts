import { describe, expect, it } from "vitest";

import { can } from "../src/utils/can";

describe("can", () => {
  it("lets only staff manage hand-offs", () => {
    expect(can("STAFF", "handoffs.manage")).toBe(true);
    expect(can("CUSTOMER", "handoffs.manage")).toBe(false);
  });

  it("refuses when nobody is signed in", () => {
    expect(can(undefined, "handoffs.manage")).toBe(false);
  });
});
