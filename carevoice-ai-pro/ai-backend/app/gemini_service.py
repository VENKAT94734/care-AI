import os
from sqlalchemy.orm import Session
from .models import Patient, Medicine, Appointment

MODEL_NAME = os.getenv("GEMINI_MODEL", "gemini-2.5-flash")


def build_patient_context(db: Session, patient_id: int) -> str:
    patient = db.query(Patient).filter(Patient.id == patient_id).first()
    if not patient:
        return "No patient profile found."

    meds = db.query(Medicine).filter(Medicine.patient_id == patient_id).all()
    pending_meds = [
        f"- {m.name} ({m.dosage}) at {m.scheduled_time}. {m.instructions}"
        for m in meds
        if not m.taken
    ]
    taken_meds = [f"- {m.name} ({m.dosage})" for m in meds if m.taken]

    next_appts = (
        db.query(Appointment)
        .filter(Appointment.patient_id == patient_id)
        .order_by(Appointment.visit_date.asc())
        .limit(3)
        .all()
    )
    appt_lines = [
        f"- {a.doctor_name} ({a.specialty}) on {a.visit_date} at {a.location}"
        for a in next_appts
    ]

    return (
        f"Patient: {patient.name}, Age: {patient.age}\n"
        f"Primary Caregiver: {patient.caregiver_name} ({patient.caregiver_phone})\n"
        f"Pending Medicines Today:\n"
        f"{chr(10).join(pending_meds) if pending_meds else '- All medicines taken today!'}\n"
        f"Already Taken Today:\n"
        f"{chr(10).join(taken_meds) if taken_meds else '- None yet'}\n"
        f"Upcoming Appointments:\n"
        f"{chr(10).join(appt_lines) if appt_lines else '- None scheduled'}"
    )


def _fallback_reply(db: Session, patient_id: int, user_query: str) -> str:
    q = user_query.lower()
    meds = db.query(Medicine).filter(Medicine.patient_id == patient_id).all()
    pending = [m for m in meds if not m.taken]
    appts = (
        db.query(Appointment)
        .filter(Appointment.patient_id == patient_id)
        .order_by(Appointment.visit_date.asc())
        .all()
    )
    patient = db.query(Patient).filter(Patient.id == patient_id).first()
    caregiver = patient.caregiver_name if patient else "your caregiver"

    if any(k in q for k in ["med", "pill", "dose", "medicine"]):
        if not pending:
            return "You have taken all of your scheduled medicines for today. Great job!"
        summary = ", ".join(f"{m.name} ({m.dosage}) at {m.scheduled_time}" for m in pending)
        return f"You still have {len(pending)} medicine(s) pending today: {summary}."
    if any(k in q for k in ["appoint", "doctor", "visit", "clinic"]):
        if not appts:
            return "You do not have any upcoming appointments scheduled."
        first = appts[0]
        return f"Your next appointment is with {first.doctor_name} ({first.specialty}) on {first.visit_date} at {first.location}."
    if any(k in q for k in ["pain", "chest", "dizzy", "breath", "help", "emergency"]):
        return f"Please press the red SOS HELP button right away or call {caregiver} and local emergency services."
    return f"I am here with you. You have {len(pending)} medicine(s) remaining today, and your caregiver is {caregiver}."


def generate_carevoice_reply(db: Session, patient_id: int, user_query: str, api_key_override: str | None = None) -> str:
    context = build_patient_context(db, patient_id)
    api_key = (api_key_override or os.getenv("GEMINI_API_KEY", "")).strip()

    if not api_key:
        return _fallback_reply(db, patient_id, user_query)

    try:
        from google import genai
        client = genai.Client(api_key=api_key)
        prompt = (
            "You are CareVoice AI, a warm, calm, empathetic voice companion for a senior citizen. "
            "Keep responses concise and easy to hear via text-to-speech. Do not diagnose; advise "
            "calling caregiver or emergency services for severe symptoms.\n\n"
            f"LIVE PATIENT CONTEXT:\n{context}\n\n"
            f"USER QUESTION: {user_query}"
        )
        response = client.models.generate_content(model=MODEL_NAME, contents=prompt)
        return (response.text or "").strip() or _fallback_reply(db, patient_id, user_query)
    except Exception:
        return _fallback_reply(db, patient_id, user_query)
