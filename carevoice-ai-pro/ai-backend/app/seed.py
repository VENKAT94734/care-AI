from .database import Base, engine, SessionLocal
from .models import Patient, Medicine, Appointment, ActivityLog

Base.metadata.create_all(bind=engine)
db = SessionLocal()

if not db.query(Patient).first():
    arthur = Patient(
        name="Arthur",
        age=78,
        caregiver_name="Sarah",
        caregiver_phone="+91-98765-43210",
    )
    db.add(arthur)
    db.commit()
    db.refresh(arthur)

    db.add_all([
        Medicine(
            patient_id=arthur.id,
            name="Amlodipine",
            dosage="5 mg",
            scheduled_time="08:00 AM",
            instructions="Take after breakfast with water.",
            taken=True,
        ),
        Medicine(
            patient_id=arthur.id,
            name="Metformin",
            dosage="500 mg",
            scheduled_time="01:00 PM",
            instructions="Take with lunch.",
            taken=False,
        ),
        Medicine(
            patient_id=arthur.id,
            name="Atorvastatin",
            dosage="10 mg",
            scheduled_time="08:30 PM",
            instructions="Take before bedtime.",
            taken=False,
        ),
    ])

    db.add_all([
        Appointment(
            patient_id=arthur.id,
            doctor_name="Dr. Meera Nair",
            specialty="Cardiology",
            visit_date="2026-12-21 10:30 AM",
            location="Apollo Heart Clinic, Floor 2",
        ),
        Appointment(
            patient_id=arthur.id,
            doctor_name="Dr. Rajesh Rao",
            specialty="General Checkup",
            visit_date="2026-12-28 04:00 PM",
            location="CareFirst Senior Health Center",
        ),
    ])

    db.add(
        ActivityLog(
            patient_id=arthur.id,
            event_type="MEDICINE",
            description="Amlodipine (5 mg) marked as taken.",
        )
    )
    db.commit()
    print("Seeded CareVoice AI database successfully.")
else:
    print("Database already seeded.")

db.close()
