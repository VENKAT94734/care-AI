import { AppSettings, DashboardData } from "./types";
import { createSeedData, loadLocalData, saveLocalData } from "./storage";

const API_BASE = (import.meta.env.VITE_API_BASE || "http://localhost:4000/api").replace(/\/$/, "");

async function tryBackend<T>(path: string, init?: RequestInit, apiKey?: string): Promise<T | null> {
  try {
    const headers: Record<string, string> = {
      "Content-Type": "application/json",
      ...(init?.headers as Record<string, string> | undefined),
    };
    if (apiKey) headers["x-gemini-key"] = apiKey;
    const res = await fetch(`${API_BASE}${path}`, { ...init, headers });
    if (!res.ok) return null;
    return (await res.json()) as T;
  } catch {
    return null;
  }
}

export async function getDashboard(patientId = 1): Promise<{ data: DashboardData; mode: "backend" | "local" }> {
  const remote = await tryBackend<DashboardData>(`/dashboard/${patientId}`);
  if (remote) {
    saveLocalData(remote);
    return { data: remote, mode: "backend" };
  }
  return { data: loadLocalData(), mode: "local" };
}

export async function addMedicine(
  input: { name: string; dosage: string; scheduled_time: string; instructions: string },
  patientId = 1
): Promise<DashboardData> {
  const remote = await tryBackend(`/patients/${patientId}/medicines`, {
    method: "POST",
    body: JSON.stringify(input),
  });
  if (remote) {
    const fresh = await getDashboard(patientId);
    return fresh.data;
  }
  const data = loadLocalData();
  const nextId = Date.now();
  data.medicines.push({ id: nextId, patient_id: patientId, taken: false, ...input });
  data.activity_logs.unshift({
    id: nextId + 1,
    patient_id: patientId,
    event_type: "MEDICINE",
    description: `Added medicine ${input.name} (${input.dosage}).`,
    timestamp: new Date().toISOString(),
  });
  saveLocalData(data);
  return data;
}

export async function toggleMedicine(id: number, patientId = 1): Promise<DashboardData> {
  const remote = await tryBackend(`/medicines/${id}/toggle`, { method: "POST" });
  if (remote) {
    const fresh = await getDashboard(patientId);
    return fresh.data;
  }
  const data = loadLocalData();
  const med = data.medicines.find((m) => m.id === id);
  if (med) {
    med.taken = !med.taken;
    med.taken_at = med.taken ? new Date().toISOString() : null;
    data.activity_logs.unshift({
      id: Date.now(),
      patient_id: patientId,
      event_type: "MEDICINE",
      description: `${med.name} (${med.dosage}) marked as ${med.taken ? "taken" : "pending"}.`,
      timestamp: new Date().toISOString(),
    });
    saveLocalData(data);
  }
  return data;
}

export async function deleteMedicine(id: number, patientId = 1): Promise<DashboardData> {
  const remote = await tryBackend(`/medicines/${id}`, { method: "DELETE" });
  if (remote) {
    const fresh = await getDashboard(patientId);
    return fresh.data;
  }
  const data = loadLocalData();
  const target = data.medicines.find((m) => m.id === id);
  data.medicines = data.medicines.filter((m) => m.id !== id);
  if (target) {
    data.activity_logs.unshift({
      id: Date.now(),
      patient_id: patientId,
      event_type: "MEDICINE",
      description: `Removed medicine ${target.name}.`,
      timestamp: new Date().toISOString(),
    });
  }
  saveLocalData(data);
  return data;
}

export async function addAppointment(
  input: { doctor_name: string; specialty: string; visit_date: string; location: string },
  patientId = 1
): Promise<DashboardData> {
  const remote = await tryBackend(`/patients/${patientId}/appointments`, {
    method: "POST",
    body: JSON.stringify(input),
  });
  if (remote) {
    const fresh = await getDashboard(patientId);
    return fresh.data;
  }
  const data = loadLocalData();
  const nextId = Date.now();
  data.appointments.push({ id: nextId, patient_id: patientId, ...input });
  data.activity_logs.unshift({
    id: nextId + 1,
    patient_id: patientId,
    event_type: "MEDICINE",
    description: `Scheduled visit with ${input.doctor_name}.`,
    timestamp: new Date().toISOString(),
  });
  saveLocalData(data);
  return data;
}

export async function deleteAppointment(id: number, patientId = 1): Promise<DashboardData> {
  const remote = await tryBackend(`/appointments/${id}`, { method: "DELETE" });
  if (remote) {
    const fresh = await getDashboard(patientId);
    return fresh.data;
  }
  const data = loadLocalData();
  const target = data.appointments.find((a) => a.id === id);
  data.appointments = data.appointments.filter((a) => a.id !== id);
  if (target) {
    data.activity_logs.unshift({
      id: Date.now(),
      patient_id: patientId,
      event_type: "MEDICINE",
      description: `Cancelled visit with ${target.doctor_name}.`,
      timestamp: new Date().toISOString(),
    });
  }
  saveLocalData(data);
  return data;
}

