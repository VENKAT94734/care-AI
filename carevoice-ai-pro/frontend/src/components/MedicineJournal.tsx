import { useState } from "react";
import { Medicine } from "../types";

interface Props {
  medicines: Medicine[];
  onToggle: (id: number) => void;
  onAdd: (med: { name: string; dosage: string; scheduled_time: string; instructions: string }) => void;
  onDelete: (id: number) => void;
  onSpeak: (text: string) => void;
}

export function MedicineJournal({ medicines, onToggle, onAdd, onDelete, onSpeak }: Props) {
  const [name, setName] = useState("");
  const [dosage, setDosage] = useState("");
  const [scheduledTime, setScheduledTime] = useState("06:00 PM");
  const [instructions, setInstructions] = useState("");

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !dosage.trim()) return;
    onAdd({
      name: name.trim(),
      dosage: dosage.trim(),
      scheduled_time: scheduledTime.trim() || "As needed",
      instructions: instructions.trim() || "Follow physician guidance.",
    });
    setName("");
    setDosage("");
    setInstructions("");
  };

  return (
    <section className="card">
      <h2>Medicine Journal</h2>
      {medicines.map((m) => (
        <div key={m.id} className="row-item">
          <div>
            <strong>{m.name}</strong> ({m.dosage}) — {m.scheduled_time}
            <div className="muted">{m.instructions}</div>
          </div>
          <div className="toolbar">
            <button
              className="btn"
              onClick={() => onSpeak(`${m.name}, ${m.dosage}, at ${m.scheduled_time}. ${m.instructions}`)}
            >
              Read Aloud
            </button>
            <button className={`btn ${m.taken ? "success" : ""}`} onClick={() => onToggle(m.id)}>
              {m.taken ? "Taken" : "Mark Taken"}
            </button>
            <button className="btn" onClick={() => onDelete(m.id)} aria-label={`Delete ${m.name}`}>
              Remove
            </button>
          </div>
        </div>
      ))}

      <form onSubmit={submit} className="grid-form">
        <input placeholder="Medicine name" value={name} onChange={(e) => setName(e.target.value)} required />
        <input placeholder="Dosage (e.g. 5 mg)" value={dosage} onChange={(e) => setDosage(e.target.value)} required />
        <input placeholder="Time (e.g. 06:00 PM)" value={scheduledTime} onChange={(e) => setScheduledTime(e.target.value)} />
        <input placeholder="Instructions" value={instructions} onChange={(e) => setInstructions(e.target.value)} />
        <button className="btn primary" type="submit">+ Add Medicine</button>
      </form>
    </section>
  );
}
