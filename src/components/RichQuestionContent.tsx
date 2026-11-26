"use client";

import React from "react";

interface TableCell {
  text: string;
  colSpan: number;
}

type Block =
  | { kind: "text"; content: string }
  | { kind: "table"; rows: TableCell[][] };

function parseBlocks(raw: string): Block[] {
  const lines = raw.split(/\r?\n/);
  const blocks: Block[] = [];
  let textBuf: string[] = [];
  let tableBuf: TableCell[][] = [];

  const flushText = () => {
    const joined = textBuf.join("\n").trim();
    if (joined) blocks.push({ kind: "text", content: joined });
    textBuf = [];
  };

  const flushTable = () => {
    if (tableBuf.length > 0) {
      blocks.push({ kind: "table", rows: tableBuf });
      tableBuf = [];
    }
  };

  for (const line of lines) {
    const trimmed = line.trim();
    if (trimmed.startsWith("|") && trimmed.endsWith("|") && trimmed.length > 2) {
      flushText();
      // Skip pure markdown separator rows like |---|---|
      if (/^\|[\s:-]+\|$/.test(trimmed.replace(/\|/g, "|"))) {
        const inner = trimmed.slice(1, -1).split("|");
        if (inner.every((c) => /^[\s:-]+$/.test(c))) continue;
      }

      const rawCells = trimmed.slice(1, -1).split("|");
      const parsedRow: TableCell[] = rawCells.map((cell) => {
        const colMatch = cell.match(/<td\s+colspan\s*=\s*["']?(\d+)["']?\s*\/?>/i);
        const colSpan = colMatch ? Math.max(1, parseInt(colMatch[1], 10)) : 1;
        const cleanText = cell
          .replace(/<td\s+colspan\s*=\s*["']?\d+["']?\s*\/?>/gi, "")
          .trim();
        return { text: cleanText, colSpan };
      });
      tableBuf.push(parsedRow);
    } else {
      flushTable();
      textBuf.push(line);
    }
  }

  flushText();
  flushTable();
  return blocks;
}

export default function RichQuestionContent({
  content,
  className = "",
}: {
  content: string;
  className?: string;
}) {
  const blocks = parseBlocks(content || "");

  return (
    <div className={`space-y-3 ${className}`}>
      {blocks.map((block, bIdx) => {
        if (block.kind === "text") {
          return (
            <p
              key={bIdx}
              className="whitespace-pre-line text-sm leading-relaxed text-slate-100 sm:text-[15px]"
            >
              {block.content}
            </p>
          );
        }

        // Render clean Excel-style table
        return (
          <div
            key={bIdx}
            className="my-3 overflow-x-auto rounded-xl border border-emerald-500/30 bg-[#040b07]"
          >
            <table className="w-full border-collapse text-left font-mono-tech text-[11px] sm:text-xs">
              <tbody>
                {block.rows.map((row, rIdx) => {
                  const isHeaderRow = rIdx === 0;
                  return (
                    <tr
                      key={rIdx}
                      className={
                        isHeaderRow
                          ? "bg-emerald-500/15 font-bold text-[#4dffab]"
                          : "border-t border-slate-800/90 hover:bg-emerald-500/5"
                      }
                    >
                      {row.map((cell, cIdx) => {
                        const isRowNumCol = cIdx === 0 && !isHeaderRow && /^\d+$/.test(cell.text);
                        return (
                          <td
                            key={cIdx}
                            colSpan={cell.colSpan}
                            className={`border-r border-slate-800/80 px-2.5 py-1.5 last:border-r-0 ${
                              isHeaderRow
                                ? "text-center text-[#00ff88]"
                                : isRowNumCol
                                ? "bg-slate-900/90 text-center font-bold text-slate-400"
                                : cell.colSpan > 1
                                ? "text-center font-semibold text-white"
                                : "text-slate-200"
                            }`}
                          >
                            {cell.text || "\u00A0"}
                          </td>
                        );
                      })}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        );
      })}
    </div>
  );
}
