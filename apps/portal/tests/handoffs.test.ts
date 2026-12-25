import { describe, expect, it } from "vitest";

import { SAMPLE_HANDOFFS } from "../src/constant/sample-data";
import { filterHandoffs } from "../src/utils/filter-handoffs";

describe("sample hand-offs", () => {
  it("filters by state", () => {
    expect(filterHandoffs(SAMPLE_HANDOFFS, "OPEN", "")).toHaveLength(1);
    expect(filterHandoffs(SAMPLE_HANDOFFS, "RESOLVED", "")).toHaveLength(0);
  });

  it("searches the person and the question", () => {
    expect(filterHandoffs(SAMPLE_HANDOFFS, "all", "UNHAPPY")).toHaveLength(1);
    expect(filterHandoffs(SAMPLE_HANDOFFS, "all", "nobody")).toHaveLength(0);
  });
});
