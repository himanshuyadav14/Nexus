/**
 * Lightweight TipTap JSON → Markdown serializer for export.
 */
type JSONNode = {
  type?: string;
  text?: string;
  marks?: { type: string; attrs?: Record<string, unknown> }[];
  attrs?: Record<string, unknown>;
  content?: JSONNode[];
};

function applyMarks(text: string, marks?: JSONNode["marks"]): string {
  if (!marks?.length) return text;
  let out = text;
  for (const mark of marks) {
    switch (mark.type) {
      case "bold":
        out = `**${out}**`;
        break;
      case "italic":
        out = `*${out}*`;
        break;
      case "strike":
        out = `~~${out}~~`;
        break;
      case "code":
        out = `\`${out}\``;
        break;
      case "underline":
        out = `<u>${out}</u>`;
        break;
      case "link": {
        const href = String(mark.attrs?.href || "");
        out = `[${out}](${href})`;
        break;
      }
      default:
        break;
    }
  }
  return out;
}

function serializeInline(nodes?: JSONNode[]): string {
  if (!nodes?.length) return "";
  return nodes
    .map((node) => {
      if (node.type === "text") {
        return applyMarks(node.text || "", node.marks);
      }
      if (node.type === "hardBreak") return "  \n";
      return serializeInline(node.content);
    })
    .join("");
}

function serializeBlock(node: JSONNode, listIndent = 0): string {
  const indent = "  ".repeat(listIndent);

  switch (node.type) {
    case "doc":
      return (node.content || [])
        .map((child) => serializeBlock(child))
        .join("\n\n")
        .trim();
    case "paragraph":
      return serializeInline(node.content);
    case "heading": {
      const level = Number(node.attrs?.level || 1);
      return `${"#".repeat(Math.min(Math.max(level, 1), 6))} ${serializeInline(node.content)}`;
    }
    case "blockquote":
      return (node.content || [])
        .map((child) => serializeBlock(child))
        .join("\n")
        .split("\n")
        .map((line) => `> ${line}`)
        .join("\n");
    case "codeBlock":
      return `\`\`\`\n${serializeInline(node.content)}\n\`\`\``;
    case "bulletList":
      return (node.content || [])
        .map((item) => {
          const text = (item.content || [])
            .map((child) => serializeBlock(child, listIndent + 1))
            .join("\n");
          return `${indent}- ${text.replace(/^\s+/, "")}`;
        })
        .join("\n");
    case "orderedList":
      return (node.content || [])
        .map((item, i) => {
          const text = (item.content || [])
            .map((child) => serializeBlock(child, listIndent + 1))
            .join("\n");
          return `${indent}${i + 1}. ${text.replace(/^\s+/, "")}`;
        })
        .join("\n");
    case "listItem":
      return (node.content || [])
        .map((child) => serializeBlock(child, listIndent))
        .join("\n");
    default:
      return serializeInline(node.content) || "";
  }
}

export function tipTapJsonToMarkdown(
  content: Record<string, unknown> | null | undefined
): string {
  if (!content || typeof content !== "object") return "";
  return serializeBlock(content as JSONNode);
}

export function downloadMarkdown(filename: string, markdown: string) {
  const blob = new Blob([markdown], { type: "text/markdown;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename.endsWith(".md") ? filename : `${filename}.md`;
  a.click();
  URL.revokeObjectURL(url);
}

export const EMPTY_TIPTAP_DOC: Record<string, unknown> = {
  type: "doc",
  content: [{ type: "paragraph" }],
};
