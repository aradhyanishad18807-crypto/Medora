import "../App.css";
import "./Medicine.css";
import { useState } from "react";

export default function Medicine() {
  const [medicines, setMedicines] = useState([
    { id: 1, name: "Paracetamol", dose: "500 mg", time: "08:00 AM", type: "Morning", icon: "💊", taken: true },
    { id: 2, name: "Vitamin D3", dose: "1000 IU", time: "01:00 PM", type: "Afternoon", icon: "☀️", taken: false },
    { id: 3, name: "Omega 3", dose: "1000 mg", time: "08:30 PM", type: "Evening", icon: "🫧", taken: false },
  ]);

  const [filter, setFilter] = useState("All");
  const [search, setSearch] = useState("");
  const [showAdd, setShowAdd] = useState(false);
  const [mode, setMode] = useState("manual");
  const [name, setName] = useState("");
  const [dose, setDose] = useState("");
  const [type, setType] = useState("Morning");
  const [msg, setMsg] = useState("");

  const markTaken = (id) => {
    setMedicines(medicines.map((m) => (m.id === id ? { ...m, taken: !m.taken } : m)));
  };

  const addMed = (e) => {
    e.preventDefault();
    if (!name.trim()) return;
    setMedicines([
      { id: Date.now(), name, dose: dose || "1 Tablet", time: "09:00 AM", type, icon: mode === "voice" ? "🎤" : mode === "photo" ? "📷" : "💊", taken: false },
      ...medicines,
    ]);
    setName(""); setDose(""); setMsg(""); setShowAdd(false);
  };

  const voiceDetect = () => {
    setMode("voice");
    setMsg("🎤 Voice Detected: 'Azithromycin 500mg - Morning'");
    setName("Azithromycin"); setDose("500 mg"); setType("Morning");
  };

  const photoDetect = (e) => {
    if (e.target.files?.[0]) {
      setMode("photo");
      setMsg("📷 Photo Scanned: 'Cetirizine 10mg - Evening'");
      setName("Cetirizine"); setDose("10 mg"); setType("Evening");
    }
  };

  const filtered = medicines.filter(
    (m) => (filter === "All" || m.type === filter) && m.name.toLowerCase().includes(search.toLowerCase())
  );
  const takenCount = medicines.filter((m) => m.taken).length;

  return (
    <div className="medicine-page">
      <div className="medicine-header">
        <div>
          <p className="medicine-small-title">MEDICATION CENTER</p>
          <h1>Your Medicines 💊</h1>
          <p className="medicine-subtitle">Set medicines via Voice 🎤, Photo 📷, or Typing.</p>
        </div>
        <button className="add-medicine-btn" onClick={() => setShowAdd(!showAdd)}>
          <span>＋</span> {showAdd ? "Close" : "Add Medicine"}
        </button>
      </div>

      {showAdd && (
        <div style={{ background: "#fff", padding: "18px", borderRadius: "14px", marginBottom: "18px", border: "2px solid #0d9488" }}>
          <div style={{ display: "flex", gap: "10px", marginBottom: "12px", flexWrap: "wrap" }}>
            <button type="button" onClick={() => { setMode("manual"); setMsg(""); }} style={{ padding: "8px 14px", borderRadius: "8px", border: "1px solid #0d9488", background: mode === "manual" ? "#0d9488" : "#fff", color: mode === "manual" ? "#fff" : "#0d9488" }}>⌨️ Type</button>
            <button type="button" onClick={voiceDetect} style={{ padding: "8px 14px", borderRadius: "8px", border: "1px solid #0d9488", background: mode === "voice" ? "#0d9488" : "#fff", color: mode === "voice" ? "#fff" : "#0d9488" }}>🎤 Voice</button>
            <label style={{ padding: "8px 14px", borderRadius: "8px", border: "1px solid #0d9488", background: mode === "photo" ? "#0d9488" : "#fff", color: mode === "photo" ? "#fff" : "#0d9488", cursor: "pointer" }}>
              📷 Photo <input type="file" accept="image/*" onChange={photoDetect} hidden />
            </label>
          </div>
          {msg && <p style={{ background: "#ccfbf1", color: "#115e59", padding: "8px", borderRadius: "8px", marginBottom: "10px" }}>{msg}</p>}
          <form onSubmit={addMed} style={{ display: "flex", gap: "10px", flexWrap: "wrap" }}>
            <input placeholder="Medicine Name" value={name} onChange={(e) => setName(e.target.value)} required style={{ padding: "10px", borderRadius: "8px", border: "1px solid #ccc", flex: 1 }} />
            <input placeholder="Dose (e.g. 500mg)" value={dose} onChange={(e) => setDose(e.target.value)} style={{ padding: "10px", borderRadius: "8px", border: "1px solid #ccc", width: "130px" }} />
            <select value={type} onChange={(e) => setType(e.target.value)} style={{ padding: "10px", borderRadius: "8px", border: "1px solid #ccc" }}>
              <option>Morning</option><option>Afternoon</option><option>Evening</option>
            </select>
            <button type="submit" className="add-medicine-btn">Save ✓</button>
          </form>
        </div>
      )}

      <div className="medicine-stats">
        <div className="medicine-stat-card"><div className="stat-icon mint">💊</div><div><p>Active</p><h2>{medicines.length}</h2></div></div>
        <div className="medicine-stat-card"><div className="stat-icon green">✓</div><div><p>Taken</p><h2>{takenCount}</h2></div></div>
        <div className="medicine-stat-card"><div className="stat-icon yellow">⏱</div><div><p>Pending</p><h2>{medicines.length - takenCount}</h2></div></div>
      </div>

      <section className="medicine-schedule-card">
        <div className="medicine-search">
          <span>⌕</span>
          <input placeholder="Search medicine..." value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
        <div className="medicine-filters">
          {["All", "Morning", "Afternoon", "Evening"].map((f) => (
            <button key={f} className={filter === f ? "active-filter" : ""} onClick={() => setFilter(f)}>{f}</button>
          ))}
        </div>
        <div className="medicine-list">
          {filtered.map((m) => (
            <div className={`medicine-item ${m.taken ? "medicine-taken" : ""}`} key={m.id}>
              <div className="medicine-item-icon">{m.icon}</div>
              <div className="medicine-info"><h3>{m.name}</h3><p>{m.dose}</p></div>
              <div className="medicine-time"><span>{m.type}</span><strong>{m.time}</strong></div>
              <button className={`taken-btn ${m.taken ? "taken" : ""}`} onClick={() => markTaken(m.id)}>
                {m.taken ? "✓ Taken" : "Mark Taken"}
              </button>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
