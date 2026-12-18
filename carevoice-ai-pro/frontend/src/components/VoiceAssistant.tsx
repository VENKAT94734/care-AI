import { useState } from "react";

interface Props {
  listening: boolean;
  reply: string;
  onListen: (cb: (transcript: string) => void) => void;
  onAsk: (text: string) => void;
}

export function VoiceAssistant({ listening, reply, onListen, onAsk }: Props) {
  const [question, setQuestion] = useState("");

  const send = () => {
    if (!question.trim()) return;
    onAsk(question.trim());
    setQuestion("");
  };

  return (
    <section className="card">
      <h2>Voice Assistant</h2>
      <p className="muted">Ask about pending medicines, upcoming doctor visits, or care instructions.</p>

      <div className="toolbar" style={{ marginBottom: 14 }}>
        <button className={`btn ${listening ? "danger" : "primary"}`} onClick={() => onListen(onAsk)}>
          {listening ? "Listening..." : "Tap to Speak"}
        </button>
        <button className="btn" onClick={() => onAsk("What medicines do I need to take today?")}>
          Pending Medicines
        </button>
        <button className="btn" onClick={() => onAsk("When is my next doctor appointment?")}>
          Next Appointment
        </button>
      </div>

      <div className="toolbar">
        <input
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && send()}
          placeholder="Type a question..."
        />
        <button className="btn primary" onClick={send}>Ask</button>
      </div>

      {reply && (
        <div style={{ marginTop: 16, padding: 16, borderRadius: 12, background: "#eff6ff", border: "1px solid #bfdbfe" }}>
          <strong>CareVoice AI:</strong> {reply}
        </div>
      )}
    </section>
  );
}
