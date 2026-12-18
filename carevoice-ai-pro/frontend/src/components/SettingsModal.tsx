import { useState } from "react";
import { AppSettings } from "../types";

interface Props {
  settings: AppSettings;
  onSave: (s: AppSettings) => void;
  onClose: () => void;
}

export function SettingsModal({ settings, onSave, onClose }: Props) {
  const [geminiApiKey, setGeminiApiKey] = useState(settings.geminiApiKey);
  const [geminiModel, setGeminiModel] = useState(settings.geminiModel || "gemini-2.5-flash");

  const save = (e: React.FormEvent) => {
    e.preventDefault();
    onSave({ geminiApiKey: geminiApiKey.trim(), geminiModel: geminiModel.trim() || "gemini-2.5-flash" });
    onClose();
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <h2 style={{ marginTop: 0 }}>Gemini & App Settings</h2>
        <p className="muted">
          Optional: paste a Gemini API key to enable live LLM responses. Stored locally in your browser.
        </p>
        <form onSubmit={save} style={{ display: "grid", gap: 12 }}>
          <label>
            <div className="muted">Gemini API Key</div>
            <input
              type="password"
              value={geminiApiKey}
              onChange={(e) => setGeminiApiKey(e.target.value)}
              placeholder="AIza..."
            />
          </label>
          <label>
            <div className="muted">Model</div>
            <input value={geminiModel} onChange={(e) => setGeminiModel(e.target.value)} />
          </label>
          <div className="toolbar" style={{ justifyContent: "flex-end" }}>
            <button type="button" className="btn" onClick={onClose}>Cancel</button>
            <button type="submit" className="btn primary">Save</button>
          </div>
        </form>
      </div>
    </div>
  );
}
