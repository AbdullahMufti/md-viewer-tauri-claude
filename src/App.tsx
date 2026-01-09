import { useState, useEffect, useCallback } from "react";
import { invoke } from "@tauri-apps/api/core";
import { open } from "@tauri-apps/plugin-dialog";
import { getCurrentWebview } from "@tauri-apps/api/webview";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { Prism as SyntaxHighlighter } from "react-syntax-highlighter";
import { vscDarkPlus, vs } from "react-syntax-highlighter/dist/esm/styles/prism";
import { ThemeProvider, useTheme } from "./contexts/ThemeContext";
import { useKeyboardShortcuts } from "./hooks/useKeyboardShortcuts";
import { Toolbar } from "./components/Toolbar";
import { Editor } from "./components/Editor";
import { StatusBar } from "./components/StatusBar";
import "./App.css";

type ViewMode = "viewer" | "split";

function AppContent() {
  const [fileContent, setFileContent] = useState<string>("");
  const [editorContent, setEditorContent] = useState<string>("");
  const [fileName, setFileName] = useState<string>("");
  const [currentFilePath, setCurrentFilePath] = useState<string | null>(null);
  const [error, setError] = useState<string>("");
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState<boolean>(false);
  const [viewMode, setViewMode] = useState<ViewMode>("viewer");
  const [zoom, setZoom] = useState<number>(100);
  const { theme } = useTheme();

  const loadMarkdownFile = async (path: string) => {
    try {
      setError("");
      const content = await invoke<string>("read_markdown_file", { path });
      setFileContent(content);
      setEditorContent(content);
      setFileName(path.split("/").pop() || path.split("\\").pop() || path);
      setCurrentFilePath(path);
      setHasUnsavedChanges(false);
    } catch (err) {
      setError(String(err));
      setFileContent("");
      setEditorContent("");
      setFileName("");
      setCurrentFilePath(null);
    }
  };

  const openFile = async () => {
    try {
      const selected = await open({
        multiple: false,
        filters: [
          {
            name: "Markdown",
            extensions: ["md", "markdown"],
          },
        ],
      });

      if (selected && typeof selected === "string") {
        await loadMarkdownFile(selected);
      }
    } catch (err) {
      setError(`Failed to open file: ${err}`);
    }
  };

  const saveFile = useCallback(async () => {
    if (!currentFilePath) {
      setError("No file is currently open");
      return;
    }

    if (!hasUnsavedChanges) {
      return;
    }

    try {
      await invoke("write_markdown_file", {
        path: currentFilePath,
        content: editorContent,
      });
      setFileContent(editorContent);
      setHasUnsavedChanges(false);
      setError("");
    } catch (err) {
      setError(`Failed to save file: ${err}`);
    }
  }, [currentFilePath, editorContent, hasUnsavedChanges]);

  const handleEditorChange = useCallback((content: string) => {
    setEditorContent(content);
    setHasUnsavedChanges(true);
  }, []);

  useKeyboardShortcuts({ onSave: saveFile });

  useEffect(() => {
    const unlistenPromise = getCurrentWebview().onDragDropEvent((event) => {
      if (event.payload.type === "drop") {
        const paths = event.payload.paths;
        const mdFile = paths.find(
          (p) => p.endsWith(".md") || p.endsWith(".markdown")
        );
        if (mdFile) {
          loadMarkdownFile(mdFile);
        }
      }
    });

    return () => {
      unlistenPromise.then((unlisten) => unlisten());
    };
  }, []);

  useEffect(() => {
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      if (hasUnsavedChanges) {
        e.preventDefault();
        e.returnValue = "";
      }
    };

    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => window.removeEventListener("beforeunload", handleBeforeUnload);
  }, [hasUnsavedChanges]);

  const syntaxTheme = theme === "dark" ? vscDarkPlus : vs;
  const displayContent = viewMode === "split" ? editorContent : fileContent;

  return (
    <div className="app-container">
      <Toolbar
        fileName={fileName}
        hasUnsavedChanges={hasUnsavedChanges}
        viewMode={viewMode}
        onOpenFile={openFile}
        onSave={saveFile}
        onViewModeChange={setViewMode}
        canSave={!!currentFilePath && hasUnsavedChanges}
      />

      <div className="content" style={{ zoom: `${zoom}%` }}>
        {error ? (
          <div className="error-message">
            <h2>Error</h2>
            <p>{error}</p>
          </div>
        ) : fileContent || editorContent ? (
          viewMode === "viewer" ? (
            <div className="markdown-viewer">
              <ReactMarkdown
                remarkPlugins={[remarkGfm]}
                components={{
                  code({ node, inline, className, children, ...props }: any) {
                    const match = /language-(\w+)/.exec(className || "");
                    return !inline && match ? (
                      <SyntaxHighlighter
                        style={syntaxTheme}
                        language={match[1]}
                        PreTag="div"
                        {...props}
                      >
                        {String(children).replace(/\n$/, "")}
                      </SyntaxHighlighter>
                    ) : (
                      <code className={className} {...props}>
                        {children}
                      </code>
                    );
                  },
                }}
              >
                {displayContent}
              </ReactMarkdown>
            </div>
          ) : (
            <div className="split-view">
              <div className="editor-pane">
                <Editor value={editorContent} onChange={handleEditorChange} />
              </div>
              <div className="preview-pane">
                <div className="markdown-viewer">
                  <ReactMarkdown
                    remarkPlugins={[remarkGfm]}
                    components={{
                      code({ node, inline, className, children, ...props }: any) {
                        const match = /language-(\w+)/.exec(className || "");
                        return !inline && match ? (
                          <SyntaxHighlighter
                            style={syntaxTheme}
                            language={match[1]}
                            PreTag="div"
                            {...props}
                          >
                            {String(children).replace(/\n$/, "")}
                          </SyntaxHighlighter>
                        ) : (
                          <code className={className} {...props}>
                            {children}
                          </code>
                        );
                      },
                    }}
                  >
                    {displayContent}
                  </ReactMarkdown>
                </div>
              </div>
            </div>
          )
        ) : (
          <div className="empty-state">
            <h2>Welcome to Markdown Viewer</h2>
            <p>Open a markdown file to get started</p>
            <ul>
              <li>Click "Open File" to browse for a file</li>
              <li>Drag and drop a .md file onto this window</li>
              <li>Double-click a .md file to open it</li>
            </ul>
          </div>
        )}
      </div>

      <StatusBar
        fileName={fileName}
        zoom={zoom}
        onZoomChange={setZoom}
      />
    </div>
  );
}

function App() {
  return (
    <ThemeProvider>
      <AppContent />
    </ThemeProvider>
  );
}

export default App;
