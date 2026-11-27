
import { useEffect, useMemo, useState } from "react";
import {
  Activity, Plus, Search, HeartPulse, Stethoscope, ShieldCheck,
  Syringe, CalendarDays, FileClock, Pencil, Trash2, X,
  TrendingUp, TrendingDown, Minus, ClipboardList, AlertCircle
} from "lucide-react";
import "./HealthHistory.css";

const sections = [
  { id: "conditions", label: "Medical Conditions", icon: HeartPulse },
  { id: "treatments", label: "Past Treatments", icon: ClipboardList },
  { id: "allergies", label: "Allergies", icon: AlertCircle },
  { id: "visits", label: "Doctor Visits", icon: Stethoscope },
  { id: "vaccinations", label: "Vaccinations", icon: Syringe }
];

const metrics = [
  { id: "bp", label: "Blood Pressure", unit: "mmHg", placeholder: "120/80" },
  { id: "sugar", label: "Blood Sugar", unit: "mg/dL", placeholder: "95" },
  { id: "hemoglobin", label: "Hemoglobin", unit: "g/dL", placeholder: "13.5" },
  { id: "weight", label: "Weight", unit: "kg", placeholder: "60" },
  { id: "heart", label: "Heart Rate", unit: "bpm", placeholder: "75" },
  { id: "cholesterol", label: "Cholesterol", unit: "mg/dL", placeholder: "180" }
];

const emptyData = {
  conditions: [],
  treatments: [],
  allergies: [],
  visits: [],
  vaccinations: [],
  readings: []
};

const today = () => new Date().toISOString().slice(0, 10);

