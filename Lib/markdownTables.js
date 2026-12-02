function splitTableRow(line) {
  let trimmed = line.trim();
  if (trimmed.startsWith("|")) trimmed = trimmed.slice(1);
  if (trimmed.endsWith("|")) trimmed = trimmed.slice(0, -1);
  return trimmed.split("|").map((cell) => cell.trim());
}

function isSeparatorRow(line) {
  const cells = splitTableRow(line);
  return (
    cells.length > 0 &&
    cells.every((cell) => /^:?-{3,}:?$/.test(cell))
  );
}

function formatInlineHtml(text) {
  return String(text || "")
    .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
    .replace(/\*(.+?)\*/g, "<em>$1</em>")
    .replace(/`([^`]+)`/g, "<code>$1</code>");
}

/**
 * Converts GFM pipe-separated tables outside fenced code blocks into semantic HTML <table> blocks
 * so `next-mdx-remote` renders them cleanly without `remark-gfm`.
 */
export function convertPipeTablesToHtml(markdown) {
  if (!markdown || typeof markdown !== "string" || !markdown.includes("|")) {
    return markdown;
  }

  const lines = markdown.split(/\r?\n/);
  const out = [];
  let inFence = false;
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];
    if (/^\s*```/.test(line)) {
      inFence = !inFence;
      out.push(line);
      i += 1;
      continue;
    }

    if (
      !inFence &&
      line.includes("|") &&
      i + 1 < lines.length &&
      lines[i + 1].includes("|") &&
      isSeparatorRow(lines[i + 1])
    ) {
      const headers = splitTableRow(line);
      const alignments = splitTableRow(lines[i + 1]).map((cell) => {
        if (cell.startsWith(":") && cell.endsWith(":")) return "center";
        if (cell.endsWith(":")) return "right";
        return "";
      });
      i += 2;

      const bodyRows = [];
      while (i < lines.length && lines[i].trim() !== "" && lines[i].includes("|")) {
        bodyRows.push(splitTableRow(lines[i]));
        i += 1;
      }

      const thead = `  <thead>\n    <tr>\n${headers
        .map((h, idx) => {
          const align = alignments[idx] ? ` align="${alignments[idx]}"` : "";
          return `      <th${align}>${formatInlineHtml(h)}</th>`;
        })
        .join("\n")}\n    </tr>\n  </thead>`;

      const tbody = `  <tbody>\n${bodyRows
        .map(
          (row) =>
            `    <tr>\n${headers
              .map((_, idx) => {
                const align = alignments[idx] ? ` align="${alignments[idx]}"` : "";
                return `      <td${align}>${formatInlineHtml(row[idx] || "")}</td>`;
              })
              .join("\n")}\n    </tr>`
        )
        .join("\n")}\n  </tbody>`;

      out.push(`<table>\n${thead}\n${tbody}\n</table>`);
      continue;
    }

    out.push(line);
    i += 1;
  }

  return out.join("\n");
}
