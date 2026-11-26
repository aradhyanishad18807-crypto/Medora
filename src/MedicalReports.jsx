
import { useState } from "react";
import {
  FileText, Upload, Search, Filter, Bot, Send, Plus,
  FileImage, File, CalendarDays, Download, Trash2,
  MessageCircle, Sparkles, X, ChevronRight
} from "lucide-react";
import "./MedicalReports.css";

const MedicalReports = ({ language = "English" }) => {
  const [reports, setReports] = useState([]);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [selectedReport, setSelectedReport] = useState(null);
  const [chatOpen, setChatOpen] = useState(false);
  const [message, setMessage] = useState("");
  const [messages, setMessages] = useState([
    {
      role: "ai",
      text: "Hello! I'm MEDORA AI. Upload a medical report and I can help explain its contents in simple language."
    }
  ]);

  const categories = [
    "All", "Blood Test", "Diabetes", "Thyroid",
    "Liver", "Kidney", "Imaging", "Other"
  ];

  const handleUpload = (e) => {
    const files = Array.from(e.target.files || []);

    const newReports = files
      .filter(file =>
        ["application/pdf", "image/jpeg", "image/png"].includes(file.type)
      )
      .map(file => ({
        id: Date.now() + Math.random(),
        name: file.name,
        file,
        size: (file.size / 1024).toFixed(1) + " KB",
        date: new Date().toLocaleDateString(),
        category: "Other"
      }));

    setReports(prev => [...newReports, ...prev]);
    e.target.value = "";
  };

  const deleteReport = (id) => {
    setReports(prev => prev.filter(report => report.id !== id));
    if (selectedReport?.id === id) setSelectedReport(null);
  };

  const downloadReport = (report) => {
    const url = URL.createObjectURL(report.file);
    const link = document.createElement("a");
    link.href = url;
    link.download = report.name;
    link.click();
    URL.revokeObjectURL(url);
  };

  const sendMessage = () => {
    if (!message.trim()) return;

    setMessages(prev => [
      ...prev,
      { role: "user", text: message.trim() }
    ]);

    setMessage("");
  };

  const filteredReports = reports.filter(report => {
    const matchesSearch = report.name
      .toLowerCase()
      .includes(search.toLowerCase());

    const matchesCategory =
      category === "All" || report.category === category;

    return matchesSearch && matchesCategory;
  });

  return (
    <div className="reports-page">

      <div className="reports-header">
        <div>
          <span className="reports-eyebrow">YOUR HEALTH RECORDS</span>
          <h1>Medical Reports</h1>
          <p>Keep your medical records organized and easy to understand.</p>
        </div>

        <button
          className="reports-upload-btn"
          onClick={() => document.getElementById("report-upload").click()}
        >
          <Plus size={18} /> Upload Report
        </button>

        <input
          id="report-upload"
          type="file"
          accept=".pdf,.jpg,.jpeg,.png"
          multiple
          hidden
          onChange={handleUpload}
        />
      </div>

      <div className="reports-ai-banner">
        <div className="reports-ai-icon">
          <Bot size={30} />
        </div>

        <div className="reports-ai-content">
          <span>YOUR PERSONAL REPORT ASSISTANT</span>
          <h2>Understand your reports with MEDORA AI</h2>
          <p>
            Get simple explanations of medical terms and understand
            the values mentioned in your reports.
          </p>

          <button onClick={() => setChatOpen(true)}>
            <Sparkles size={16} /> Ask MEDORA AI
          </button>
        </div>
      </div>

      <div className="reports-stats">
        <div className="reports-stat-card">
          <FileText />
          <div>
            <h3>{reports.length}</h3>
            <p>Total Reports</p>
          </div>
        </div>

        <div className="reports-stat-card">
          <FileImage />
          <div>
            <h3>{reports.filter(r => r.file.type.startsWith("image/")).length}</h3>
            <p>Image Reports</p>
          </div>
        </div>

        <div className="reports-stat-card">
          <File />
          <div>
            <h3>{reports.filter(r => r.file.type === "application/pdf").length}</h3>
            <p>PDF Reports</p>
          </div>
        </div>
      </div>

      <div className="reports-section">
        <div className="reports-section-heading">
          <div>
            <h2>Your Reports</h2>
            <p>All your uploaded medical documents in one place.</p>
          </div>
        </div>

        <div className="reports-toolbar">
          <div className="reports-search">
            <Search size={18} />
            <input
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Search reports..."
            />
          </div>

          <div className="reports-filter">
            <Filter size={16} />
            <select
              value={category}
              onChange={e => setCategory(e.target.value)}
            >
              {categories.map(item => (
                <option key={item}>{item}</option>
              ))}
            </select>
          </div>
        </div>

        {filteredReports.length === 0 ? (
          <div className="reports-empty">
            <div className="reports-empty-icon">
              <Upload size={30} />
            </div>
            <h3>No reports found</h3>
            <p>Upload your first medical report to get started.</p>
          </div>
        ) : (
          <div className="reports-grid">
            {filteredReports.map(report => (
              <div className="report-card" key={report.id}>
                <div className="report-card-top">
                  <div className="report-file-icon">
                    {report.file.type === "application/pdf"
                      ? <FileText />
                      : <FileImage />}
                  </div>

                  <button
                    className="report-delete"
                    onClick={() => deleteReport(report.id)}
                    title="Delete report"
                  >
                    <Trash2 size={17} />
                  </button>
                </div>

                <h3>{report.name}</h3>
                <p>{report.category}</p>

                <div className="report-card-meta">
                  <span><CalendarDays size={14} /> {report.date}</span>
                  <span>{report.size}</span>
                </div>

                <div className="report-card-actions">
                  <button onClick={() => setSelectedReport(report)}>
                    View Report <ChevronRight size={15} />
                  </button>

                  <button onClick={() => downloadReport(report)}>
                    <Download size={16} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {selectedReport && (
        <div className="reports-modal-overlay">
          <div className="reports-modal">
            <button
              className="reports-modal-close"
              onClick={() => setSelectedReport(null)}
            >
              <X />
            </button>

            <h2>{selectedReport.name}</h2>
            <p>{selectedReport.date} · {selectedReport.size}</p>

            {selectedReport.file.type === "application/pdf" ? (
              <iframe
                title="Medical report preview"
                src={URL.createObjectURL(selectedReport.file)}
                className="report-preview"
              />
            ) : (
              <img
                src={URL.createObjectURL(selectedReport.file)}
                alt="Medical report"
                className="report-preview-image"
              />
            )}

            <button
              className="reports-ai-open"
              onClick={() => {
                setChatOpen(true);
                setSelectedReport(null);
              }}
            >
              <Bot size={17} /> Ask AI about this report
            </button>
          </div>
        </div>
      )}

      {chatOpen && (
        <div className="reports-chat-overlay">
          <div className="reports-chat-window">
            <div className="reports-chat-header">
              <div className="reports-chat-avatar"><Bot /></div>
              <div>
                <h3>MEDORA AI</h3>
                <span>Report Assistant</span>
              </div>
              <button onClick={() => setChatOpen(false)}>
                <X />
              </button>
            </div>

            <div className="reports-chat-messages">
              {messages.map((msg, index) => (
                <div
                  key={index}
                  className={`reports-chat-message ${msg.role}`}
                >
                  {msg.text}
                </div>
              ))}
              {messages.length > 1 && (
                <p className="reports-chat-note">
                  AI connection is not configured yet. Your message
                  has been added to the demo conversation.
                </p>
              )}
            </div>

            <div className="reports-chat-input">
              <input
                value={message}
                onChange={e => setMessage(e.target.value)}
                onKeyDown={e => e.key === "Enter" && sendMessage()}
                placeholder="Ask about your report..."
              />
              <button onClick={sendMessage}>
                <Send size={18} />
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};

export default MedicalReports;
