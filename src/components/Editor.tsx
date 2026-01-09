import { useEffect } from "react";
import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Link from "@tiptap/extension-link";
import { Table } from "@tiptap/extension-table";
import TableRow from "@tiptap/extension-table-row";
import TableCell from "@tiptap/extension-table-cell";
import TableHeader from "@tiptap/extension-table-header";
import TaskList from "@tiptap/extension-task-list";
import TaskItem from "@tiptap/extension-task-item";
import Placeholder from "@tiptap/extension-placeholder";
import "./Editor.css";

interface EditorProps {
  value: string;
  onChange: (content: string) => void;
}

function MenuBar({ editor }: { editor: any }) {
  if (!editor) {
    return null;
  }

  return (
    <div className="menu-bar">
      <div className="menu-group">
        <button
          onClick={() => editor.chain().focus().toggleBold().run()}
          className={editor.isActive("bold") ? "is-active" : ""}
          title="Bold (Cmd+B)"
        >
          <strong>B</strong>
        </button>
        <button
          onClick={() => editor.chain().focus().toggleItalic().run()}
          className={editor.isActive("italic") ? "is-active" : ""}
          title="Italic (Cmd+I)"
        >
          <em>I</em>
        </button>
        <button
          onClick={() => editor.chain().focus().toggleStrike().run()}
          className={editor.isActive("strike") ? "is-active" : ""}
          title="Strikethrough"
        >
          <s>S</s>
        </button>
        <button
          onClick={() => editor.chain().focus().toggleCode().run()}
          className={editor.isActive("code") ? "is-active" : ""}
          title="Inline Code"
        >
          {"</>"}
        </button>
      </div>

      <div className="menu-separator"></div>

      <div className="menu-group">
        <button
          onClick={() => editor.chain().focus().toggleHeading({ level: 1 }).run()}
          className={editor.isActive("heading", { level: 1 }) ? "is-active" : ""}
          title="Heading 1"
        >
          H1
        </button>
        <button
          onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}
          className={editor.isActive("heading", { level: 2 }) ? "is-active" : ""}
          title="Heading 2"
        >
          H2
        </button>
        <button
          onClick={() => editor.chain().focus().toggleHeading({ level: 3 }).run()}
          className={editor.isActive("heading", { level: 3 }) ? "is-active" : ""}
          title="Heading 3"
        >
          H3
        </button>
      </div>

      <div className="menu-separator"></div>

      <div className="menu-group">
        <button
          onClick={() => editor.chain().focus().toggleBulletList().run()}
          className={editor.isActive("bulletList") ? "is-active" : ""}
          title="Bullet List"
        >
          •  List
        </button>
        <button
          onClick={() => editor.chain().focus().toggleOrderedList().run()}
          className={editor.isActive("orderedList") ? "is-active" : ""}
          title="Numbered List"
        >
          1. List
        </button>
        <button
          onClick={() => editor.chain().focus().toggleTaskList().run()}
          className={editor.isActive("taskList") ? "is-active" : ""}
          title="Task List"
        >
          ☑ Tasks
        </button>
      </div>

      <div className="menu-separator"></div>

      <div className="menu-group">
        <button
          onClick={() => editor.chain().focus().toggleBlockquote().run()}
          className={editor.isActive("blockquote") ? "is-active" : ""}
          title="Quote"
        >
          " Quote
        </button>
        <button
          onClick={() => editor.chain().focus().toggleCodeBlock().run()}
          className={editor.isActive("codeBlock") ? "is-active" : ""}
          title="Code Block"
        >
          {"{ } Code"}
        </button>
        <button
          onClick={() => editor.chain().focus().setHorizontalRule().run()}
          title="Horizontal Rule"
        >
          ―
        </button>
      </div>

      <div className="menu-separator"></div>

      <div className="menu-group">
        <button
          onClick={() =>
            editor
              .chain()
              .focus()
              .insertTable({ rows: 3, cols: 3, withHeaderRow: true })
              .run()
          }
          title="Insert Table"
        >
          ⊞ Table
        </button>
      </div>

      <div className="menu-separator"></div>

      <div className="menu-group">
        <button
          onClick={() => editor.chain().focus().undo().run()}
          disabled={!editor.can().undo()}
          title="Undo (Cmd+Z)"
        >
          ↶
        </button>
        <button
          onClick={() => editor.chain().focus().redo().run()}
          disabled={!editor.can().redo()}
          title="Redo (Cmd+Shift+Z)"
        >
          ↷
        </button>
      </div>
    </div>
  );
}

