import { useTheme } from "../contexts/ThemeContext";

type ViewMode = "viewer" | "split";

interface ToolbarProps {
  fileName: string;
  hasUnsavedChanges: boolean;
  viewMode: ViewMode;
  onOpenFile: () => void;
  onSave: () => void;
  onViewModeChange: (mode: ViewMode) => void;
  canSave: boolean;
}

export function Toolbar({
  fileName,
  hasUnsavedChanges,
  viewMode,
  onOpenFile,
  onSave,
  onViewModeChange,
  canSave,
}: ToolbarProps) {
  const { theme, toggleTheme } = useTheme();

  return (
    <div className="toolbar">
      <div className="toolbar-left">
        <div className="file-info">
          {fileName ? (
            <span className="file-name">
              {fileName}
              {hasUnsavedChanges && <span className="unsaved-indicator"> *</span>}
            </span>
          ) : (
            <span className="no-file">No file opened</span>
          )}
        </div>
      </div>

      <div className="toolbar-center">
        <div className="view-mode-toggles">
          <button
            className={`view-mode-button ${viewMode === "viewer" ? "active" : ""}`}
            onClick={() => onViewModeChange("viewer")}
            title="Viewer Only"
          >
            <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
              <path d="M8 3C4.5 3 1.5 5.5 0 8c1.5 2.5 4.5 5 8 5s6.5-2.5 8-5c-1.5-2.5-4.5-5-8-5zm0 8c-1.7 0-3-1.3-3-3s1.3-3 3-3 3 1.3 3 3-1.3 3-3 3zm0-5c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2z"/>
            </svg>
          </button>
          <button
            className={`view-mode-button ${viewMode === "split" ? "active" : ""}`}
            onClick={() => onViewModeChange("split")}
            title="Split View"
          >
            <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
              <path d="M0 2h7v12H0V2zm9 0h7v12H9V2z"/>
            </svg>
          </button>
        </div>
      </div>

      <div className="toolbar-right">
        <button
          className="toolbar-button"
          onClick={onSave}
          disabled={!canSave}
          title="Save (Cmd+S)"
        >
          Save
        </button>
        <button className="toolbar-button" onClick={onOpenFile}>
          Open File
        </button>
        <button
          className="toolbar-button icon-button"
          onClick={toggleTheme}
          title={`Switch to ${theme === "light" ? "dark" : "light"} mode`}
        >
          {theme === "light" ? (
            <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
              <path d="M8 1a7 7 0 1 0 0 14A7 7 0 0 0 8 1zm0 12.5V2.5a5.5 5.5 0 0 1 0 11z"/>
            </svg>
          ) : (
            <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
              <path d="M8 12a4 4 0 1 1 0-8 4 4 0 0 1 0 8zM8 0a.5.5 0 0 1 .5.5v2a.5.5 0 0 1-1 0v-2A.5.5 0 0 1 8 0zm0 13a.5.5 0 0 1 .5.5v2a.5.5 0 0 1-1 0v-2A.5.5 0 0 1 8 13zm8-5a.5.5 0 0 1-.5.5h-2a.5.5 0 0 1 0-1h2a.5.5 0 0 1 .5.5zM3 8a.5.5 0 0 1-.5.5h-2a.5.5 0 0 1 0-1h2A.5.5 0 0 1 3 8zm10.657-5.657a.5.5 0 0 1 0 .707l-1.414 1.415a.5.5 0 1 1-.707-.708l1.414-1.414a.5.5 0 0 1 .707 0zm-9.193 9.193a.5.5 0 0 1 0 .707L3.05 13.657a.5.5 0 0 1-.707-.707l1.414-1.414a.5.5 0 0 1 .707 0zm9.193 2.121a.5.5 0 0 1-.707 0l-1.414-1.414a.5.5 0 0 1 .707-.707l1.414 1.414a.5.5 0 0 1 0 .707zM4.464 4.465a.5.5 0 0 1-.707 0L2.343 3.05a.5.5 0 1 1 .707-.707l1.414 1.414a.5.5 0 0 1 0 .708z"/>
            </svg>
          )}
        </button>
      </div>
    </div>
  );
}
