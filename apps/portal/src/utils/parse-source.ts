export type SourceBlock = { kind: "text"; text: string } | { kind: "table"; head: string[]; rows: string[][] };

/* Markdown marks a reader has no use for. */
const plain = (line: string) => line.replace(/\*\*/g, "").replace(/^(Document note: )?>\s?/, "$1");

const cells = (line: string) => plain(line).replace(/^\||\|$/g, "").split("|").map((cell) => cell.trim());

const toTable = (lines: string[]): SourceBlock => {
  const [head, , ...rows] = lines;
  return { kind: "table", head: cells(head), rows: rows.map(cells) };
};

/** A cited section as readable blocks. The first two lines only repeat the title the reader already sees. */
export const parseSource = (source: string): SourceBlock[] =>
  source
    .replace(/^Document: .*\n+Section: .*\n+/, "")
    .split(/((?:^\|.*(?:\n|$))+)/m)
    .map((part) => part.trim())
    .filter(Boolean)
    .map((part) =>
      part.startsWith("|") ? toTable(part.split("\n")) : { kind: "text", text: part.split("\n").map(plain).join("\n") },
    );
