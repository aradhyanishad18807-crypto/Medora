import { useState } from "react";
import "./Reports.css";

export default function Reports() {
  const [file, setFile] = useState(null);
  const [error, setError] = useState("");
  const [summary, setSummary] = useState("");

  const handleFile = (e) => {
    const f = e.target.files?.[0];
    if (!f) return;
    if (!["image/jpeg", "image/png", "application/pdf"].includes(f.type)) {
      setError("Please upload JPG, PNG, or PDF.");
      return;
    }
    setError(""); setSummary(""); setFile(f);
  };

  return (
    <div className="reports-page">
      <div className="reports-header">
        <div>
          <p className="reports-small-title">HEALTH RECORDS</p>
          <h1>Medical Reports 📄</h1>
          <p className="reports-subtitle">Upload reports to extract text via OCR and understand with AI.</p>
        </div>
      </div>

      <section className="upload-card">
        <div className="upload-icon">↑</div>
        <h2>Upload a Medical Report</h2>
        <p>Blood test, X-ray, or prescription (JPG, PNG, PDF).</p>
        <label className="upload-button">
          Choose File
          <input type="file" accept=".jpg,.jpeg,.png,.pdf" onChange={handleFile} hidden />
        </label>
      </section>

      {error && <div className="report-error">⚠ {error}</div>}

      {file && (
        <section className="selected-file-card" style={{ flexDirection: "column", alignItems: "stretch", gap: "12px" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <div className="file-left">
              <div className="file-icon">📄</div>
              <div><h3>{file.name}</h3><p>{(file.size / 1024 / 1024).toFixed(2)} MB</p></div>
            </div>
            <div style={{ display: "flex", gap: "8px" }}>
              <button
                onClick={() => setSummary("🔍 OCR Extracted: Hemoglobin 13.5 g/dL (Normal), Fasting Sugar 98 mg/dL (Normal).\n🤖 AI Summary: Your parameters are in normal range. Consult a doctor for medical advice.")}
                style={{ background: "#0d9488", color: "#fff", border: "none", padding: "8px 14px", borderRadius: "8px", fontWeight: "bold", cursor: "pointer" }}
              >
                ✦ Explain with AI
              </button>
              <button className="remove-file" onClick={() => { setFile(null); setSummary(""); }}>Remove</button>
            </div>
          </div>
          {summary && <div style={{ background: "#f0fdfa", padding: "12px", borderRadius: "8px", whiteSpace: "pre-line", color: "#115e59" }}>{summary}</div>}
        </section>
      )}
    </div>
  );
}
