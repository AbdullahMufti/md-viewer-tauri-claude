import { useTheme } from "../contexts/ThemeContext";
import "./StatusBar.css";

interface StatusBarProps {
  fileName: string;
  zoom: number;
  onZoomChange: (zoom: number) => void;
}

export function StatusBar({ fileName, zoom, onZoomChange }: StatusBarProps) {
  const { theme, toggleTheme } = useTheme();

  const handleZoomIn = () => {
    if (zoom < 200) {
      onZoomChange(Math.min(200, zoom + 10));
    }
  };

  const handleZoomOut = () => {
    if (zoom > 50) {
      onZoomChange(Math.max(50, zoom - 10));
    }
  };

  const handleResetZoom = () => {
    onZoomChange(100);
  };

  return (
    <div className="status-bar">
      <div className="status-bar-left">
        <span className="status-file-name">
          {fileName || "No file open"}
        </span>
      </div>

      <div className="status-bar-right">
        <div className="zoom-controls">
          <button
            className="zoom-button"
            onClick={handleZoomOut}
            disabled={zoom <= 50}
            title="Zoom Out"
          >
            −
          </button>
          <button
            className="zoom-display"
            onClick={handleResetZoom}
            title="Reset Zoom"
          >
            {zoom}%
          </button>
          <button
            className="zoom-button"
            onClick={handleZoomIn}
            disabled={zoom >= 200}
            title="Zoom In"
          >
            +
          </button>
        </div>

        <div className="status-separator"></div>

        <button
          className="theme-toggle"
          onClick={toggleTheme}
          title={`Switch to ${theme === "light" ? "dark" : "light"} mode`}
        >
          {theme === "light" ? (
            <svg
              width="16"
              height="16"
              viewBox="0 0 16 16"
              fill="currentColor"
            >
              <path d="M8 0a1 1 0 011 1v1a1 1 0 11-2 0V1a1 1 0 011-1zM3.05 2.05a1 1 0 011.414 0l.707.707a1 1 0 01-1.414 1.414l-.707-.707a1 1 0 010-1.414zM0 8a1 1 0 011-1h1a1 1 0 110 2H1a1 1 0 01-1-1zm2.05 4.95a1 1 0 011.414 0l.707.707a1 1 0 01-1.414 1.414l-.707-.707a1 1 0 010-1.414zM8 14a1 1 0 011 1v1a1 1 0 11-2 0v-1a1 1 0 011-1zm4.95-1.05a1 1 0 011.414 0l.707.707a1 1 0 01-1.414 1.414l-.707-.707a1 1 0 010-1.414zM14 8a1 1 0 011-1h1a1 1 0 110 2h-1a1 1 0 01-1-1zm-1.05-4.95a1 1 0 011.414 0l.707.707a1 1 0 01-1.414 1.414l-.707-.707a1 1 0 010-1.414z" />
              <circle cx="8" cy="8" r="3" />
            </svg>
          ) : (
            <svg
              width="16"
              height="16"
              viewBox="0 0 16 16"
              fill="currentColor"
            >
              <path d="M14.53 10.53a7 7 0 01-9.06-9.06A7 7 0 108.47 14.47a7.01 7.01 0 006.06-3.94z" />
            </svg>
          )}
        </button>
      </div>
    </div>
  );
}
