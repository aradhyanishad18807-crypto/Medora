
import { useState } from "react";
import {
  FileText,
  UserRound,
  Upload,
  Heart,
  Plus,
  Calendar,
  Trash2,
  FileImage,
  ClipboardList
} from "lucide-react";

export function ReportsTab({
  language = "English",
  reports = [],
  setReports
}) {
  const hindi = language === "Hindi";

  const words = {
    title: hindi ? "मेडिकल रिपोर्ट्स" : "Medical Reports",
    subtitle: hindi
      ? "अपनी मेडिकल रिपोर्ट्स एक ही जगह सुरक्षित रखें।"
      : "Keep all your medical reports organized in one place.",
    reportName: hindi ? "रिपोर्ट का नाम" : "Report Title",
    reportPlaceholder: hindi
      ? "जैसे ब्लड शुगर टेस्ट"
      : "e.g. Blood Sugar Test",
    doctor: hindi ? "डॉक्टर / लैब का नाम" : "Doctor / Lab Name",
    doctorPlaceholder: hindi
      ? "डॉक्टर या लैब का नाम लिखें"
      : "Enter doctor or lab name",
    upload: hindi ? "रिपोर्ट अपलोड करें" : "Upload Report",
    chooseFile: hindi
      ? "PDF या फोटो चुनें"
      : "Choose PDF or Image",
    selected: hindi ? "फाइल चुनी गई" : "File selected",
    noFile: hindi ? "कोई फाइल नहीं चुनी गई" : "No file selected",
    saved: hindi ? "आपकी रिपोर्ट्स" : "Your Reports",
    empty: hindi
      ? "अभी कोई रिपोर्ट नहीं है।"
      : "No medical reports yet.",
    emptyHint: hindi
      ? "अपनी पहली रिपोर्ट यहाँ जोड़ें।"
      : "Upload your first report here.",
    self: hindi ? "स्वयं अपलोड की गई" : "Self Uploaded",
    report: hindi ? "रिपोर्ट" : "Report",
    required: hindi
      ? "कृपया रिपोर्ट का नाम लिखें।"
      : "Please enter a report title.",
    delete: hindi ? "हटाएँ" : "Delete",
    fileError: hindi
      ? "कृपया PDF या इमेज फाइल चुनें।"
      : "Please select a PDF or image file.",
  };

  const [newRepTitle, setNewRepTitle] = useState("");
  const [newRepDoctor, setNewRepDoctor] = useState("");
  const [selectedFile, setSelectedFile] = useState(null);
  const [error, setError] = useState("");

  const handleAddReport = (e) => {
    e.preventDefault();
    setError("");

    if (!newRepTitle.trim()) {
      setError(words.required);
      return;
    }

    const newReport = {
      id: Date.now(),
      title: newRepTitle.trim(),
      date: new Date().toLocaleDateString(
        hindi ? "hi-IN" : "en-IN",
        { day: "numeric", month: "short", year: "numeric" }
      ),
      doctor: newRepDoctor.trim() || words.self,
      tag: words.report,
      fileName: selectedFile?.name || "",
      fileType: selectedFile?.type || "",
      fileUrl: selectedFile ? URL.createObjectURL(selectedFile) : null,
    };

    setReports(previous => [newReport, ...previous]);

    setNewRepTitle("");
    setNewRepDoctor("");
    setSelectedFile(null);
  };

  const deleteReport = (id) => {
    const report = reports.find(item => item.id === id);

    if (report?.fileUrl) {
      URL.revokeObjectURL(report.fileUrl);
    }

    setReports(previous => previous.filter(item => item.id !== id));
  };

  return (
    <div className="section-stack">

      {/* Upload Report */}
      <div className="card-box">

        <div className="card-header">
          <div>
            <h3>{words.title}</h3>
            <p className="muted-text">{words.subtitle}</p>
          </div>

          <div className="form-heading-icon">
            <FileText size={22} />
          </div>
        </div>

        <form onSubmit={handleAddReport} className="inline-form">

          <div className="input-group">
            <label>{words.reportName}</label>

            <div className="input-wrapper">
              <FileText size={18} />

              <input
                type="text"
                placeholder={words.reportPlaceholder}
                value={newRepTitle}
                onChange={e => setNewRepTitle(e.target.value)}
              />
            </div>
          </div>

          <div className="input-group">
            <label>{words.doctor}</label>

            <div className="input-wrapper">
              <UserRound size={18} />

              <input
                type="text"
                placeholder={words.doctorPlaceholder}
                value={newRepDoctor}
                onChange={e => setNewRepDoctor(e.target.value)}
              />
            </div>
          </div>

          <div className="input-group">
            <label>{words.chooseFile}</label>

            <label className="upload-box">
              <Upload size={22} />
              <span>
                {selectedFile ? selectedFile.name : words.noFile}
              </span>

              <input
                type="file"
                accept=".pdf,image/*"
                hidden
                onChange={e => {
                  const file = e.target.files?.[0];

                  if (!file) return;

                  if (
                    file.type !== "application/pdf" &&
                    !file.type.startsWith("image/")
                  ) {
                    setError(words.fileError);
                    return;
                  }

                  setSelectedFile(file);
                  setError("");
                }}
              />
            </label>
          </div>

          {error && (
            <p className="auth-error" role="alert">
              {error}
            </p>
          )}

          <button type="submit" className="primary-btn">
            <Upload size={17} />
            {words.upload}
          </button>

        </form>
      </div>

      {/* Reports List */}
      <div className="card-box">

        <div className="card-header">
          <h3>
            {words.saved} ({reports.length})
          </h3>
        </div>

        {reports.length === 0 ? (
          <div className="empty-state">
            <div className="empty-sticker">📋</div>
            <h4>{words.empty}</h4>
            <p>{words.emptyHint}</p>
          </div>
        ) : (

          <div className="cards-grid">

            {reports.map(rep => (
              <div key={rep.id} className="report-card">

                <div className="report-top">
                  <span className="mode-pill">
                    {rep.tag}
                  </span>

                  <button
                    type="button"
                    className="icon-del"
                    title={words.delete}
                    aria-label={words.delete}
                    onClick={() => deleteReport(rep.id)}
                  >
                    <Trash2 size={16} />
                  </button>
                </div>

                <div className="report-icon">
                  <FileText size={25} />
                </div>

                <h4>{rep.title}</h4>

                <p className="muted-text">
                  <UserRound size={14} />
                  {" "}{rep.doctor}
                </p>

                <p className="muted-text">
                  <Calendar size={14} />
                  {" "}{rep.date}
                </p>

                {rep.fileUrl && (
                  <a
                    href={rep.fileUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="report-file-link"
                  >
                    <FileImage size={16} />
                    {rep.fileName}
                  </a>
                )}

              </div>
            ))}

          </div>
        )}

      </div>
    </div>
  );
}


export function HistoryTab({
  language = "English",
  historyList = [],
  setHistoryList
}) {
  const hindi = language === "Hindi";

  const words = {
    title: hindi ? "स्वास्थ्य इतिहास" : "Health History",
    subtitle: hindi
      ? "अपनी पुरानी जाँच और स्वास्थ्य से जुड़ी जानकारी देखें।"
      : "Keep track of your previous checkups and health records.",
    condition: hindi ? "जाँच / स्वास्थ्य समस्या" : "Condition / Checkup",
    conditionPlaceholder: hindi
      ? "जैसे दाँतों की जाँच"
      : "e.g. Dental Checkup",
    notes: hindi ? "नोट्स / उपचार की जानकारी" : "Notes / Treatment Details",
    notesPlaceholder: hindi
      ? "अपनी जानकारी यहाँ लिखें"
      : "Write your health notes here",
    add: hindi ? "इतिहास जोड़ें" : "Add History",
    saved: hindi ? "आपका स्वास्थ्य इतिहास" : "Your Health Timeline",
    empty: hindi
      ? "अभी कोई इतिहास उपलब्ध नहीं है।"
      : "No health history available yet.",
    emptyHint: hindi
      ? "अपनी पहली स्वास्थ्य जानकारी जोड़ें।"
      : "Add your first health record.",
    defaultNote: hindi
      ? "स्वास्थ्य इतिहास में जोड़ा गया।"
      : "Added to health history.",
    required: hindi
      ? "कृपया जाँच या समस्या का नाम लिखें।"
      : "Please enter a condition or checkup.",
    delete: hindi ? "हटाएँ" : "Delete",
  };

  const [newHisCondition, setNewHisCondition] = useState("");
  const [newHisNotes, setNewHisNotes] = useState("");
  const [error, setError] = useState("");

  const handleAddHistory = (e) => {
    e.preventDefault();
    setError("");

    if (!newHisCondition.trim()) {
      setError(words.required);
      return;
    }

    const newEntry = {
      id: Date.now(),
      date: new Date().toLocaleDateString(
        hindi ? "hi-IN" : "en-IN",
        { month: "short", year: "numeric" }
      ),
      condition: newHisCondition.trim(),
      notes: newHisNotes.trim() || words.defaultNote,
    };

    setHistoryList(previous => [newEntry, ...previous]);

    setNewHisCondition("");
    setNewHisNotes("");
  };

  const deleteHistory = (id) => {
    setHistoryList(previous => previous.filter(item => item.id !== id));
  };

  return (
    <div className="section-stack">

      {/* Add History */}
      <div className="card-box">

        <div className="card-header">
          <div>
            <h3>{words.title}</h3>
            <p className="muted-text">{words.subtitle}</p>
          </div>

          <div className="form-heading-icon">
            <Heart size={22} />
          </div>
        </div>

        <form onSubmit={handleAddHistory} className="inline-form">

          <div className="input-group">
            <label>{words.condition}</label>

            <div className="input-wrapper">
              <Heart size={18} />

              <input
                type="text"
                placeholder={words.conditionPlaceholder}
                value={newHisCondition}
                onChange={e => setNewHisCondition(e.target.value)}
              />
            </div>
          </div>

          <div className="input-group">
            <label>{words.notes}</label>

            <div className="input-wrapper">
              <FileText size={18} />

              <input
                type="text"
                placeholder={words.notesPlaceholder}
                value={newHisNotes}
                onChange={e => setNewHisNotes(e.target.value)}
              />
            </div>
          </div>

          {error && (
            <p className="auth-error" role="alert">
              {error}
            </p>
          )}

          <button type="submit" className="primary-btn">
            <Plus size={17} />
            {words.add}
          </button>

        </form>
      </div>

      {/* Health Timeline */}
      <div className="card-box">

        <div className="card-header">
          <h3>{words.saved}</h3>
        </div>

        {historyList.length === 0 ? (
          <div className="empty-state">
            <div className="empty-sticker">💚</div>
            <h4>{words.empty}</h4>
            <p>{words.emptyHint}</p>
          </div>
        ) : (

          <div className="timeline">

            {historyList.map(item => (
              <div key={item.id} className="timeline-item">

                <div className="timeline-dot"></div>

                <div className="timeline-card">

                  <div className="history-card-top">
                    <span className="time-pill">
                      <Calendar size={14} />
                      {item.date}
                    </span>

                    <button
                      type="button"
                      className="icon-del"
                      title={words.delete}
                      aria-label={words.delete}
                      onClick={() => deleteHistory(item.id)}
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>

                  <h4>{item.condition}</h4>
                  <p>{item.notes}</p>

                </div>
              </div>
            ))}

          </div>
        )}

      </div>
    </div>
  );
}
