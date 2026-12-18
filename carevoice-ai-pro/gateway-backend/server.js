const express = require("express");
const cors = require("cors");
require("dotenv").config();

const app = express();
app.use(cors());
app.use(express.json());

const PORT = process.env.PORT || 4000;
const FASTAPI_URL = process.env.FASTAPI_URL || "http://127.0.0.1:8000";

async function proxyToFastAPI(req, res, path, method = "GET") {
  try {
    const headers = { "Content-Type": "application/json" };
    if (req.headers["x-gemini-key"]) {
      headers["x-gemini-key"] = req.headers["x-gemini-key"];
    }
    const options = { method, headers };
    if (method !== "GET" && method !== "DELETE" && req.body) {
      options.body = JSON.stringify(req.body);
    }
    const response = await fetch(`${FASTAPI_URL}${path}`, options);
    const data = await response.json();
    res.status(response.status).json(data);
  } catch (err) {
    res.status(502).json({ error: "FastAPI backend unreachable", detail: err.message });
  }
}

app.get("/health", (_req, res) => res.json({ status: "ok", service: "carevoice-gateway" }));

app.get("/api/dashboard/:patientId", (req, res) =>
  proxyToFastAPI(req, res, `/patients/${req.params.patientId}/dashboard`, "GET")
);

app.post("/api/patients/:patientId/medicines", (req, res) =>
  proxyToFastAPI(req, res, `/patients/${req.params.patientId}/medicines`, "POST")
);

app.delete("/api/medicines/:id", (req, res) =>
  proxyToFastAPI(req, res, `/medicines/${req.params.id}`, "DELETE")
);

app.post("/api/medicines/:id/toggle", (req, res) =>
  proxyToFastAPI(req, res, `/medicines/${req.params.id}/toggle`, "POST")
);

app.post("/api/patients/:patientId/appointments", (req, res) =>
  proxyToFastAPI(req, res, `/patients/${req.params.patientId}/appointments`, "POST")
);

app.delete("/api/appointments/:id", (req, res) =>
  proxyToFastAPI(req, res, `/appointments/${req.params.id}`, "DELETE")
);

app.post("/api/voice/ask", (req, res) =>
  proxyToFastAPI(req, res, `/voice/ask`, "POST")
);

app.post("/api/sos/trigger", async (req, res) => {
  console.log("[CAREGIVER ALERT] Dispatching SOS notification...");
  return proxyToFastAPI(req, res, `/sos/trigger`, "POST");
});

app.post("/api/sos/:alertId/resolve", (req, res) =>
  proxyToFastAPI(req, res, `/sos/${req.params.alertId}/resolve`, "POST")
);

app.listen(PORT, () => {
  console.log(`CareVoice Gateway running on http://localhost:${PORT}`);
});
