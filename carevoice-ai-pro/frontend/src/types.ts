export interface Patient {
  id: number;
  name: string;
  age: number;
  caregiver_name: string;
  caregiver_phone: string;
}

export interface Medicine {
  id: number;
  patient_id: number;
  name: string;
  dosage: string;
  scheduled_time: string;
  instructions: string;
  taken: boolean;
  taken_at?: string | null;
}

export interface Appointment {
  id: number;
  patient_id: number;
  doctor_name: string;
  specialty: string;
  visit_date: string;
  location: string;
}

export interface ActivityLog {
  id: number;
  patient_id: number;
  event_type: "MEDICINE" | "VOICE" | "SOS";
  description: string;
  timestamp: string;
}

export interface SOSAlert {
  id: number;
  patient_id: number;
  message: string;
  active: boolean;
  triggered_at: string;
}

export interface DashboardData {
  patient: Patient;
  medicines: Medicine[];
  appointments: Appointment[];
  activity_logs: ActivityLog[];
  compliance_score: number;
  active_sos: SOSAlert | null;
}

export interface AppSettings {
  geminiApiKey: string;
  geminiModel: string;
}
