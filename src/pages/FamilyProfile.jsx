
import React, { useEffect, useState } from "react";

import {
  Users, UserRound, Camera, Pencil, Check, X,
  FileText, Pill, Plus, Trash2, ArrowLeft,
  FolderOpen, MoveRight, Upload, Download,
  Eye, CalendarDays
} from "lucide-react";

import "./FamilyProfile.css";

import {
  getReports,
  updateReport,
  deleteReport
} from "../utils/reportStorage";

const initialMembers = [
  { id: "member1", name: "Member 1", photo: "", age: "", relation: "" },
  { id: "member2", name: "Member 2", photo: "", age: "", relation: "" }
];

const defaultData = {
  members: initialMembers,
  files: [],
  medicines: []
};

export default function FamilyProfile() {
  const [data, setData] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem("medora-family"));

      return saved
        ? { ...defaultData, ...saved }
        : defaultData;
    } catch {
      return defaultData;
    }
  });

  const [reports, setReports] = useState(() => getReports());

  const [selectedMember, setSelectedMember] = useState(null);
  const [editingName, setEditingName] = useState(null);
  const [newName, setNewName] = useState("");

  const [showMedicineForm, setShowMedicineForm] = useState(false);
  const [medicineName, setMedicineName] = useState("");
  const [medicineDose, setMedicineDose] = useState("");
  const [medicineTime, setMedicineTime] = useState("Morning");

  const [activeTab, setActiveTab] = useState("overview");

  useEffect(() => {
    localStorage.setItem("medora-family", JSON.stringify(data));
  }, [data]);

  useEffect(() => {
    const refreshReports = () => {
      setReports(getReports());
    };

    window.addEventListener(
      "medora-reports-updated",
      refreshReports
    );

    window.addEventListener("storage", refreshReports);
    window.addEventListener("focus", refreshReports);

    return () => {
      window.removeEventListener(
        "medora-reports-updated",
        refreshReports
      );

      window.removeEventListener("storage", refreshReports);
      window.removeEventListener("focus", refreshReports);
    };
  }, []);

  const updateMember = (id, changes) => {
    setData(prev => ({
      ...prev,
      members: prev.members.map(member =>
        member.id === id
          ? { ...member, ...changes }
          : member
      )
    }));
  };

  const saveName = (member) => {
    if (newName.trim()) {
      updateMember(member.id, {
        name: newName.trim()
      });

      setSelectedMember(prev =>
        prev?.id === member.id
          ? { ...prev, name: newName.trim() }
          : prev
      );
    }

    setEditingName(null);
  };

  const uploadPhoto = (event, member) => {
    const file = event.target.files?.[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) {
      alert("Please select an image.");
      return;
    }

    if (file.size > 2 * 1024 * 1024) {
      alert("Please select an image below 2 MB.");
      return;
    }

    const reader = new FileReader();

    reader.onload = () => {
      updateMember(member.id, {
        photo: reader.result
      });

      setSelectedMember(prev =>
        prev?.id === member.id
          ? { ...prev, photo: reader.result }
          : prev
      );
    };

    reader.readAsDataURL(file);
    event.target.value = "";
  };

  // Existing family file upload is preserved.
  // These older entries contain metadata only.

  const addFiles = (event, ownerId) => {
    const uploaded = Array.from(event.target.files || []);

    if (!uploaded.length) return;

    const newFiles = uploaded.map(file => ({
      id: crypto.randomUUID(),
      name: file.name,
      type: file.type || "File",
      size: file.size,
      ownerId,
      date: new Date().toLocaleDateString()
    }));

    setData(prev => ({
      ...prev,
      files: [...prev.files, ...newFiles]
    }));

    event.target.value = "";
  };

  const addMedicine = (ownerId) => {
    if (!medicineName.trim()) return;

    setData(prev => ({
      ...prev,
      medicines: [
        ...prev.medicines,
        {
          id: crypto.randomUUID(),
          name: medicineName.trim(),
          dose: medicineDose.trim(),
          time: medicineTime,
          ownerId
        }
      ]
    }));

    setMedicineName("");
    setMedicineDose("");
    setMedicineTime("Morning");
    setShowMedicineForm(false);
  };

  const moveItem = (type, itemId, ownerId) => {
    setData(prev => ({
      ...prev,
      [type]: prev[type].map(item =>
        item.id === itemId
          ? { ...item, ownerId }
          : item
      )
    }));
  };

  const deleteItem = (type, itemId) => {
    setData(prev => ({
      ...prev,
      [type]: prev[type].filter(item =>
        item.id !== itemId
      )
    }));
  };

  const getOwnerName = (ownerId) => {
    if (ownerId === "self") return "My Profile";

    return data.members.find(member =>
      member.id === ownerId
    )?.name || "Unknown";
  };

  const ownerOptions = [
    { id: "self", name: "My Profile" },
    ...data.members.map(member => ({
      id: member.id,
      name: member.name
    }))
  ];

  const currentFiles = selectedMember
    ? data.files.filter(file =>
        file.ownerId === selectedMember.id
      )
    : [];

  const currentReports = selectedMember
    ? reports.filter(report =>
        report.ownerId === selectedMember.id
      )
    : [];

  const currentMedicines = selectedMember
    ? data.medicines.filter(med =>
        med.ownerId === selectedMember.id
      )
    : [];

  const changeReportOwner = (reportId, ownerId) => {
    updateReport(reportId, { ownerId });
    setReports(getReports());
  };

  const removeReport = (report) => {
    if (!window.confirm(`Delete "${report.name}"?`)) return;

    deleteReport(report.id);
    setReports(getReports());
  };

  const downloadReport = (report) => {
    if (!report.dataUrl) return;

    const link = document.createElement("a");

    link.href = report.dataUrl;
    link.download = report.name;

    document.body.appendChild(link);
    link.click();
    link.remove();
  };

  const viewReport = (report) => {
    if (!report.dataUrl) {
      alert(report.notes || "This is a manual record.");
      return;
    }

    const newWindow = window.open();

    if (!newWindow) {
      alert("Please allow pop-ups to view this report.");
      return;
    }

    newWindow.document.write(`
      <html>
        <head>
          <title>${report.name}</title>
        </head>
        <body style="margin:0;background:#f2f8f2;">
          ${
            report.type?.startsWith("image/")
              ? `<img src="${report.dataUrl}" style="display:block;max-width:100%;max-height:100vh;margin:auto;object-fit:contain;" />`
              : `<iframe src="${report.dataUrl}" style="width:100%;height:100vh;border:0;"></iframe>`
          }
        </body>
      </html>
    `);

    newWindow.document.close();
  };

  const formatReportDate = (date) => {
    if (!date) return "Date not added";

    return new Date(date).toLocaleDateString("en-IN");
  };

  return (
    <div className="family-page">

      {!selectedMember ? (
        <>
          <div className="family-heading">
            <div>
              <span className="family-eyebrow">
                MEDORA / FAMILY
              </span>

              <h1>Family Profile</h1>

              <p>
                Manage your family members, medical files and medicines in one place.
              </p>
            </div>

            <div className="family-heading-icon">
              <Users size={25} />
            </div>
          </div>

          <div className="family-welcome">
            <div>
              <span>Your Family Space</span>
              <h2>Health records, together.</h2>

              <p>
                Keep every family member's medical information organized.
              </p>
            </div>

            <div className="family-welcome-icon">
              <Users size={54} />
            </div>
          </div>

          <div className="family-section-heading">
            <div>
              <h2>Family Members</h2>
              <p>Choose a member to view their profile.</p>
            </div>

            <span className="family-count">
              {data.members.length} Members
            </span>
          </div>

          <div className="family-member-grid">

            {data.members.map((member, index) => (
              <div
                className="family-member-card"
                key={member.id}
              >

                <div className="family-card-top">
                  <span className="family-member-number">
                    MEMBER {String(index + 1).padStart(2, "0")}
                  </span>

                  <span className="family-online-dot" />
                </div>

                <div className="family-avatar">
                  {member.photo ? (
                    <img
                      src={member.photo}
                      alt={member.name}
                    />
                  ) : (
                    <UserRound size={39} />
                  )}

                  <label className="family-camera">
                    <Camera size={15} />

                    <input
                      type="file"
                      accept="image/*"
                      onChange={e => uploadPhoto(e, member)}
                    />
                  </label>
                </div>

                {editingName === member.id ? (
                  <div className="family-name-edit">
                    <input
                      value={newName}
                      onChange={e => setNewName(e.target.value)}
                      onKeyDown={e =>
                        e.key === "Enter" && saveName(member)
                      }
                      autoFocus
                    />

                    <button onClick={() => saveName(member)}>
                      <Check size={17} />
                    </button>

                    <button onClick={() => setEditingName(null)}>
                      <X size={17} />
                    </button>
                  </div>
                ) : (
                  <div className="family-member-name">
                    <h3>{member.name}</h3>

                    <button
                      title="Edit name"
                      onClick={() => {
                        setEditingName(member.id);
                        setNewName(member.name);
                      }}
                    >
                      <Pencil size={15} />
                    </button>
                  </div>
                )}

                <p className="family-member-relation">
                  {member.relation || "Family Member"}
                </p>

                <div className="family-card-stats">
                  <div>
                    <FileText size={17} />

                    <strong>
                      {data.files.filter(f =>
                        f.ownerId === member.id
                      ).length +
                      reports.filter(r =>
                        r.ownerId === member.id
                      ).length}
                    </strong>

                    <span>Files</span>
                  </div>

                  <div>
                    <Pill size={17} />

                    <strong>
                      {data.medicines.filter(m =>
                        m.ownerId === member.id
                      ).length}
                    </strong>

                    <span>Medicines</span>
                  </div>
                </div>

                <button
                  className="family-open-button"
                  onClick={() => {
                    setSelectedMember(member);
                    setActiveTab("overview");
                  }}
                >
                  View Profile <MoveRight size={17} />
                </button>

              </div>
            ))}

          </div>

          <div className="family-organize-card">
            <div className="family-organize-icon">
              <FolderOpen size={25} />
            </div>

            <div>
              <h3>Organize your medical records</h3>

              <p>
                Assign uploaded reports and medicines to the correct family
                member or keep them under My Profile.
              </p>
            </div>
          </div>
        </>
      ) : (
        <>
          <button
            className="family-back-button"
            onClick={() => setSelectedMember(null)}
          >
            <ArrowLeft size={18} />
            Back to Family
          </button>

          <div className="family-profile-header">

            <div className="family-profile-avatar">
              {selectedMember.photo ? (
                <img
                  src={selectedMember.photo}
                  alt={selectedMember.name}
                />
              ) : (
                <UserRound size={45} />
              )}
            </div>

            <div className="family-profile-info">
              <span>FAMILY MEMBER PROFILE</span>

              <h1>{selectedMember.name}</h1>

              <p>
                {selectedMember.relation || "Family Member"}
              </p>
            </div>

            <label className="family-change-photo">
              <Camera size={16} />
              Change Photo

              <input
                type="file"
                accept="image/*"
                onChange={e => uploadPhoto(e, selectedMember)}
              />
            </label>

          </div>

          <div className="family-profile-tabs">

            {["overview", "files", "medicines"].map(tab => (
              <button
                key={tab}
                className={activeTab === tab ? "active" : ""}
                onClick={() => setActiveTab(tab)}
              >
                {tab === "overview"
                  ? "Overview"
                  : tab === "files"
                    ? "Medical Files"
                    : "Medicines"}
              </button>
            ))}

          </div>

          {/* OVERVIEW */}

          {activeTab === "overview" && (
            <div className="family-overview-grid">

              <div className="family-overview-card">
                <FileText size={23} />

                <strong>
                  {currentFiles.length + currentReports.length}
                </strong>

                <span>Medical Files</span>
              </div>

              <div className="family-overview-card">
                <Pill size={23} />

                <strong>{currentMedicines.length}</strong>

                <span>Medicines</span>
              </div>

              <div className="family-details-card">
                <h3>Profile Details</h3>

                <label>Member Name</label>

                <input
                  value={selectedMember.name}
                  onChange={e => {
                    updateMember(selectedMember.id, {
                      name: e.target.value
                    });

                    setSelectedMember(prev => ({
                      ...prev,
                      name: e.target.value
                    }));
                  }}
                />

                <label>Age</label>

                <input
                  placeholder="Enter age"
                  value={selectedMember.age || ""}
                  onChange={e => {
                    updateMember(selectedMember.id, {
                      age: e.target.value
                    });

                    setSelectedMember(prev => ({
                      ...prev,
                      age: e.target.value
                    }));
                  }}
                />

                <label>Relationship</label>

                <input
                  placeholder="e.g. Mother, Father, Sister"
                  value={selectedMember.relation || ""}
                  onChange={e => {
                    updateMember(selectedMember.id, {
                      relation: e.target.value
                    });

                    setSelectedMember(prev => ({
                      ...prev,
                      relation: e.target.value
                    }));
                  }}
                />

              </div>
            </div>
          )}

          {/* MEDICAL FILES */}

          {activeTab === "files" && (
            <div className="family-content-card">

              <div className="family-content-heading">
                <div>
                  <h2>Medical Files</h2>

                  <p>
                    Reports and documents assigned to {selectedMember.name}.
                  </p>
                </div>

                <label className="family-primary-button">
                  <Upload size={17} />
                  Upload Files

                  <input
                    type="file"
                    multiple
                    onChange={e => addFiles(e, selectedMember.id)}
                  />
                </label>
              </div>

              {/* REPORTS UPLOADED THROUGH MEDICAL REPORTS */}

              {currentReports.map(report => (
                <div
                  className="family-item-row"
                  key={report.id}
                >
                  <FileText size={22} />

                  <div className="family-item-info">
                    <strong>{report.name}</strong>

                    <span>
                      {report.category} · {formatReportDate(report.date)}
                    </span>
                  </div>

                  <select
                    value={report.ownerId || "self"}
                    onChange={e =>
                      changeReportOwner(report.id, e.target.value)
                    }
                  >
                    {ownerOptions.map(option => (
                      <option
                        key={option.id}
                        value={option.id}
                      >
                        {option.name}
                      </option>
                    ))}
                  </select>

                  <button
                    title="View report"
                    onClick={() => viewReport(report)}
                  >
                    <Eye size={17} />
                  </button>

                  {report.dataUrl && (
                    <button
                      title="Download report"
                      onClick={() => downloadReport(report)}
                    >
                      <Download size={17} />
                    </button>
                  )}

                  <button
                    title="Delete report"
                    onClick={() => removeReport(report)}
                  >
                    <Trash2 size={17} />
                  </button>
                </div>
              ))}

              {/* EXISTING FAMILY FILES */}

              {currentFiles.map(file => (
                <div
                  className="family-item-row"
                  key={file.id}
                >
                  <FileText size={22} />

                  <div className="family-item-info">
                    <strong>{file.name}</strong>
                    <span>{file.date}</span>
                  </div>

                  <select
                    value={file.ownerId}
                    onChange={e =>
                      moveItem("files", file.id, e.target.value)
                    }
                  >
                    {ownerOptions.map(option => (
                      <option
                        key={option.id}
                        value={option.id}
                      >
                        {option.name}
                      </option>
                    ))}
                  </select>

                  <button
                    onClick={() => deleteItem("files", file.id)}
                  >
                    <Trash2 size={17} />
                  </button>
                </div>
              ))}

              {!currentFiles.length && !currentReports.length && (
                <div className="family-empty">
                  <FolderOpen size={38} />

                  <h3>No medical files yet</h3>

                  <p>
                    Upload a report or assign one from Medical Reports.
                  </p>
                </div>
              )}

            </div>
          )}

          {/* MEDICINES */}

          {activeTab === "medicines" && (
            <div className="family-content-card">

              <div className="family-content-heading">
                <div>
                  <h2>Medicines</h2>

                  <p>
                    Manage medicines assigned to {selectedMember.name}.
                  </p>
                </div>

                <button
                  className="family-primary-button"
                  onClick={() =>
                    setShowMedicineForm(!showMedicineForm)
                  }
                >
                  <Plus size={17} />
                  Add Medicine
                </button>
              </div>

              {showMedicineForm && (
                <div className="family-medicine-form">

                  <input
                    placeholder="Medicine name"
                    value={medicineName}
                    onChange={e => setMedicineName(e.target.value)}
                  />

                  <input
                    placeholder="Dosage (e.g. 1 tablet)"
                    value={medicineDose}
                    onChange={e => setMedicineDose(e.target.value)}
                  />

                  <select
                    value={medicineTime}
                    onChange={e => setMedicineTime(e.target.value)}
                  >
                    <option>Morning</option>
                    <option>Afternoon</option>
                    <option>Evening</option>
                    <option>Night</option>
                  </select>

                  <button
                    className="family-primary-button"
                    onClick={() => addMedicine(selectedMember.id)}
                  >
                    Save Medicine
                  </button>

                </div>
              )}

              {currentMedicines.length ? (
                currentMedicines.map(med => (
                  <div
                    className="family-item-row"
                    key={med.id}
                  >
                    <Pill size={22} />

                    <div className="family-item-info">
                      <strong>{med.name}</strong>

                      <span>
                        {med.dose || "Dosage not added"} · {med.time}
                      </span>
                    </div>

                    <select
                      value={med.ownerId}
                      onChange={e =>
                        moveItem("medicines", med.id, e.target.value)
                      }
                    >
                      {ownerOptions.map(option => (
                        <option
                          key={option.id}
                          value={option.id}
                        >
                          {option.name}
                        </option>
                      ))}
                    </select>

                    <button
                      onClick={() => deleteItem("medicines", med.id)}
                    >
                      <Trash2 size={17} />
                    </button>
                  </div>
                ))
              ) : (
                <div className="family-empty">
                  <Pill size={38} />

                  <h3>No medicines added</h3>

                  <p>
                    Add a medicine to maintain this member's list.
                  </p>
                </div>
              )}

            </div>
          )}

        </>
      )}

    </div>
  );
}
