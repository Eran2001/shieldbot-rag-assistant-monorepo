import { parseSource } from "@/utils/parse-source";

export const SourceText = ({ text }: { text: string }) => (
  <div className="grid grid-cols-[minmax(0,1fr)] gap-3">
    {parseSource(text).map((block, index) =>
      block.kind === "text" ? (
        <p key={index} className="source-text m-0 whitespace-pre-wrap">{block.text}</p>
      ) : (
        <div key={index} className="overflow-x-auto">
          <table className="data-table data-table-tight source-table">
            <thead>
              <tr>{block.head.map((cell, at) => <th key={at}>{cell}</th>)}</tr>
            </thead>
            <tbody>
              {block.rows.map((row, at) => (
                <tr key={at}>{row.map((cell, column) => <td key={column} data-label={block.head[column]}>{cell}</td>)}</tr>
              ))}
            </tbody>
          </table>
        </div>
      ),
    )}
  </div>
);