export async function askVoiceAI(
  message: string,
  settings: AppSettings,
  patientId = 1
): Promise<{ reply: string; data: DashboardData }> {
  const remote = await tryBackend<{ reply: string }>(
    "/voice/ask",
    { method: "POST", body: JSON.stringify({ patient_id: patientId, message }) },
    settings.geminiApiKey
  );
  const data = loadLocalData();

  if (remote?.reply) {
    data.activity_logs.unshift({
      id: Date.now(),
      patient_id: patientId,
      event_type: "VOICE",
      description: `Asked: "${message}"`,
      timestamp: new Date().toISOString(),
    });
    saveLocalData(data);
    return { reply: remote.reply, data };
  }

  // Optional direct Gemini REST call if user provided key in browser settings
  if (settings.geminiApiKey.trim()) {
    try {
      const pending = data.medicines.filter((m) => !m.taken).map((m) => `${m.name} (${m.dosage}) at ${m.scheduled_time}`);
      const context = `Patient: ${data.patient.name}, Age: ${data.patient.age}. Caregiver: ${data.patient.caregiver_name}. Pending meds: ${pending.join(", ") || "None"}.`;
      const r = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(settings.geminiModel || "gemini-2.5-flash")}:generateContent?key=${encodeURIComponent(settings.geminiApiKey.trim())}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            contents: [{ parts: [{ text: `Warm senior companion. Short TTS-friendly answer. ${context}
Question: ${message}` }] }],
          }),
        }
      );
      if (r.ok) {
        const json = await r.json();
        const text = json?.candidates?.[0]?.content?.parts?.[0]?.text?.trim();
        if (text) {
          data.activity_logs.unshift({
            id: Date.now(),
            patient_id: patientId,
            event_type: "VOICE",
            description: `Asked: "${message}"`,
            timestamp: new Date().toISOString(),
          });
          saveLocalData(data);
          return { reply: text, data };
        }
      }
    } catch {
      // fall through to local context engine
    }
  }

  const q = message.toLowerCase();
  const pendingMeds = data.medicines.filter((m) => !m.taken);
  let reply = `You have ${pendingMeds.length} pending medicine(s) today, and ${data.patient.caregiver_name} is ready to help.`;
  if (q.includes("med") || q.includes("pill") || q.includes("dose")) {
    reply = pendingMeds.length
      ? `Pending today: ${pendingMeds.map((m) => `${m.name} (${m.dosage}) at ${m.scheduled_time}`).join(", ")}.`
      : "All of your scheduled medicines for today are marked as taken.";
  } else if (q.includes("appoint") || q.includes("doctor")) {
    const next = data.appointments[0];
    reply = next
      ? `Next appointment: ${next.doctor_name} (${next.specialty}) on ${next.visit_date} at ${next.location}.`
      : "No upcoming appointments scheduled.";
  }
  data.activity_logs.unshift({
    id: Date.now(),
    patient_id: patientId,
    event_type: "VOICE",
    description: `Asked: "${message}"`,
    timestamp: new Date().toISOString(),
  });
  saveLocalData(data);
  return { reply, data };
}

export async function triggerSOS(patientId = 1): Promise<{ spoken_message: string; data: DashboardData }> {
  const remote = await tryBackend<{ spoken_message: string }>("/sos/trigger", {
    method: "POST",
    body: JSON.stringify({ patient_id: patientId }),
  });
  const data = loadLocalData();
  const now = new Date().toISOString();
  data.active_sos = {
    id: Date.now(),
    patient_id: patientId,
    message: "Emergency SOS triggered by patient.",
    active: true,
    triggered_at: now,
  };
  data.activity_logs.unshift({
    id: Date.now() + 1,
    patient_id: patientId,
    event_type: "SOS",
    description: "EMERGENCY SOS alert triggered by patient!",
    timestamp: now,
  });
  saveLocalData(data);
  return {
    spoken_message:
      remote?.spoken_message ||
      "Please stay calm and take slow breaths. I have logged your emergency alert and notified your caregiver.",
    data,
  };
}

export async function resolveSOS(alertId: number, patientId = 1): Promise<DashboardData> {
  await tryBackend(`/sos/${alertId}/resolve`, { method: "POST" });
  const data = loadLocalData();
  data.active_sos = null;
  data.activity_logs.unshift({
    id: Date.now(),
    patient_id: patientId,
    event_type: "SOS",
    description: "Caregiver marked SOS alert as resolved.",
    timestamp: new Date().toISOString(),
  });
  saveLocalData(data);
  return data;
}

export function resetDemoData(): DashboardData {
  const seed = createSeedData();
  saveLocalData(seed);
  return seed;
}
