
import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  FileText, Upload, Search, Filter, Bot, Send,
  Plus, FileImage, File, CalendarDays, Download,
  Trash2, Sparkles, X, Eye, Pencil, UserRound,
  FolderOpen, ArrowRight, RefreshCw, Paperclip
} from "lucide-react";
import "./MedicalReports.css";

import {
  getReports,
  addReport,
  updateReport,
  deleteReport
} from "./utils/reportStorage";

const MAX_FILE_SIZE = 2 * 1024 * 1024;

const categories = [
  "Blood Test",
  "Diabetes",
  "Thyroid",
  "Liver",
  "Kidney",
  "Imaging",
  "Other"
];

const initialMessages = [
  {
    role: "ai",
    text: "Hello! I'm MEDORA AI. Upload a medical report using the + button or select an existing report, then ask me to explain it in simple language."
  }
];

const MedicalReports = ({ language = "English" }) => {
  const [reports, setReports] = useState(() => getReports());

  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");

  const [showManualForm, setShowManualForm] = useState(false);
  const [showPreview, setShowPreview] = useState(false);

  const [selectedReport, setSelectedReport] = useState(null);
  const [activeReport, setActiveReport] = useState(null);

  const [chatOpen, setChatOpen] = useState(false);
  const [message, setMessage] = useState("");
  const [attachedFile, setAttachedFile] = useState(null);

  const chatFileInputRef = useRef(null);
  const chatMessagesRef = useRef(null);

  const [messages, setMessages] = useState(initialMessages);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [isUploading, setIsUploading] = useState(false);

  const [manualData, setManualData] = useState({
    name: "",
    category: "Blood Test",
    date: new Date().toISOString().slice(0, 10),
    notes: ""
  });

  const familyData = useMemo(() => {
    try {
      return JSON.parse(localStorage.getItem("medora-family")) || {
        members: []
      };
    } catch {
      return { members: [] };
    }
  }, [reports]);

  const ownerOptions = [
    { id: "self", name: "My Profile" },
    ...(familyData.members || []).map(member => ({
      id: member.id,
      name: member.name
    }))
  ];

  const getOwnerName = (ownerId) => {
    return ownerOptions.find(item => item.id === ownerId)?.name
      || "My Profile";
  };

  const refreshReports = () => {
    setReports(getReports());
  };

  useEffect(() => {
    const handleUpdate = () => refreshReports();

    window.addEventListener("medora-reports-updated", handleUpdate);
    window.addEventListener("storage", handleUpdate);
    window.addEventListener("focus", handleUpdate);

    return () => {
      window.removeEventListener("medora-reports-updated", handleUpdate);
      window.removeEventListener("storage", handleUpdate);
      window.removeEventListener("focus", handleUpdate);
    };
  }, []);

  useEffect(() => {
    if (chatMessagesRef.current) {
      chatMessagesRef.current.scrollTop =
        chatMessagesRef.current.scrollHeight;
    }
  }, [messages, isAnalyzing]);

  const validateFile = (file) => {
    if (
      file.type !== "application/pdf" &&
      !file.type.startsWith("image/")
    ) {
      alert("Only PDF and image files are supported.");
      return false;
    }

    if (file.size > MAX_FILE_SIZE) {
      alert("File size must be below 2 MB.");
      return false;
    }

    return true;
  };

  const handleUpload = async (event) => {
    const files = Array.from(event.target.files || []);
    event.target.value = "";

    if (!files.length) return;

    setIsUploading(true);

    for (const file of files) {
      if (!validateFile(file)) continue;

      try {
        const dataUrl = await new Promise((resolve, reject) => {
          const reader = new FileReader();

          reader.onload = () => resolve(reader.result);
          reader.onerror = reject;

          reader.readAsDataURL(file);
        });

        const report = {
          id: crypto.randomUUID(),
          name: file.name,
          category: "Other",
          date: new Date().toISOString().slice(0, 10),
          type: file.type,
          size: file.size,
          dataUrl,
          notes: "",
          manual: false,
          ownerId: "self",
          createdAt: new Date().toISOString()
        };

        const saved = addReport(report);

        if (!saved) {
          alert("Storage is full. Please remove an old report and try again.");
          break;
        }
      } catch (error) {
        console.error(error);
        alert(`Unable to upload ${file.name}.`);
      }
    }

    refreshReports();
    setIsUploading(false);
  };

  const handleManualSave = (event) => {
    event.preventDefault();

    if (!manualData.name.trim()) {
      alert("Please enter a report name.");
      return;
    }

    const report = {
      id: crypto.randomUUID(),
      name: manualData.name.trim(),
      category: manualData.category,
      date: manualData.date,
      type: "manual",
      size: 0,
      dataUrl: null,
      notes: manualData.notes.trim(),
      manual: true,
      ownerId: "self",
      createdAt: new Date().toISOString()
    };

    const saved = addReport(report);

    if (!saved) {
      alert("Unable to save this record.");
      return;
    }

    setManualData({
      name: "",
      category: "Blood Test",
      date: new Date().toISOString().slice(0, 10),
      notes: ""
    });

    setShowManualForm(false);
    refreshReports();
  };

  const renameReport = (report) => {
    const newName = window.prompt("Enter report name:", report.name);

    if (!newName || !newName.trim()) return;

    updateReport(report.id, { name: newName.trim() });
    refreshReports();
  };

  const changeOwner = (reportId, ownerId) => {
    updateReport(reportId, { ownerId });
    refreshReports();
  };

  const handleDelete = (report) => {
    const confirmed = window.confirm(`Delete "${report.name}"?`);

    if (!confirmed) return;

    deleteReport(report.id);

    if (selectedReport?.id === report.id) {
      setSelectedReport(null);
      setShowPreview(false);
    }

    if (activeReport?.id === report.id) {
      setActiveReport(null);
    }

    refreshReports();
  };

  const downloadReport = (report) => {
    if (!report.dataUrl) {
      alert("This is a manual record. There is no file to download.");
      return;
    }

    const link = document.createElement("a");
    link.href = report.dataUrl;
    link.download = report.name;

    document.body.appendChild(link);
    link.click();
    link.remove();
  };

  const openPreview = (report) => {
    setSelectedReport(report);
    setShowPreview(true);
  };

  const openReportChat = (report) => {
    if (report.manual || !report.dataUrl) {
      alert("AI analysis is available for uploaded PDF and image reports only.");
      return;
    }

    setActiveReport(report);
    setAttachedFile(null);
    setMessage("");

    setMessages([
      {
        role: "ai",
        text: `I've selected "${report.name}". What would you like me to explain about this report?`
      }
    ]);

    setChatOpen(true);
  };

  const openGeneralChat = () => {
    setActiveReport(null);
    setAttachedFile(null);
    setMessage("");

    setMessages([
      {
        role: "ai",
        text: "Hello! Upload your medical report using the + button and ask me questions about it."
      }
    ]);

    setChatOpen(true);
  };

  // Select a PDF/image directly inside AI chat
  const handleChatFileChange = (event) => {
    const file = event.target.files?.[0];
    event.target.value = "";

    if (!file) return;

    if (!validateFile(file)) return;

    setAttachedFile(file);
  };

  // AI assistant: accepts either a newly attached file or an existing report
  const sendMessage = async (event) => {
    event.preventDefault();

    const question = message.trim();

    if ((!question && !attachedFile) || isAnalyzing) return;

    if (!attachedFile && (!activeReport || !activeReport.dataUrl)) {
      setMessages(prev => [
        ...prev,
        {
          role: "user",
          text: question || "Please analyze my report."
        },
        {
          role: "ai",
          text: "Please attach a PDF/image using the + button or select an existing uploaded report first."
        }
      ]);

      setMessage("");
      return;
    }

    const fileToAnalyze = attachedFile;

    setMessages(prev => [
      ...prev,
      {
        role: "user",
        text: question || "Please analyze this report."
      },
      ...(fileToAnalyze
        ? [{
            role: "user",
            text: `📎 Attached: ${fileToAnalyze.name}`
          }]
        : [])
    ]);

    setMessage("");
    setIsAnalyzing(true);

    try {
      let file;

      if (fileToAnalyze) {
        file = fileToAnalyze;
      } else {
        const response = await fetch(activeReport.dataUrl);

        if (!response.ok) {
          throw new Error("Unable to read selected report.");
        }

        const blob = await response.blob();

        file = new File(
          [blob],
          activeReport.name,
          { type: activeReport.type || blob.type }
        );
      }

      const formData = new FormData();

      formData.append("report", file);
      formData.append(
        "question",
        question || "Please explain this medical report in simple language."
      );
      formData.append("language", language);

      const result = await fetch(
        "http://localhost:5000/api/reports/analyze",
        {
          method: "POST",
          body: formData
        }
      );

      const data = await result.json();

      if (!result.ok || !data.success) {
        throw new Error(data.message || "Unable to analyze report.");
      }

      setMessages(prev => [
        ...prev,
        {
          role: "ai",
          text: data.answer || "No explanation was returned."
        }
      ]);

      if (fileToAnalyze) {
        setAttachedFile(null);
      }
    } catch (error) {
      console.error("MEDORA AI error:", error);

      setMessages(prev => [
        ...prev,
        {
          role: "ai",
          text: error.message === "Failed to fetch"
            ? "I couldn't connect to the MEDORA AI server. Please check that your backend is running on localhost:5000 and the report analysis endpoint is configured."
            : error.message || "Something went wrong while analyzing the report."
        }
      ]);
    } finally {
      setIsAnalyzing(false);
    }
  };

  const filteredReports = reports.filter(report => {
    const matchesSearch =
      report.name.toLowerCase().includes(search.toLowerCase());

    const matchesCategory =
      category === "All" || report.category === category;

    return matchesSearch && matchesCategory;
  });

  const formatDate = (date) => {
    if (!date) return "Date not added";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric"
    });
  };

  const formatSize = (size) => {
    if (!size) return "Manual record";
    return `${(size / 1024).toFixed(0)} KB`;
  };

  const totalReports = reports.length;
  const uploadedReports = reports.filter(report => !report.manual).length;
  const manualReports = reports.filter(report => report.manual).length;

  return (
    <div className="reports-page">

      {/* HEADER */}
      <div className="reports-header">
        <div>
          <span className="reports-eyebrow">
            MEDORA / HEALTH RECORDS
          </span>

          <h1>Medical Reports</h1>

          <p>
            Keep your medical reports organized and easy to access.
          </p>
        </div>

        <label className="reports-upload-btn">
          <Upload size={18} />
          {isUploading ? "Uploading..." : "Upload Report"}

          <input
            type="file"
            accept=".pdf,image/*"
            multiple
            onChange={handleUpload}
            disabled={isUploading}
          />
        </label>
      </div>

      {/* AI BANNER */}
      <div className="reports-ai-banner">
        <div className="reports-ai-icon">
          <Bot size={30} />
        </div>

        <div className="reports-ai-content">
          <span>MEDORA AI ASSISTANT</span>
          <h2>Understand your reports better.</h2>

          <p>
            Get simple explanations of uploaded reports with the AI assistant.
          </p>
        </div>

        <button
          className="reports-ai-button"
          onClick={openGeneralChat}
        >
          <Sparkles size={17} />
          Ask AI
          <ArrowRight size={16} />
        </button>
      </div>

      {/* STATS */}
      <div className="reports-stats">
        <div className="reports-stat-card">
          <div className="reports-stat-icon">
            <FileText />
          </div>
          <div>
            <strong>{totalReports}</strong>
            <span>Total Records</span>
          </div>
        </div>

        <div className="reports-stat-card">
          <div className="reports-stat-icon">
            <FileImage />
          </div>
          <div>
            <strong>{uploadedReports}</strong>
            <span>Uploaded Reports</span>
          </div>
        </div>

        <div className="reports-stat-card">
          <div className="reports-stat-icon">
            <FolderOpen />
          </div>
          <div>
            <strong>{manualReports}</strong>
            <span>Manual Records</span>
          </div>
        </div>
      </div>

      {/* REPORT LIST */}
      <section className="reports-section">
        <div className="reports-section-heading">
          <div>
            <h2>Your Health Records</h2>
            <p>All your saved medical records in one place.</p>
          </div>

          <button
            className="reports-manual-btn"
            onClick={() => setShowManualForm(true)}
          >
            <Plus size={17} />
            Add Manually
          </button>
        </div>

        <div className="reports-toolbar">
          <div className="reports-search">
            <Search size={18} />
            <input
              placeholder="Search reports..."
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
          </div>

          <div className="reports-filter">
            <Filter size={17} />
            <select
              value={category}
              onChange={e => setCategory(e.target.value)}
            >
              <option value="All">All Categories</option>
              {categories.map(item => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </div>
        </div>

        {filteredReports.length ? (
          <div className="reports-grid">
            {filteredReports.map(report => (
              <div className="report-card" key={report.id}>
                <div className="report-card-top">
                  <div className="report-file-icon">
                    {report.manual
                      ? <FileText size={24} />
                      : report.type?.startsWith("image/")
                        ? <FileImage size={24} />
                        : <File size={24} />
                    }
                  </div>

                  <button
                    className="report-delete"
                    title="Delete report"
                    onClick={() => handleDelete(report)}
                  >
                    <Trash2 size={17} />
                  </button>
                </div>

                <div className="report-card-info">
                  <h3>{report.name}</h3>
                  <span className="report-category">
                    {report.category || "Other"}
                  </span>
                </div>

                <div className="report-card-meta">
                  <span>
                    <CalendarDays size={14} />
                    {formatDate(report.date)}
                  </span>

                  <span>
                    <FileText size={14} />
                    {formatSize(report.size)}
                  </span>
                </div>

                <div className="report-owner">
                  <UserRound size={15} />
                  <select
                    value={report.ownerId || "self"}
                    onChange={e =>
                      changeOwner(report.id, e.target.value)
                    }
                    aria-label="Assign report to profile"
                  >
                    {ownerOptions.map(option => (
                      <option key={option.id} value={option.id}>
                        {option.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="report-card-actions">
                  <button onClick={() => renameReport(report)}>
                    <Pencil size={15} />
                    Rename
                  </button>

                  <button onClick={() => openPreview(report)}>
                    <Eye size={15} />
                    View
                  </button>

                  {!report.manual && (
                    <button onClick={() => downloadReport(report)}>
                      <Download size={15} />
                    </button>
                  )}
                </div>

                {!report.manual && (
                  <button
                    className="report-explain-btn"
                    onClick={() => openReportChat(report)}
                  >
                    <Sparkles size={16} />
                    Explain with AI
                  </button>
                )}
              </div>
            ))}
          </div>
        ) : (
          <div className="reports-empty">
            <div>
              <FolderOpen size={38} />
            </div>

            <h3>No reports found</h3>
            <p>
              Upload a medical report or add a record manually to get started.
            </p>

            <button onClick={() => setShowManualForm(true)}>
              <Plus size={17} />
              Add a Record
            </button>
          </div>
        )}
      </section>

      {/* MANUAL RECORD FORM */}
      {showManualForm && (
        <div className="reports-modal-overlay">
          <div className="reports-modal">
            <div className="reports-modal-heading">
              <div>
                <span>NEW HEALTH RECORD</span>
                <h2>Add Medical Record</h2>
              </div>

              <button onClick={() => setShowManualForm(false)}>
                <X />
              </button>
            </div>

            <form onSubmit={handleManualSave}>
              <label>Report Name</label>
              <input
                required
                placeholder="e.g. Complete Blood Count"
                value={manualData.name}
                onChange={e =>
                  setManualData(prev => ({
                    ...prev,
                    name: e.target.value
                  }))
                }
              />

              <label>Category</label>
              <select
                value={manualData.category}
                onChange={e =>
                  setManualData(prev => ({
                    ...prev,
                    category: e.target.value
                  }))
                }
              >
                {categories.map(item => (
                  <option key={item}>{item}</option>
                ))}
              </select>

              <label>Report Date</label>
              <input
                type="date"
                value={manualData.date}
                onChange={e =>
                  setManualData(prev => ({
                    ...prev,
                    date: e.target.value
                  }))
                }
              />

              <label>Notes / Results</label>
              <textarea
                rows="4"
                placeholder="Add report details or observations..."
                value={manualData.notes}
                onChange={e =>
                  setManualData(prev => ({
                    ...prev,
                    notes: e.target.value
                  }))
                }
              />

              <div className="reports-modal-actions">
                <button
                  type="button"
                  className="reports-cancel-btn"
                  onClick={() => setShowManualForm(false)}
                >
                  Cancel
                </button>

                <button type="submit" className="reports-save-btn">
                  Save Record
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* REPORT PREVIEW */}
      {showPreview && selectedReport && (
        <div className="reports-modal-overlay">
          <div className="reports-modal reports-preview-modal">
            <div className="reports-modal-heading">
              <div>
                <span>REPORT DETAILS</span>
                <h2>{selectedReport.name}</h2>
              </div>

              <button onClick={() => setShowPreview(false)}>
                <X />
              </button>
            </div>

            <div className="report-preview-details">
              <p><strong>Category:</strong> {selectedReport.category}</p>
              <p><strong>Date:</strong> {formatDate(selectedReport.date)}</p>
              <p><strong>Profile:</strong> {getOwnerName(selectedReport.ownerId)}</p>
            </div>

            {selectedReport.manual ? (
              <div className="report-manual-notes">
                <h3>Notes / Results</h3>
                <p>{selectedReport.notes || "No notes added."}</p>
              </div>
            ) : selectedReport.type?.startsWith("image/") ? (
              <img
                className="report-preview-image"
                src={selectedReport.dataUrl}
                alt={selectedReport.name}
              />
            ) : (
              <iframe
                className="report-preview-pdf"
                src={selectedReport.dataUrl}
                title={selectedReport.name}
              />
            )}

            {!selectedReport.manual && (
              <button
                className="reports-save-btn"
                onClick={() => downloadReport(selectedReport)}
              >
                <Download size={16} />
                Download Report
              </button>
            )}
          </div>
        </div>
      )}

      {/* AI CHAT */}
      {chatOpen && (
        <div className="reports-chat-overlay">
          <div className="reports-chat-window">

            <div className="reports-chat-header">
              <div className="reports-chat-avatar">
                <Bot size={23} />
              </div>

              <div>
                <h3>MEDORA AI</h3>
                <span>
                  {activeReport?.name || "Health Assistant"}
                </span>
              </div>

              <button
                onClick={() => {
                  setChatOpen(false);
                  setAttachedFile(null);
                }}
              >
                <X />
              </button>
            </div>

            <div
              className="reports-chat-messages"
              ref={chatMessagesRef}
            >
              {messages.map((item, index) => (
                <div
                  key={index}
                  className={`reports-chat-message ${item.role}`}
                >
                  {item.text}
                </div>
              ))}

              {isAnalyzing && (
                <div className="reports-chat-message ai">
                  <RefreshCw size={15} />
                  Analyzing report...
                </div>
              )}
            </div>

            <p className="reports-chat-note">
              AI explanations are informational and are not a medical diagnosis.
            </p>

            {/* CHAT INPUT + ATTACHMENT */}
            <form
              className="reports-chat-input"
              onSubmit={sendMessage}
            >
              <input
                ref={chatFileInputRef}
                type="file"
                accept=".pdf,image/*"
                hidden
                onChange={handleChatFileChange}
              />

              <button
                type="button"
                className="reports-attach-btn"
                title="Attach PDF or image"
                disabled={isAnalyzing}
                onClick={() => chatFileInputRef.current?.click()}
              >
                <Plus size={21} />
              </button>

              <input
                placeholder="Ask about your report..."
                value={message}
                onChange={e => setMessage(e.target.value)}
                disabled={isAnalyzing}
              />

              <button
                type="submit"
                disabled={isAnalyzing || (!message.trim() && !attachedFile)}
              >
                <Send size={18} />
              </button>
            </form>

            {attachedFile && (
              <div className="reports-attached-file">
                <Paperclip size={14} />
                <span>{attachedFile.name}</span>

                <button
                  type="button"
                  title="Remove attachment"
                  onClick={() => setAttachedFile(null)}
                  disabled={isAnalyzing}
                >
                  <X size={14} />
                </button>
              </div>
            )}

          </div>
        </div>
      )}

    </div>
  );
};

export default MedicalReports;
