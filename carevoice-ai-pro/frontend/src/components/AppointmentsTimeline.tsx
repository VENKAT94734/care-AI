import { useState } from "react";
import { Appointment } from "../types";

interface Props {
  appointments: Appointment[];
  onAdd: (appt: { doctor_name: string; specialty: string; visit_date: string; location: string }) => void;
  onDelete: (id: number) => void;
}

export function AppointmentsTimeline({ appointments, onAdd, onDelete }: Props) {
  const [doctor, setDoctor] = useState("");
  const [specialty, setSpecialty] = useState("");
  const [visitDate, setVisitDate] = useState("2027-01-05 11:00 AM");
  const [location, setLocation] = useState("");

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!doctor.trim() || !specialty.trim()) return;
    onAdd({
      doctor_name: doctor.trim(),
      specialty: specialty.trim(),
      visit_date: visitDate.trim(),
      location: location.trim() || "Outpatient Clinic",
    });
    setDoctor("");
    setSpecialty("");
    setLocation("");
  };

  return (
    <section className="card">
      <h2>Upcoming Appointments</h2>
      {appointments.map((a) => (
        <div key={a.id} className="row-item" style={{ borderLeft: "4px solid #1d4ed8" }}>
          <div>
            <strong>{a.doctor_name}</strong> ({a.specialty}) — {a.visit_date}
            <div className="muted">{a.location}</div>
          </div>
          <button className="btn" onClick={() => onDelete(a.id)}>Remove</button>
        </div>
      ))}

      <form onSubmit={submit} className="grid-form">
        <input placeholder="Doctor name" value={doctor} onChange={(e) => setDoctor(e.target.value)} required />
        <input placeholder="Specialty" value={specialty} onChange={(e) => setSpecialty(e.target.value)} required />
        <input placeholder="Date & Time" value={visitDate} onChange={(e) => setVisitDate(e.target.value)} />
        <input placeholder="Clinic / Location" value={location} onChange={(e) => setLocation(e.target.value)} />
        <button className="btn primary" type="submit">+ Add Appointment</button>
      </form>
    </section>
  );
}
