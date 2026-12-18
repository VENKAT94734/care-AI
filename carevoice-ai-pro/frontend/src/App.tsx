import { useEffect, useState } from "react";
import {
  addAppointment,
  addMedicine,
  askVoiceAI,
  deleteAppointment,
  deleteMedicine,
  getDashboard,
  resetDemoData,
  resolveSOS,
  toggleMedicine,
  triggerSOS,
} from "./api";
import { loadSettings, saveSettings } from "./storage";
import { AppSettings, DashboardData } from "./types";
import { useVoice } from "./hooks/useVoice";
import { SOSButton } from "./components/SOSButton";
import { MedicineJournal } from "./components/MedicineJournal";
import { AppointmentsTimeline } from "./components/AppointmentsTimeline";
import { VoiceAssistant } from "./components/VoiceAssistant";
import { CaregiverMonitor } from "./components/CaregiverMonitor";
import { SettingsModal } from "./components/SettingsModal";

export default function App() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [mode, setMode] = useState<"backend" | "local">("local");
  const [view, setView] = useState<"dashboard" | "voice" | "caregiver">("dashboard");
  const [zoom, setZoom] = useState(1);
  const [reply, setReply] = useState("");
  const [settings, setSettings] = useState<AppSettings>(() => loadSettings());
  const [showSettings, setShowSettings] = useState(false);
  const { listening, speak, listen } = useVoice();

  useEffect(() => {
    getDashboard(1).then(({ data: d, mode: m }) => {
      setData(d);
      setMode(m);
    });
  }, []);

  const handleSaveSettings = (next: AppSettings) => {
    setSettings(next);
    saveSettings(next);
  };

  const handleExport = () => {
    if (!data) return;
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "carevoice-backup.json";
    a.click();
    URL.revokeObjectURL(url);
  };

  if (!data) return <div className="container">Loading CareVoice AI...</div>;

  return (
    <div className="container" style={{ fontSize: `${zoom}rem` }}>
      <header className="header">
        <div>
          <span className="badge">
            {mode === "backend" ? "Connected: FastAPI + Gateway" : "Local Mode (auto-saved)"}
          </span>
          <h1 style={{ margin: "8px 0 4px" }}>CareVoice AI</h1>
          <p className="muted" style={{ margin: 0 }}>
            <strong>{data.patient.name}</strong> ({data.patient.age}) · Caregiver:{" "}
            {data.patient.caregiver_name} · Compliance: <strong>{data.compliance_score}%</strong>
          </p>
        </div>

        <div className="toolbar">
          <button className="btn" onClick={() => setZoom((z) => Math.max(0.9, Number((z - 0.1).toFixed(1))))}>A-</button>
          <button className="btn" onClick={() => setZoom((z) => Math.min(1.4, Number((z + 0.1).toFixed(1))))}>A+</button>
          <button className="btn" onClick={() => setShowSettings(true)}>Settings</button>
          <SOSButton
            onTrigger={async () => {
              const res = await triggerSOS(1);
              setData(res.data);
              speak(res.spoken_message);
            }}
          />
        </div>
      </header>

      <nav className="nav">
        <button className={`btn ${view === "dashboard" ? "active" : ""}`} onClick={() => setView("dashboard")}>
          Senior Dashboard
        </button>
        <button className={`btn ${view === "voice" ? "active" : ""}`} onClick={() => setView("voice")}>
          Voice Assistant
        </button>
        <button className={`btn ${view === "caregiver" ? "active" : ""}`} onClick={() => setView("caregiver")}>
          Caregiver Monitor
        </button>
      </nav>

      {data.active_sos && (
        <div className="sos-banner">
          <strong>ACTIVE SOS ALERT:</strong> {data.active_sos.message}
        </div>
      )}

      {view === "dashboard" && (
        <>
          <MedicineJournal
            medicines={data.medicines}
            onToggle={async (id) => setData(await toggleMedicine(id, 1))}
            onAdd={async (med) => setData(await addMedicine(med, 1))}
            onDelete={async (id) => setData(await deleteMedicine(id, 1))}
            onSpeak={speak}
          />
          <AppointmentsTimeline
            appointments={data.appointments}
            onAdd={async (appt) => setData(await addAppointment(appt, 1))}
            onDelete={async (id) => setData(await deleteAppointment(id, 1))}
          />
        </>
      )}

      {view === "voice" && (
        <VoiceAssistant
          listening={listening}
          reply={reply}
          onListen={listen}
          onAsk={async (q) => {
            const res = await askVoiceAI(q, settings, 1);
            setReply(res.reply);
            setData(res.data);
            speak(res.reply);
          }}
        />
      )}

      {view === "caregiver" && (
        <CaregiverMonitor
          data={data}
          onResolveSOS={async (id) => setData(await resolveSOS(id, 1))}
          onExport={handleExport}
          onReset={() => setData(resetDemoData())}
        />
      )}

      {showSettings && (
        <SettingsModal settings={settings} onSave={handleSaveSettings} onClose={() => setShowSettings(false)} />
      )}
    </div>
  );
}
