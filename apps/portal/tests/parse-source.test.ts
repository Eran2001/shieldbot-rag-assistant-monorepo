import { describe, expect, it } from "vitest";

import { parseSource } from "../src/utils/parse-source";

describe("parseSource", () => {
  it("drops the repeated heading and reads a table", () => {
    const source = "Document: Policy\n\nSection: Waiting\n\nDocument note: > From **2026**.\n\n| Type | Period |\n|---|---|\n| Illness | **30** days |\n\nSee above.";
    expect(parseSource(source)).toEqual([
      { kind: "text", text: "Document note: From 2026." },
      { kind: "table", head: ["Type", "Period"], rows: [["Illness", "30 days"]] },
      { kind: "text", text: "See above." },
    ]);
  });
});
