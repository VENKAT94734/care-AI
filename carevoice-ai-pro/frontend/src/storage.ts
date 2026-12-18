import { AppSettings, DashboardData } from "./types";

const DATA_KEY = "carevoice_pro_data_v1";
const SETTINGS_KEY = "carevoice_pro_settings_v1";

export const DEFAULT_SETTINGS: AppSettings = {
  geminiApiKey: "",
  geminiModel: "gemini-2.5-flash",
};

export function createSeedData(): DashboardData {
  const now = new Date().toISOString();
  return {
    patient: {
      id: 1,
      name: "Arthur",
      age: 78,
      caregiver_name: "Sarah",
      caregiver_phone: "+91-98765-43210",
    },
    medicines: [
      {
        id: 1,
        patient_id: 1,
        name: "Amlodipine",
        dosage: "5 mg",
        scheduled_time: "08:00 AM",
        instructions: "Take after breakfast with water.",
        taken: true,
        taken_at: now,
      },
      {
        id: 2,
        patient_id: 1,
        name: "Metformin",
        dosage: "500 mg",
        scheduled_time: "01:00 PM",
        instructions: "Take with lunch.",
        taken: false,
      },
      {
        id: 3,
        patient_id: 1,
        name: "Atorvastatin",
        dosage: "10 mg",
        scheduled_time: "08:30 PM",
        instructions: "Take before bedtime.",
        taken: false,
      },
    ],
    appointments: [
      {
        id: 1,
        patient_id: 1,
        doctor_name: "Dr. Meera Nair",
        specialty: "Cardiology",
        visit_date: "2026-12-21 10:30 AM",
        location: "Apollo Heart Clinic, Floor 2",
      },
      {
        id: 2,
        patient_id: 1,
        doctor_name: "Dr. Rajesh Rao",
        specialty: "General Checkup",
        visit_date: "2026-12-28 04:00 PM",
        location: "CareFirst Senior Health Center",
      },
    ],
    activity_logs: [
      {
        id: 1,
        patient_id: 1,
        event_type: "MEDICINE",
        description: "Amlodipine (5 mg) marked as taken.",
        timestamp: now,
      },
    ],
    compliance_score: 33,
    active_sos: null,
  };
}

export function loadLocalData(): DashboardData {
  try {
    const raw = localStorage.getItem(DATA_KEY);
    if (!raw) {
      const seed = createSeedData();
      saveLocalData(seed);
      return seed;
    }
    return JSON.parse(raw) as DashboardData;
  } catch {
    return createSeedData();
  }
}

export function saveLocalData(data: DashboardData): void {
  const total = data.medicines.length;
  const taken = data.medicines.filter((m) => m.taken).length;
  data.compliance_score = total ? Math.round((taken / total) * 100) : 100;
  localStorage.setItem(DATA_KEY, JSON.stringify(data));
}

export function loadSettings(): AppSettings {
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    return raw ? { ...DEFAULT_SETTINGS, ...JSON.parse(raw) } : DEFAULT_SETTINGS;
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export function saveSettings(settings: AppSettings): void {
  localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
}