function HealthHistory({ user, language = "English" }) {
  const isHindi = language === "Hindi";
  const isHinglish = language === "Hinglish";

  const [activeSection, setActiveSection] = useState("conditions");
  const [data, setData] = useState(emptyData);
  const [search, setSearch] = useState("");
  const [modal, setModal] = useState(null);
  const [form, setForm] = useState({});
  const [selectedMetric, setSelectedMetric] = useState("bp");

  const storageKey = `medora_health_history_${user?.email || user?.id || user?.name || "guest"}`;

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(storageKey) || "null");
      if (saved) setData({ ...emptyData, ...saved });
    } catch {
      setData(emptyData);
    }
  }, [storageKey]);

  useEffect(() => {
    localStorage.setItem(storageKey, JSON.stringify(data));
  }, [data, storageKey]);

  const activeMetric = metrics.find((m) => m.id === selectedMetric);

  const sortedReadings = useMemo(() => {
    return [...data.readings]
      .filter((r) => r.metric === selectedMetric)
      .sort((a, b) => a.date.localeCompare(b.date));
  }, [data.readings, selectedMetric]);

  const visibleRecords = useMemo(() => {
    return (data[activeSection] || []).filter((item) =>
      `${item.title} ${item.details || ""} ${item.doctor || ""}`
        .toLowerCase()
        .includes(search.toLowerCase())
    );
  }, [data, activeSection, search]);

  const totalRecords =
    sections.reduce((sum, section) => sum + data[section.id].length, 0) +
    data.readings.length;

  function openAdd(type) {
    setForm({
      title: "",
      date: today(),
      details: "",
      doctor: "",
      status: "",
      metric: selectedMetric,
      value: ""
    });
    setModal({ type, id: null });
  }

  function openEdit(type, item) {
    setForm({ ...item });
    setModal({ type, id: item.id });
  }

  function saveRecord(event) {
    event.preventDefault();

    if (!form.title?.trim() && modal.type !== "reading") return;
    if (modal.type === "reading" && !String(form.value || "").trim()) return;

    const item = {
      ...form,
      id: modal.id || crypto.randomUUID(),
      date: form.date || today()
    };

    setData((prev) => {
      if (modal.type === "reading") {
        const readings = prev.readings.filter((r) => r.id !== item.id);
        return { ...prev, readings: [...readings, item] };
      }

      const records = prev[modal.type].filter((r) => r.id !== item.id);
      return { ...prev, [modal.type]: [...records, item] };
    });

    setModal(null);
  }

  function deleteRecord(type, id) {
    if (!window.confirm("Delete this record?")) return;

    setData((prev) => ({
      ...prev,
      [type]: prev[type].filter((item) => item.id !== id)
    }));
  }

  function formatDate(date) {
    if (!date) return "Date not added";
    return new Date(`${date}T00:00:00`).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric"
    });
  }

  function getChange() {
    if (sortedReadings.length < 2) return null;

    const previous = Number(sortedReadings[sortedReadings.length - 2].value);
    const current = Number(sortedReadings[sortedReadings.length - 1].value);

    if (!Number.isFinite(previous) || !Number.isFinite(current)) return null;

    return current - previous;
  }

  const change = getChange();

  const allTimeline = [
    ...sections.flatMap((section) =>
      data[section.id].map((item) => ({
        ...item,
        section: section.label,
        icon: section.icon
      }))
    ),
    ...data.readings.map((item) => ({
      ...item,
      section: "Health Reading",
      title: `${metrics.find((m) => m.id === item.metric)?.label || "Health Reading"}: ${item.value}`,
      icon: Activity
    }))
  ].sort((a, b) => b.date.localeCompare(a.date));

  return (
    <div className="hh-page">
      <div className="hh-header">
        <div>
          <span className="hh-eyebrow">MEDORA · PERSONAL HEALTH RECORDS</span>
          <h1>Health History</h1>
          <p>Your health journey, organized in one place.</p>
        </div>
        <div className="hh-header-icon"><HeartPulse size={30} /></div>
      </div>

      <div className="hh-stats">
        <div className="hh-stat-card">
          <span><ClipboardList size={19} /></span>
          <div><strong>{totalRecords}</strong><small>Total Records</small></div>
        </div>
        <div className="hh-stat-card">
          <span><Activity size={19} /></span>
          <div><strong>{data.readings.length}</strong><small>Health Readings</small></div>
        </div>
        <div className="hh-stat-card">
          <span><CalendarDays size={19} /></span>
          <div><strong>{allTimeline.length ? formatDate(allTimeline[0].date) : "—"}</strong><small>Latest Activity</small></div>
        </div>
      </div>

      <section className="hh-section">
        <div className="hh-section-heading">
          <div>
            <span className="hh-eyebrow">YOUR MEDICAL INFORMATION</span>
            <h2>Personal Health Records</h2>
          </div>
        </div>

        <div className="hh-tabs">
          {sections.map((section) => {
            const Icon = section.icon;
            return (
              <button
                key={section.id}
                className={activeSection === section.id ? "hh-tab active" : "hh-tab"}
                onClick={() => {
                  setActiveSection(section.id);
                  setSearch("");
                }}
              >
                <Icon size={17} />
                {section.label}
                <span>{data[section.id].length}</span>
              </button>
            );
          })}
        </div>

        <div className="hh-record-toolbar">
          <div className="hh-search">
            <Search size={17} />
            <input
              placeholder="Search your records..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <button className="hh-add-btn" onClick={() => openAdd(activeSection)}>
            <Plus size={18} /> Add Record
          </button>
        </div>

        {visibleRecords.length ? (
          <div className="hh-record-grid">
            {visibleRecords.map((item) => {
              const Icon = sections.find((s) => s.id === activeSection).icon;
              return (
                <article className="hh-record-card" key={item.id}>
                  <div className="hh-record-top">
                    <span className="hh-record-icon"><Icon size={21} /></span>
                    <span className="hh-record-date">{formatDate(item.date)}</span>
                  </div>
                  <h3>{item.title}</h3>
                  {item.doctor && <p className="hh-record-doctor">Doctor: {item.doctor}</p>}
                  {item.status && <span className="hh-status">{item.status}</span>}
                  {item.details && <p className="hh-record-details">{item.details}</p>}
                  <div className="hh-record-actions">
                    <button onClick={() => openEdit(activeSection, item)}><Pencil size={15} /> Edit</button>
                    <button onClick={() => deleteRecord(activeSection, item.id)}><Trash2 size={15} /> Delete</button>
                  </div>
                </article>
              );
            })}
          </div>
        ) : (
          <div className="hh-empty">
            <span><FileClock size={29} /></span>
            <h3>No records added yet</h3>
            <p>Your {sections.find((s) => s.id === activeSection).label.toLowerCase()} will appear here once you add them.</p>
            <button className="hh-add-btn" onClick={() => openAdd(activeSection)}>
              <Plus size={17} /> Add your first record
            </button>
          </div>
        )}
      </section>

      <section className="hh-section hh-comparison">
        <div className="hh-section-heading">
          <div>
            <span className="hh-eyebrow">TRACK YOUR PROGRESS</span>
            <h2>Health Comparison</h2>
            <p>Compare readings entered by you over time.</p>
          </div>
          <button className="hh-add-btn" onClick={() => openAdd("reading")}>
            <Plus size={18} /> Add Reading
          </button>
        </div>

        <div className="hh-metric-grid">
          {metrics.map((metric) => (
            <button
              key={metric.id}
              className={`hh-metric-card ${selectedMetric === metric.id ? "selected" : ""}`}
              onClick={() => setSelectedMetric(metric.id)}
            >
              <span>{metric.label}</span>
              <strong>
                {data.readings
                  .filter((r) => r.metric === metric.id)
                  .sort((a, b) => b.date.localeCompare(a.date))[0]?.value || "—"}
              </strong>
              <small>{metric.unit}</small>
            </button>
          ))}
        </div>

        <div className="hh-chart-card">
          <div className="hh-chart-heading">
            <div>
              <h3>{activeMetric.label}</h3>
              <span>Recorded readings · {activeMetric.unit}</span>
            </div>
            {change !== null && (
              <span className={`hh-change ${change > 0 ? "up" : change < 0 ? "down" : ""}`}>
                {change > 0 ? <TrendingUp size={16} /> : change < 0 ? <TrendingDown size={16} /> : <Minus size={16} />}
                {change > 0 ? "+" : ""}{change.toFixed(1)}
              </span>
            )}
          </div>

          {sortedReadings.length ? (
            <>
              <div className="hh-chart">
                {sortedReadings.map((reading, index) => {
                  const numericValues = sortedReadings.map((r) => Number(r.value)).filter(Number.isFinite);
                  const max = Math.max(...numericValues, 1);
                  const height = Number.isFinite(Number(reading.value))
                    ? Math.max(8, (Number(reading.value) / max) * 100)
                    : 8;

                  return (
                    <div className="hh-chart-column" key={reading.id}>
                      <strong>{reading.value}</strong>
                      <div className="hh-chart-track">
                        <div className="hh-chart-bar" style={{ height: `${height}%` }} />
                      </div>
                      <small>{formatDate(reading.date)}</small>
                      <button onClick={() => openEdit("reading", reading)} aria-label="Edit reading"><Pencil size={13} /></button>
                      <button onClick={() => deleteRecord("readings", reading.id)} aria-label="Delete reading"><Trash2 size={13} /></button>
                    </div>
                  );
                })}
              </div>
              <p className="hh-chart-note">Readings are user-entered records. Changes alone do not indicate a diagnosis or whether a result is healthy.</p>
            </>
          ) : (
            <div className="hh-chart-empty">
              <Activity size={28} />
              <p>No readings for {activeMetric.label} yet.</p>
              <button className="hh-add-btn" onClick={() => openAdd("reading")}>Add Reading</button>
            </div>
          )}
        </div>
      </section>

      <section className="hh-section">
        <div className="hh-section-heading">
          <div>
            <span className="hh-eyebrow">YOUR RECORDS IN ORDER</span>
            <h2>Health Timeline</h2>
            <p>A date-wise overview of your saved health information.</p>
          </div>
        </div>

        {allTimeline.length ? (
          <div className="hh-timeline">
            {allTimeline.map((item) => {
              const Icon = item.icon;
              return (
                <div className="hh-timeline-item" key={`${item.section}-${item.id}`}>
                  <span className="hh-timeline-icon"><Icon size={18} /></span>
                  <div>
                    <small>{formatDate(item.date)} · {item.section}</small>
                    <strong>{item.title}</strong>
                    {item.details && <p>{item.details}</p>}
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="hh-empty hh-timeline-empty">
            <FileClock size={27} />
            <p>Your health timeline will appear here as you add records.</p>
          </div>
        )}
      </section>

      <div className="hh-disclaimer">
        <ShieldCheck size={19} />
        <span>Your records are stored in this browser for this prototype. They are for personal organization and do not replace professional medical advice.</span>
      </div>

      {modal && (
        <div className="hh-modal-overlay" onMouseDown={(e) => {
          if (e.target === e.currentTarget) setModal(null);
        }}>
          <form className="hh-modal" onSubmit={saveRecord}>
            <div className="hh-modal-heading">
              <div>
                <span className="hh-eyebrow">MEDORA · HEALTH RECORDS</span>
                <h2>{modal.id ? "Edit Record" : modal.type === "reading" ? "Add Health Reading" : "Add Health Record"}</h2>
              </div>
              <button type="button" onClick={() => setModal(null)}><X /></button>
            </div>

            {modal.type === "reading" ? (
              <>
                <label>Health Metric</label>
                <select
                  value={form.metric || selectedMetric}
                  onChange={(e) => setForm({ ...form, metric: e.target.value })}
                >
                  {metrics.map((m) => <option value={m.id} key={m.id}>{m.label}</option>)}
                </select>
                <label>Reading ({metrics.find((m) => m.id === (form.metric || selectedMetric))?.unit})</label>
                <input
                  value={form.value || ""}
                  onChange={(e) => setForm({ ...form, value: e.target.value })}
                  placeholder="Enter your reading"
                  required
                />
              </>
            ) : (
              <>
                <label>Record Title</label>
                <input
                  value={form.title || ""}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  placeholder="Enter title"
                  required
                />
                {(modal.type === "visits" || modal.type === "treatments") && (
                  <>
                    <label>Doctor / Hospital</label>
                    <input
                      value={form.doctor || ""}
                      onChange={(e) => setForm({ ...form, doctor: e.target.value })}
                      placeholder="Enter doctor or hospital"
                    />
                  </>
                )}
                <label>Status / Type (optional)</label>
                <input
                  value={form.status || ""}
                  onChange={(e) => setForm({ ...form, status: e.target.value })}
                  placeholder="e.g. Completed, Ongoing, Dose 1"
                />
              </>
            )}

            <label>Date</label>
            <input
              type="date"
              value={form.date || today()}
              onChange={(e) => setForm({ ...form, date: e.target.value })}
            />

            <label>Notes / Details (optional)</label>
            <textarea
              rows="3"
              value={form.details || ""}
              onChange={(e) => setForm({ ...form, details: e.target.value })}
              placeholder="Add any additional information..."
            />

            <div className="hh-modal-actions">
              <button type="button" className="hh-cancel-btn" onClick={() => setModal(null)}>Cancel</button>
              <button type="submit" className="hh-add-btn"><CheckCircle2 size={17} /> Save Record</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

export default HealthHistory;
