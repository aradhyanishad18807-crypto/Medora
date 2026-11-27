
import { useEffect, useState } from "react";
import {
  FileText,
  Pill,
  UserRound,
  FolderOpen,
  Plus,
  Trash2,
  Pencil,
  X,
  Save
} from "lucide-react";

import {
  getReports,
  addReport,
  deleteReport
} from "../utils/reportStorage";

import "./MyProfile.css";

const PROFILE_MEDICINE_KEY = "medora_profile_medicines";

const emptyProfile = {
  name: "",
  age: "",
  phone: "",
  bloodGroup: "",
  gender: "",
  dob: "",
  email: "",
  address: "",
  disease: "",
  symptoms: "",
  photo: ""
};

const todayKey = () => {
  const date = new Date();
  const localDate = new Date(
    date.getTime() - date.getTimezoneOffset() * 60000
  );
  return localDate.toISOString().split("T")[0];
};

const makeId = () =>
  `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

const readProfileMedicines = () => {
  try {
    const saved = JSON.parse(
      localStorage.getItem(PROFILE_MEDICINE_KEY) || "[]"
    );
    return Array.isArray(saved) ? saved : [];
  } catch {
    return [];
  }
};

function MyProfile() {
  const [profile, setProfile] = useState(() => {
    try {
      const saved = JSON.parse(
        localStorage.getItem("medoraProfile") || "{}"
      );
      return { ...emptyProfile, ...saved };
    } catch {
      return { ...emptyProfile };
    }
  });

  const [editing, setEditing] = useState(false);
  const [reports, setReports] = useState([]);
  const [medicines, setMedicines] = useState([]);

  const [showReportForm, setShowReportForm] = useState(false);
  const [showMedicineForm, setShowMedicineForm] = useState(false);
  const [editingMedicineId, setEditingMedicineId] = useState(null);
  const [reportFile, setReportFile] = useState(null);

  const [reportForm, setReportForm] = useState({
    name: "",
    category: "Other",
    date: todayKey()
  });

  const [medicineForm, setMedicineForm] = useState({
    name: "",
    dose: "",
    frequency: "Daily",
    time: "08:00"
  });

  const refreshData = () => {
    const savedReports = getReports();

    setReports(
      savedReports.filter(
        (report) => (report.ownerId || "self") === "self"
      )
    );

    setMedicines(readProfileMedicines());
  };

  useEffect(() => {
    refreshData();

    window.addEventListener("focus", refreshData);
    window.addEventListener("storage", refreshData);
    window.addEventListener("medora-reports-updated", refreshData);
    window.addEventListener(
      "medora-profile-medicines-updated",
      refreshData
    );

    return () => {
      window.removeEventListener("focus", refreshData);
      window.removeEventListener("storage", refreshData);
      window.removeEventListener("medora-reports-updated", refreshData);
      window.removeEventListener(
        "medora-profile-medicines-updated",
        refreshData
      );
    };
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setProfile((prev) => ({
      ...prev,
      [name]: value
    }));
  };

  const handlePhoto = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      alert("Please select an image.");
      return;
    }

    const reader = new FileReader();

    reader.onload = () => {
      setProfile((prev) => ({
        ...prev,
        photo: reader.result
      }));
    };

    reader.readAsDataURL(file);
  };

  const handleSave = () => {
    localStorage.setItem("medoraProfile", JSON.stringify(profile));
    setEditing(false);
    alert("Profile updated successfully!");
  };

  const handleCancel = () => {
    try {
      const saved = JSON.parse(
        localStorage.getItem("medoraProfile") || "{}"
      );
      setProfile({ ...emptyProfile, ...saved });
    } catch {
      setProfile({ ...emptyProfile });
    }

    setEditing(false);
  };

  const fields = [
    ["age", "Age"],
    ["phone", "Phone Number"],
    ["bloodGroup", "Blood Group"],
    ["gender", "Gender"],
    ["dob", "Date of Birth"],
    ["email", "Email"],
    ["address", "Address"]
  ];

  // REPORT UPLOAD: IMAGE / PDF + NAME
  const handleAddReport = (e) => {
    e.preventDefault();

    if (!reportForm.name.trim()) {
      alert("Please enter report name.");
      return;
    }

    if (!reportFile) {
      alert("Please select a report photo or PDF.");
      return;
    }

    const allowedTypes = [
      "image/jpeg",
      "image/png",
      "application/pdf"
    ];

    if (!allowedTypes.includes(reportFile.type)) {
      alert("Only JPG, PNG and PDF files are allowed.");
      return;
    }

    const reader = new FileReader();

    reader.onload = () => {
      const success = addReport({
        id: makeId(),
        name: reportForm.name.trim(),
        category: reportForm.category,
        date: reportForm.date,
        type: reportFile.type,
        size: reportFile.size,
        dataUrl: reader.result,
        manual: false,
        ownerId: "self",
        createdAt: new Date().toISOString()
      });

      if (success) {
        setReportForm({
          name: "",
          category: "Other",
          date: todayKey()
        });

        setReportFile(null);
        setShowReportForm(false);
        refreshData();
      } else {
        alert("Unable to save report. Storage may be full.");
      }
    };

    reader.onerror = () => {
      alert("Unable to read the selected file.");
    };

    reader.readAsDataURL(reportFile);
  };

  const handleDeleteReport = (id) => {
    if (!window.confirm("Delete this medical report?")) return;

    deleteReport(id);
    refreshData();
  };

  // PROFILE MEDICINES: COMPLETELY SEPARATE FROM TRACKER
  const saveProfileMedicines = (updated) => {
    try {
      localStorage.setItem(
        PROFILE_MEDICINE_KEY,
        JSON.stringify(updated)
      );

      setMedicines(updated);

      window.dispatchEvent(
        new Event("medora-profile-medicines-updated")
      );
    } catch {
      alert("Unable to save medicine.");
    }
  };

  const openAddMedicine = () => {
    setEditingMedicineId(null);

    setMedicineForm({
      name: "",
      dose: "",
      frequency: "Daily",
      time: "08:00"
    });

    setShowMedicineForm(true);
  };

  const openEditMedicine = (medicine) => {
    setEditingMedicineId(medicine.id);

    setMedicineForm({
      name: medicine.name || "",
      dose: medicine.dose || "",
      frequency: medicine.frequency || "Daily",
      time: medicine.time || medicine.times?.[0] || "08:00"
    });

    setShowMedicineForm(true);
  };

  const handleMedicineSubmit = (e) => {
    e.preventDefault();

    if (!medicineForm.name.trim()) {
      alert("Please enter medicine name.");
      return;
    }

    const current = readProfileMedicines();

    let updated;

    if (editingMedicineId) {
      updated = current.map((medicine) =>
        medicine.id === editingMedicineId
          ? {
              ...medicine,
              name: medicineForm.name.trim(),
              dose: medicineForm.dose.trim(),
              frequency: medicineForm.frequency,
              time: medicineForm.time,
              times: [medicineForm.time]
            }
          : medicine
      );
    } else {
      updated = [
        ...current,
        {
          id: makeId(),
          name: medicineForm.name.trim(),
          dose: medicineForm.dose.trim(),
          frequency: medicineForm.frequency,
          time: medicineForm.time,
          times: [medicineForm.time],
          profileId: "self",
          dateAdded: todayKey()
        }
      ];
    }

    saveProfileMedicines(updated);
    setShowMedicineForm(false);
    setEditingMedicineId(null);
  };

  const handleDeleteMedicine = (id) => {
    if (!window.confirm("Remove this medicine from this profile?")) {
      return;
    }

    const updated = readProfileMedicines().filter(
      (medicine) => medicine.id !== id
    );

    saveProfileMedicines(updated);
  };

  const inputStyle = {
    width: "100%",
    padding: "10px",
    border: "1px solid #D5DFD3",
    borderRadius: "9px",
    background: "#FFFCF6",
    color: "#563B2D",
    outline: "none",
    boxSizing: "border-box"
  };

  const actionStyle = {
    display: "flex",
    gap: "8px",
    alignItems: "center",
    flexWrap: "wrap"
  };

  return (
    <div className="my-profile">

      {/* HEADING */}
      <div className="profile-heading">
        <div>
          <h2>My Profile</h2>
          <p>Manage your personal and medical information</p>
        </div>
      </div>

      {/* PERSONAL PROFILE */}
      <div className="profile-card">

        <div className="profile-photo-section">
          <div className="profile-avatar">
            {profile.photo ? (
              <img
                src={profile.photo}
                alt="Profile"
                style={{
                  width: "100%",
                  height: "100%",
                  objectFit: "cover",
                  borderRadius: "50%"
                }}
              />
            ) : (
              <UserRound size={42} />
            )}
          </div>

          <div>
            <h3>{profile.name || "Your Name"}</h3>
            <p>Personal Profile</p>

            {editing && (
              <label style={{ cursor: "pointer", color: "#557F60" }}>
                Change Photo
                <input
                  type="file"
                  accept="image/*"
                  onChange={handlePhoto}
                  hidden
                />
              </label>
            )}
          </div>
        </div>

        {/* PERSONAL INFORMATION */}
        <div className="profile-section">
          <h3>Personal Information</h3>

          <div className="profile-grid">

            <div className="profile-field">
              <label>Full Name</label>

              {editing ? (
                <input
                  style={inputStyle}
                  name="name"
                  value={profile.name || ""}
                  onChange={handleChange}
                  placeholder="Enter full name"
                />
              ) : (
                <p>{profile.name || "Not added"}</p>
              )}
            </div>

            {fields.map(([key, label]) => (
              <div className="profile-field" key={key}>
                <label>{label}</label>

                {editing ? (
                  <input
                    style={inputStyle}
                    name={key}
                    type={key === "dob" ? "date" : "text"}
                    value={profile[key] || ""}
                    onChange={handleChange}
                    placeholder={`Enter ${label}`}
                  />
                ) : (
                  <p>{profile[key] || "Not added"}</p>
                )}
              </div>
            ))}

          </div>
        </div>

        {/* MEDICAL INFORMATION */}
        <div className="profile-section">
          <h3>Medical Information</h3>

          <div className="profile-grid">

            <div className="profile-field">
              <label>Medical Conditions</label>

              {editing ? (
                <input
                  style={inputStyle}
                  name="disease"
                  value={profile.disease || ""}
                  onChange={handleChange}
                  placeholder="Enter medical conditions"
                />
              ) : (
                <p>{profile.disease || "Not added"}</p>
              )}
            </div>

            <div className="profile-field">
              <label>Symptoms / Allergies</label>

              {editing ? (
                <input
                  style={inputStyle}
                  name="symptoms"
                  value={profile.symptoms || ""}
                  onChange={handleChange}
                  placeholder="Enter symptoms or allergies"
                />
              ) : (
                <p>{profile.symptoms || "Not added"}</p>
              )}
            </div>

          </div>
        </div>

        {/* PROFILE ACTIONS */}
        <div className="profile-actions">
          {editing ? (
            <>
              <button type="button" onClick={handleSave}>
                <Save size={16} /> Save Changes
              </button>

              <button
                type="button"
                className="cancel-btn"
                onClick={handleCancel}
              >
                <X size={16} /> Cancel
              </button>
            </>
          ) : (
            <button
              type="button"
              onClick={() => setEditing(true)}
            >
              <Pencil size={16} /> Edit Profile
            </button>
          )}
        </div>

      </div>

      {/* MEDICAL REPORTS */}
      <div className="profile-records-section">

        <div style={actionStyle}>
          <div>
            <h3>
              <FileText size={19} /> Medical Reports
            </h3>

            <p className="profile-records-subtitle">
              Your personal medical reports
            </p>
          </div>

          <button
            type="button"
            onClick={() => setShowReportForm(!showReportForm)}
          >
            <Plus size={16} /> Add Report
          </button>
        </div>

        {showReportForm && (
          <form
            onSubmit={handleAddReport}
            className="profile-add-form"
            style={{
              display: "grid",
              gap: "10px",
              margin: "15px 0"
            }}
          >
            <input
              style={inputStyle}
              placeholder="Enter report name"
              value={reportForm.name}
              onChange={(e) =>
                setReportForm({
                  ...reportForm,
                  name: e.target.value
                })
              }
            />

            <select
              style={inputStyle}
              value={reportForm.category}
              onChange={(e) =>
                setReportForm({
                  ...reportForm,
                  category: e.target.value
                })
              }
            >
              <option>Other</option>
              <option>Blood Test</option>
              <option>Prescription</option>
              <option>X-Ray</option>
              <option>MRI / CT Scan</option>
              <option>Discharge Summary</option>
            </select>

            <input
              style={inputStyle}
              type="date"
              value={reportForm.date}
              onChange={(e) =>
                setReportForm({
                  ...reportForm,
                  date: e.target.value
                })
              }
            />

            <input
              style={inputStyle}
              type="file"
              accept=".jpg,.jpeg,.png,.pdf"
              onChange={(e) =>
                setReportFile(e.target.files?.[0] || null)
              }
            />

            {reportFile && (
              <p style={{ fontSize: "13px", color: "#557F60" }}>
                Selected: {reportFile.name}
              </p>
            )}

            <div style={actionStyle}>
              <button type="submit">Save Report</button>

              <button
                type="button"
                className="cancel-btn"
                onClick={() => {
                  setShowReportForm(false);
                  setReportFile(null);
                }}
              >
                Cancel
              </button>
            </div>
          </form>
        )}

        <div className="profile-records-grid">
          {reports.length > 0 ? (
            reports.map((report) => (
              <div className="profile-record-item" key={report.id}>

                <div className="profile-record-icon">
                  <FileText size={22} />
                </div>

                <div style={{ flex: 1, minWidth: 0 }}>
                  <h4>{report.name || "Medical Report"}</h4>

                  <p>{report.category || "Medical Report"}</p>

                  <small>{report.date || ""}</small>

                  {report.dataUrl && (
                    <div style={{ marginTop: "10px" }}>
                      {report.type?.startsWith("image/") ? (
                        <a
                          href={report.dataUrl}
                          target="_blank"
                          rel="noreferrer"
                        >
                          <img
                            src={report.dataUrl}
                            alt={report.name}
                            style={{
                              width: "90px",
                              height: "75px",
                              objectFit: "cover",
                              borderRadius: "8px"
                            }}
                          />
                        </a>
                      ) : (
                        <a
                          href={report.dataUrl}
                          target="_blank"
                          rel="noreferrer"
                        >
                          View PDF
                        </a>
                      )}
                    </div>
                  )}
                </div>

                {report.dataUrl && (
                  <a
                    href={report.dataUrl}
                    download={report.name}
                    title="Download report"
                  >
                    <FileText size={17} />
                  </a>
                )}

                <button
                  type="button"
                  onClick={() => handleDeleteReport(report.id)}
                  title="Delete report"
                >
                  <Trash2 size={17} />
                </button>

              </div>
            ))
          ) : (
            <div className="profile-record-empty">
              <FolderOpen size={30} />
              <p>No medical reports added yet.</p>
            </div>
          )}
        </div>

      </div>

      {/* MY MEDICINES - SEPARATE PROFILE RECORD */}
      <div className="profile-records-section">

        <div style={actionStyle}>
          <div>
            <h3>
              <Pill size={19} /> My Medicines
            </h3>

            <p className="profile-records-subtitle">
              Medicines taken by this profile
            </p>
          </div>

          <button
            type="button"
            onClick={openAddMedicine}
          >
            <Plus size={16} /> Add Medicine
          </button>
        </div>

        {showMedicineForm && (
          <form
            onSubmit={handleMedicineSubmit}
            className="profile-add-form"
            style={{
              display: "grid",
              gap: "10px",
              margin: "15px 0"
            }}
          >
            <input
              style={inputStyle}
              placeholder="Medicine name"
              value={medicineForm.name}
              onChange={(e) =>
                setMedicineForm({
                  ...medicineForm,
                  name: e.target.value
                })
              }
            />

            <input
              style={inputStyle}
              placeholder="Dose"
              value={medicineForm.dose}
              onChange={(e) =>
                setMedicineForm({
                  ...medicineForm,
                  dose: e.target.value
                })
              }
            />

            <select
              style={inputStyle}
              value={medicineForm.frequency}
              onChange={(e) =>
                setMedicineForm({
                  ...medicineForm,
                  frequency: e.target.value
                })
              }
            >
              <option>Daily</option>
              <option>Weekly</option>
              <option>As Needed</option>
            </select>

            <input
              style={inputStyle}
              type="time"
              value={medicineForm.time}
              onChange={(e) =>
                setMedicineForm({
                  ...medicineForm,
                  time: e.target.value
                })
              }
            />

            <div style={actionStyle}>
              <button type="submit">
                {editingMedicineId
                  ? "Update Medicine"
                  : "Save Medicine"}
              </button>

              <button
                type="button"
                className="cancel-btn"
                onClick={() => {
                  setShowMedicineForm(false);
                  setEditingMedicineId(null);
                }}
              >
                Cancel
              </button>
            </div>
          </form>
        )}

        <div className="profile-records-grid">
          {medicines.length > 0 ? (
            medicines.map((medicine) => (
              <div
                className="profile-record-item"
                key={medicine.id}
              >
                <div className="profile-record-icon">
                  <Pill size={22} />
                </div>

                <div style={{ flex: 1, minWidth: 0 }}>
                  <h4>
                    {medicine.name || medicine.medicineName}
                  </h4>

                  <p>
                    {medicine.dose ||
                      medicine.dosage ||
                      "Dose not added"}
                  </p>

                  <small>
                    {medicine.frequency || "Daily"} ·{" "}
                    {medicine.time ||
                      medicine.times?.[0] ||
                      "Time not added"}
                  </small>
                </div>

                <div style={actionStyle}>
                  <button
                    type="button"
                    onClick={() => openEditMedicine(medicine)}
                    title="Edit medicine"
                  >
                    <Pencil size={16} />
                  </button>

                  <button
                    type="button"
                    onClick={() => handleDeleteMedicine(medicine.id)}
                    title="Remove from profile"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
            ))
          ) : (
            <div className="profile-record-empty">
              <Pill size={30} />
              <p>No medicines added to this profile yet.</p>
            </div>
          )}
        </div>

      </div>

    </div>
  );
}

export default MyProfile;
