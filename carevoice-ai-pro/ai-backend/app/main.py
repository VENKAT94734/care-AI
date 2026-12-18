import os
from datetime import datetime
from typing import Optional
from fastapi import FastAPI, Depends, HTTPException, Header
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from sqlalchemy.orm import Session

from .database import Base, engine, get_db
from .models import Patient, Medicine, Appointment, ActivityLog, SOSAlert
from .schemas import MedicineCreate, AppointmentCreate
from .gemini_service import generate_carevoice_reply

Base.metadata.create_all(bind=engine)

app = FastAPI(title="CareVoice AI - FastAPI Core", version="2.0.0")

raw_origins = os.getenv("CORS_ORIGINS", "*")
origins = ["*"] if raw_origins.strip() == "*" else [o.strip() for o in raw_origins.split(",") if o.strip()]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


class VoiceRequest(BaseModel):
    patient_id: int = 1
    message: str


class SOSRequest(BaseModel):
    patient_id: int = 1
    message: str = "Emergency SOS button pressed by patient."


@app.get("/health")
def health_check():
    return {"status": "ok", "service": "carevoice-fastapi", "version": "2.0.0"}


@app.get("/patients/{patient_id}/dashboard")
def get_dashboard(patient_id: int, db: Session = Depends(get_db)):
    patient = db.query(Patient).filter(Patient.id == patient_id).first()
    if not patient:
        raise HTTPException(status_code=404, detail="Patient not found")

    meds = db.query(Medicine).filter(Medicine.patient_id == patient_id).all()
    appts = (
        db.query(Appointment)
        .filter(Appointment.patient_id == patient_id)
        .order_by(Appointment.visit_date.asc())
        .all()
    )
    logs = (
        db.query(ActivityLog)
        .filter(ActivityLog.patient_id == patient_id)
        .order_by(ActivityLog.timestamp.desc())
        .limit(40)
        .all()
    )
    active_sos = (
        db.query(SOSAlert)
        .filter(SOSAlert.patient_id == patient_id, SOSAlert.active == True)
        .order_by(SOSAlert.triggered_at.desc())
        .first()
    )

    total = len(meds)
    taken_count = sum(1 for m in meds if m.taken)
    compliance_score = round((taken_count / total) * 100) if total else 100

    return {
        "patient": patient,
        "medicines": meds,
        "appointments": appts,
        "activity_logs": logs,
        "compliance_score": compliance_score,
        "active_sos": active_sos,
    }


@app.post("/patients/{patient_id}/medicines")
def add_medicine(patient_id: int, payload: MedicineCreate, db: Session = Depends(get_db)):
    patient = db.query(Patient).filter(Patient.id == patient_id).first()
    if not patient:
        raise HTTPException(status_code=404, detail="Patient not found")
    med = Medicine(
        patient_id=patient_id,
        name=payload.name.strip(),
        dosage=payload.dosage.strip(),
        scheduled_time=payload.scheduled_time.strip(),
        instructions=payload.instructions.strip(),
        taken=False,
    )
    db.add(med)
    db.add(ActivityLog(patient_id=patient_id, event_type="MEDICINE", description=f"Added medicine {med.name} ({med.dosage})."))
    db.commit()
    db.refresh(med)
    return {"medicine": med}


@app.delete("/medicines/{medicine_id}")
def delete_medicine(medicine_id: int, db: Session = Depends(get_db)):
    med = db.query(Medicine).filter(Medicine.id == medicine_id).first()
    if not med:
        raise HTTPException(status_code=404, detail="Medicine not found")
    pid, name = med.patient_id, med.name
    db.delete(med)
    db.add(ActivityLog(patient_id=pid, event_type="MEDICINE", description=f"Removed medicine {name}."))
    db.commit()
    return {"deleted": True}


@app.post("/medicines/{medicine_id}/toggle")
def toggle_medicine(medicine_id: int, db: Session = Depends(get_db)):
    med = db.query(Medicine).filter(Medicine.id == medicine_id).first()
    if not med:
        raise HTTPException(status_code=404, detail="Medicine not found")

    med.taken = not med.taken
    med.taken_at = datetime.utcnow() if med.taken else None
    status_text = "taken" if med.taken else "pending"

    db.add(
        ActivityLog(
            patient_id=med.patient_id,
            event_type="MEDICINE",
            description=f"{med.name} ({med.dosage}) marked as {status_text}.",
        )
    )
    db.commit()
    db.refresh(med)
    return {"medicine": med}


@app.post("/patients/{patient_id}/appointments")
def add_appointment(patient_id: int, payload: AppointmentCreate, db: Session = Depends(get_db)):
    patient = db.query(Patient).filter(Patient.id == patient_id).first()
    if not patient:
        raise HTTPException(status_code=404, detail="Patient not found")
    appt = Appointment(
        patient_id=patient_id,
        doctor_name=payload.doctor_name.strip(),
        specialty=payload.specialty.strip(),
        visit_date=payload.visit_date.strip(),
        location=payload.location.strip(),
    )
    db.add(appt)
    db.add(ActivityLog(patient_id=patient_id, event_type="MEDICINE", description=f"Scheduled visit with {appt.doctor_name}."))
    db.commit()
    db.refresh(appt)
    return {"appointment": appt}


@app.delete("/appointments/{appointment_id}")
def delete_appointment(appointment_id: int, db: Session = Depends(get_db)):
    appt = db.query(Appointment).filter(Appointment.id == appointment_id).first()
    if not appt:
        raise HTTPException(status_code=404, detail="Appointment not found")
    pid, doc = appt.patient_id, appt.doctor_name
    db.delete(appt)
    db.add(ActivityLog(patient_id=pid, event_type="MEDICINE", description=f"Cancelled visit with {doc}."))
    db.commit()
    return {"deleted": True}


@app.post("/voice/ask")
def ask_voice_assistant(
    payload: VoiceRequest,
    x_gemini_key: Optional[str] = Header(default=None),
    db: Session = Depends(get_db),
):
    reply = generate_carevoice_reply(db, payload.patient_id, payload.message, api_key_override=x_gemini_key)
    db.add(
        ActivityLog(
            patient_id=payload.patient_id,
            event_type="VOICE",
            description=f'Asked: "{payload.message}"',
        )
    )
    db.commit()
    return {"reply": reply}


@app.post("/sos/trigger")
def trigger_sos(payload: SOSRequest, db: Session = Depends(get_db)):
    alert = SOSAlert(patient_id=payload.patient_id, message=payload.message, active=True)
    db.add(alert)
    db.add(
        ActivityLog(
            patient_id=payload.patient_id,
            event_type="SOS",
            description="EMERGENCY SOS alert triggered by patient!",
        )
    )
    db.commit()
    db.refresh(alert)
    return {
        "alert": alert,
        "spoken_message": (
            "Please stay calm and take slow breaths. I have logged your emergency alert "
            "and notified your caregiver. Help is on the way."
        ),
    }


@app.post("/sos/{alert_id}/resolve")
def resolve_sos(alert_id: int, db: Session = Depends(get_db)):
    alert = db.query(SOSAlert).filter(SOSAlert.id == alert_id).first()
    if not alert:
        raise HTTPException(status_code=404, detail="SOS alert not found")
    alert.active = False
    db.add(
        ActivityLog(
            patient_id=alert.patient_id,
            event_type="SOS",
            description="Caregiver marked SOS alert as resolved.",
        )
    )
    db.commit()
    return {"resolved": True}
