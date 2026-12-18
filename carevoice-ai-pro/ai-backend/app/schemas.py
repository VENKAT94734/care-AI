from datetime import datetime
from typing import Optional
from pydantic import BaseModel


class PatientOut(BaseModel):
    id: int
    name: str
    age: int
    caregiver_name: str
    caregiver_phone: str

    class Config:
        from_attributes = True


class MedicineCreate(BaseModel):
    name: str
    dosage: str
    scheduled_time: str
    instructions: str = ""


class MedicineOut(MedicineCreate):
    id: int
    patient_id: int
    taken: bool
    taken_at: Optional[datetime] = None

    class Config:
        from_attributes = True


class AppointmentCreate(BaseModel):
    doctor_name: str
    specialty: str
    visit_date: str
    location: str


class AppointmentOut(AppointmentCreate):
    id: int
    patient_id: int

    class Config:
        from_attributes = True


class ActivityLogOut(BaseModel):
    id: int
    patient_id: int
    event_type: str
    description: str
    timestamp: datetime

    class Config:
        from_attributes = True


class SOSAlertOut(BaseModel):
    id: int
    patient_id: int
    message: str
    active: bool
    triggered_at: datetime

    class Config:
        from_attributes = True