export function Editor({ value, onChange }: EditorProps) {
  const editor = useEditor({
    extensions: [
      StarterKit.configure({
        heading: {
          levels: [1, 2, 3, 4, 5, 6],
        },
      }),
      Link.configure({
        openOnClick: false,
        HTMLAttributes: {
          class: "editor-link",
        },
      }),
      Table.configure({
        resizable: true,
      }),
      TableRow,
      TableHeader,
      TableCell,
      TaskList,
      TaskItem.configure({
        nested: true,
      }),
      Placeholder.configure({
        placeholder: "Start writing your markdown content...",
      }),
    ],
    content: "",
    onUpdate: ({ editor }) => {
      const markdown = getMarkdownFromEditor(editor);
      onChange(markdown);
    },
  });

  useEffect(() => {
    if (editor && value !== getMarkdownFromEditor(editor)) {
      const html = markdownToHtml(value);
      editor.commands.setContent(html, { emitUpdate: false });
    }
  }, [value, editor]);

  return (
    <div className="tiptap-editor-wrapper">
      <MenuBar editor={editor} />
      <EditorContent editor={editor} className="tiptap-editor-content" />
    </div>
  );
}

function markdownToHtml(markdown: string): string {
  if (!markdown.trim()) return "";

  const lines = markdown.split("\n");
  let html = "";
  let inCodeBlock = false;
  let codeBlockContent = "";
  let inList = false;
  let listType = "";

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];

    if (line.startsWith("```")) {
      if (inCodeBlock) {
        html += `<pre><code>${escapeHtml(codeBlockContent)}</code></pre>`;
        codeBlockContent = "";
        inCodeBlock = false;
      } else {
        inCodeBlock = true;
      }
      continue;
    }

    if (inCodeBlock) {
      codeBlockContent += line + "\n";
      continue;
    }

    if (line.match(/^#{1,6}\s/)) {
      const level = line.match(/^#+/)?.[0].length || 1;
      const text = line.replace(/^#+\s/, "");
      html += `<h${level}>${processInlineMarkdown(text)}</h${level}>`;
    } else if (line.match(/^[-*]\s\[[ x]\]/)) {
      const checked = line.includes("[x]");
      const text = line.replace(/^[-*]\s\[[ x]\]\s*/, "");
      if (!inList || listType !== "task") {
        if (inList) html += listType === "ul" ? "</ul>" : listType === "ol" ? "</ol>" : "</ul>";
        html += '<ul data-type="taskList">';
        inList = true;
        listType = "task";
      }
      html += `<li data-type="taskItem" data-checked="${checked}"><label><input type="checkbox" ${
        checked ? "checked" : ""
      }><span>${processInlineMarkdown(text)}</span></label></li>`;
    } else if (line.match(/^[-*+]\s/)) {
      const text = line.replace(/^[-*+]\s/, "");
      if (!inList || listType !== "ul") {
        if (inList) html += listType === "ul" ? "</ul>" : listType === "ol" ? "</ol>" : "</ul>";
        html += "<ul>";
        inList = true;
        listType = "ul";
      }
      html += `<li>${processInlineMarkdown(text)}</li>`;
    } else if (line.match(/^\d+\.\s/)) {
      const text = line.replace(/^\d+\.\s/, "");
      if (!inList || listType !== "ol") {
        if (inList) html += listType === "ul" ? "</ul>" : listType === "ol" ? "</ol>" : "</ul>";
        html += "<ol>";
        inList = true;
        listType = "ol";
      }
      html += `<li>${processInlineMarkdown(text)}</li>`;
    } else if (line.match(/^>\s/)) {
      const text = line.replace(/^>\s/, "");
      html += `<blockquote><p>${processInlineMarkdown(text)}</p></blockquote>`;
    } else if (line.match(/^---$/)) {
      html += "<hr>";
    } else if (line.trim() === "") {
      if (inList) {
        html += listType === "ul" ? "</ul>" : listType === "ol" ? "</ol>" : "</ul>";
        inList = false;
        listType = "";
      }
      html += "<p><br></p>";
    } else {
      if (inList) {
        html += listType === "ul" ? "</ul>" : listType === "ol" ? "</ol>" : "</ul>";
        inList = false;
        listType = "";
      }
      html += `<p>${processInlineMarkdown(line)}</p>`;
    }
  }

  if (inList) {
    html += listType === "ul" ? "</ul>" : listType === "ol" ? "</ol>" : "</ul>";
  }

  return html;
}

function processInlineMarkdown(text: string): string {
  return text
    .replace(/\*\*\*(.+?)\*\*\*/g, "<strong><em>$1</em></strong>")
    .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
    .replace(/\*(.+?)\*/g, "<em>$1</em>")
    .replace(/__(.+?)__/g, "<strong>$1</strong>")
    .replace(/_(.+?)_/g, "<em>$1</em>")
    .replace(/~~(.+?)~~/g, "<s>$1</s>")
    .replace(/`(.+?)`/g, "<code>$1</code>")
    .replace(/\[(.+?)\]\((.+?)\)/g, '<a href="$2">$1</a>');
}

function escapeHtml(text: string): string {
  const div = document.createElement("div");
  div.textContent = text;
  return div.innerHTML;
}

function getMarkdownFromEditor(editor: any): string {
  const json = editor.getJSON();
  return jsonToMarkdown(json);
}

function jsonToMarkdown(json: any): string {
  if (!json || !json.content) return "";

  let markdown = "";

  for (const node of json.content) {
    markdown += nodeToMarkdown(node);
  }

  return markdown.trim();
}

function nodeToMarkdown(node: any): string {
  if (!node) return "";

  switch (node.type) {
    case "paragraph":
      const content = node.content ? node.content.map((n: any) => inlineToMarkdown(n)).join("") : "";
      return content + "\n\n";

    case "heading":
      const headingContent = node.content ? node.content.map((n: any) => inlineToMarkdown(n)).join("") : "";
      return "#".repeat(node.attrs.level) + " " + headingContent + "\n\n";

    case "bulletList":
      return (
        node.content
          .map((item: any) => {
            const text = item.content?.[0]?.content?.map((n: any) => inlineToMarkdown(n)).join("") || "";
            return "- " + text;
          })
          .join("\n") + "\n\n"
      );

    case "orderedList":
      return (
        node.content
          .map((item: any, index: number) => {
            const text = item.content?.[0]?.content?.map((n: any) => inlineToMarkdown(n)).join("") || "";
            return `${index + 1}. ${text}`;
          })
          .join("\n") + "\n\n"
      );

    case "taskList":
      return (
        node.content
          .map((item: any) => {
            const checked = item.attrs?.checked ? "x" : " ";
            const text = item.content?.[0]?.content?.map((n: any) => inlineToMarkdown(n)).join("") || "";
            return `- [${checked}] ${text}`;
          })
          .join("\n") + "\n\n"
      );

    case "blockquote":
      const quoteContent = node.content
        ? node.content.map((n: any) => nodeToMarkdown(n)).join("").trim()
        : "";
      return (
        quoteContent
          .split("\n")
          .map((line: string) => "> " + line)
          .join("\n") + "\n\n"
      );

    case "codeBlock":
      const code = node.content ? node.content.map((n: any) => n.text || "").join("") : "";
      return "```\n" + code + "\n```\n\n";

    case "horizontalRule":
      return "---\n\n";

    case "table":
      let tableMarkdown = "";
      const rows = node.content || [];
      rows.forEach((row: any, rowIndex: number) => {
        const cells = row.content || [];
        const cellTexts = cells.map((cell: any) => {
          return cell.content ? cell.content.map((n: any) => nodeToMarkdown(n)).join("").trim() : "";
        });
        tableMarkdown += "| " + cellTexts.join(" | ") + " |\n";

        if (rowIndex === 0) {
          tableMarkdown += "| " + cells.map(() => "---").join(" | ") + " |\n";
        }
      });
      return tableMarkdown + "\n";

    case "hardBreak":
      return "\n";

    default:
      return "";
  }
}

function inlineToMarkdown(node: any): string {
  if (!node) return "";

  if (node.type === "text") {
    let text = node.text || "";

    if (node.marks) {
      for (const mark of node.marks) {
        switch (mark.type) {
          case "bold":
            text = `**${text}**`;
            break;
          case "italic":
            text = `*${text}*`;
            break;
          case "strike":
            text = `~~${text}~~`;
            break;
          case "code":
            text = `\`${text}\``;
            break;
          case "link":
            text = `[${text}](${mark.attrs.href})`;
            break;
        }
      }
    }

    return text;
  }

  return "";
}
