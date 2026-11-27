
import { useState } from "react";
import "./MyProfile.css";

function MyProfile() {
  const [profile, setProfile] = useState({
    name: "Your Name",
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
  });

  const [editing, setEditing] = useState(false);

  const handleChange = (e) => {
    setProfile({ ...profile, [e.target.name]: e.target.value });
  };

  const handlePhoto = (e) => {
    const file = e.target.files[0];
    if (file) {
      setProfile({
        ...profile,
        photo: URL.createObjectURL(file)
      });
    }
  };

  const handleSave = () => {
    localStorage.setItem("medoraProfile", JSON.stringify(profile));
    setEditing(false);
  };

  const fields = [
    ["name", "Full Name"],
    ["age", "Age"],
    ["phone", "Phone Number"],
    ["bloodGroup", "Blood Group"],
    ["gender", "Gender"],
    ["dob", "Date of Birth"],
    ["email", "Email"],
    ["address", "Address"]
  ];

  return (
    <div className="my-profile">

      <div className="profile-heading">
        <h2>My Profile</h2>
        <p>Manage your personal information</p>
      </div>

      <div className="profile-card">

        <div className="profile-photo-section">
          <img
            src={profile.photo || "https://via.placeholder.com/100"}
            alt="Profile"
            className="profile-avatar"
          />

          {editing && (
            <label className="photo-upload">
              Change Photo
              <input type="file" accept="image/*"
                onChange={handlePhoto} hidden />
            </label>
          )}

          <div>
            <h3>{profile.name || "Your Name"}</h3>
            <p>MEDORA Member</p>
          </div>
        </div>

        <div className="profile-section">
          <h3>Personal Information</h3>

          <div className="profile-grid">
            {fields.map(([key, label]) => (
              <div className="profile-field" key={key}>
                <label>{label}</label>

                {editing ? (
                  <input
                    name={key}
                    type={key === "dob" ? "date" : "text"}
                    value={profile[key]}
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

        <div className="profile-section">
          <h3>Medical Information</h3>

          <div className="profile-grid">
            <div className="profile-field">
              <label>Selected Disease</label>
              {editing ? (
                <input name="disease" value={profile.disease}
                  onChange={handleChange}
                  placeholder="Enter selected disease" />
              ) : (
                <p>{profile.disease || "None selected"}</p>
              )}
            </div>

            {profile.disease && (
              <div className="profile-field">
                <label>Symptoms</label>
                {editing ? (
                  <textarea name="symptoms"
                    value={profile.symptoms}
                    onChange={handleChange}
                    placeholder="Enter symptoms" />
                ) : (
                  <p>{profile.symptoms || "Not added"}</p>
                )}
              </div>
            )}
          </div>
        </div>

        <div className="profile-actions">
          {editing ? (
            <>
              <button onClick={handleSave}>Save Changes</button>
              <button className="cancel-btn"
                onClick={() => setEditing(false)}>
                Cancel
              </button>
            </>
          ) : (
            <button onClick={() => setEditing(true)}>
              Edit Profile
            </button>
          )}
        </div>

      </div>
    </div>
  );
}

export default MyProfile;
