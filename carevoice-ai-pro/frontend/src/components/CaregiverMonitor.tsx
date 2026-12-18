import { DashboardData } from "../types";

interface Props {
  data: DashboardData;
  onResolveSOS: (id: number) => void;
  onExport: () => void;
  onReset: () => void;
}

export function CaregiverMonitor({ data, onResolveSOS, onExport, onReset }: Props) {
  return (
    <section className="card">
      <div className="header" style={{ padding: 0, border: "none", marginBottom: 12 }}>
        <div>
          <h2 style={{ margin: 0 }}>Caregiver Monitor ({data.patient.caregiver_name})</h2>
          <p className="muted" style={{ margin: "4px 0 0" }}>
            Phone: {data.patient.caregiver_phone} · Medication Compliance: <strong>{data.compliance_score}%</strong>
          </p>
        </div>
        <div className="toolbar">
          <button className="btn" onClick={onExport}>Export JSON</button>
          <button className="btn" onClick={onReset}>Reset Demo Data</button>
        </div>
      </div>

      {data.active_sos && (
        <div className="sos-banner">
          <p style={{ margin: "0 0 10px" }}>
            <strong>Active SOS:</strong> {data.active_sos.message}
          </p>
          <button className="btn success" onClick={() => onResolveSOS(data.active_sos!.id)}>
            Mark SOS Resolved
          </button>
        </div>
      )}

      <h3>Recent Activity Log</h3>
      <ul style={{ lineHeight: 1.75, paddingLeft: 20 }}>
        {data.activity_logs.map((log) => (
          <li key={log.id}>
            <strong>[{log.event_type}]</strong> {log.description}{" "}
            <span className="muted">({new Date(log.timestamp).toLocaleString()})</span>
          </li>
        ))}
      </ul>
    </section>
  );
}
