
import { useState, useRef, useEffect } from "react";
import {
  Pill, Clock, Camera, Mic, Square, Type,
  ListChecks, Plus, CheckCircle2, Trash2, ImagePlus, Bell
} from "lucide-react";
const SOUNDS = {
  pop: "/sounds/pop.mp3",
  bell: "/sounds/bell.mp3",
  chime: "/sounds/chime.mp3",
};
export default function RemindersTab({
  language = "English",
  reminders = [],
  setReminders,
  toggleTaken
}) {
  const hindi = language === "Hindi";

  const words = {
    title: hindi ? "दवा रिमाइंडर" : "Medicine Reminders",
    subtitle: hindi
      ? "अपनी दवाइयों का समय याद रखें।"
      : "Never miss your medicines on time.",
    option: hindi ? "निर्देश" : "Options",
    photo: hindi ? "फोटो" : "Photo",
    text: hindi ? "लिखित नोट" : "Text Note",
    voice: hindi ? "आवाज़" : "Voice",
    medicine: hindi ? "दवा का नाम" : "Medicine Name",
    medicinePlaceholder: hindi
      ? "जैसे पैरासिटामोल"
      : "e.g. Paracetamol",
    time: hindi ? "दवा लेने का समय" : "Medicine Time",
    instruction: hindi ? "निर्देश चुनें" : "Select Instruction",
    before: hindi ? "खाने से पहले" : "Before Meal",
    after: hindi ? "खाने के बाद" : "After Meal",
    empty: hindi ? "खाली पेट" : "Empty Stomach",
    sleep: hindi ? "सोने से पहले" : "Before Sleep",
    upload: hindi
      ? "दवा या पर्चे की फोटो अपलोड करें"
      : "Upload medicine or prescription photo",
    changePhoto: hindi ? "फोटो बदलें" : "Change Photo",
    notePlaceholder: hindi
      ? "दवा से जुड़ा नोट लिखें"
      : "Write your medicine instructions",
    record: hindi ? "आवाज़ रिकॉर्ड करें" : "Record Voice Reminder",
    stop: hindi ? "रिकॉर्डिंग रोकें" : "Stop Recording",
    recorded: hindi ? "रिकॉर्डिंग तैयार है" : "Recording is ready",
    save: hindi ? "रिमाइंडर सेव करें" : "Save Reminder",
    saved: hindi ? "सेव किए गए रिमाइंडर" : "Saved Reminders",
    taken: hindi ? "ले ली गई" : "Taken",
    pending: hindi ? "बाकी है" : "Pending",
    emptyList: hindi
      ? "अभी कोई रिमाइंडर नहीं है।"
      : "No reminders added yet.",
    emptyHint: hindi
      ? "अपनी पहली दवा का रिमाइंडर बनाएँ।"
      : "Add your first medicine reminder.",
    required: hindi
      ? "कृपया दवा का नाम लिखें।"
      : "Please enter the medicine name.",
    noteRequired: hindi
      ? "कृपया निर्देश लिखें।"
      : "Please enter your instruction.",
    voiceRequired: hindi
      ? "पहले आवाज़ रिकॉर्ड करें।"
      : "Please record a voice reminder first.",
    photoAttached: hindi ? "फोटो जोड़ी गई" : "Photo attached",
    photoReminder: hindi ? "फोटो रिमाइंडर" : "Photo reminder",
    voiceInstruction: hindi
      ? "आवाज़ का निर्देश रिकॉर्ड किया गया"
      : "Voice instruction recorded",
    medicineDose: hindi ? "दवा की खुराक" : "Medicine Dose",
    delete: hindi ? "हटाएँ" : "Delete",
    microphoneError: hindi
      ? "माइक्रोफ़ोन उपलब्ध नहीं है या अनुमति नहीं मिली।"
      : "Microphone unavailable or permission denied.",
    optionType: hindi ? "निर्देश" : "Options",
    photoType: hindi ? "फोटो" : "Photo",
    textType: hindi ? "लिखित नोट" : "Text",
    voiceType: hindi ? "आवाज़" : "Voice",
    photoAlt: hindi ? "दवा की फोटो" : "Medicine photo",
  };

  const [remMode, setRemMode] = useState("option");
  const [remTitle, setRemTitle] = useState("");
  const [remTime, setRemTime] = useState("08:00");
  const [remOptionFood, setRemOptionFood] = useState("after");
  const [remTextNote, setRemTextNote] = useState("");
  const [remPhoto, setRemPhoto] = useState(null);

  const [isRecording, setIsRecording] = useState(false);
  const [audioUrl, setAudioUrl] = useState(null);
  const [error, setError] = useState("");

  const mediaRecorderRef = useRef(null);
  const audioChunksRef = useRef([]);
  const streamRef = useRef(null);
  const photoInputRef = useRef(null);
const [alarm, setAlarm] = useState(null);
const firedRef = useRef(new Set());
const remindersRef = useRef(reminders);

useEffect(() => { remindersRef.current = reminders; }, [reminders]);

const fireAlarm = (r) => {
  setAlarm(r);
  const key = localStorage.getItem("medoraSound") || "pop";
  const a = new Audio(r.audio || SOUNDS[key] || SOUNDS.pop); // voice reminder ho to wahi bajegi
  a.play().catch(() => {});
  if ("Notification" in window && Notification.permission === "granted") {
    new Notification("Medora 💊 " + r.title, { body: r.detail });
  }
};

const enableAlerts = async () => {
  if ("Notification" in window && Notification.permission === "default") {
    await Notification.requestPermission();
  }
  const a = new Audio(SOUNDS.pop);   // browser ki autoplay lock kholne ke liye
  a.volume = 0;
  a.play().then(() => a.pause()).catch(() => {});
};

useEffect(() => {
  const tick = () => {
    const now = new Date();
    const hhmm = now.toTimeString().slice(0, 5);   // "14:30"
    const today = now.toDateString();
    remindersRef.current.forEach((r) => {
      const key = r.id + today;
      if (r.time === hhmm && !r.taken && !firedRef.current.has(key)) {
        firedRef.current.add(key);
        fireAlarm(r);
      }
    });
  };
  const t = setInterval(tick, 5000);
  return () => clearInterval(t);
}, []);
  const instructions = [
    { id: "before", label: words.before },
    { id: "after", label: words.after },
    { id: "empty", label: words.empty },
    { id: "sleep", label: words.sleep },
  ];

  const typeLabels = {
    Option: words.optionType,
    Photo: words.photoType,
    Text: words.textType,
    Voice: words.voiceType,
  };

  useEffect(() => {
  return () => {
    streamRef.current?.getTracks().forEach(t => t.stop());
  };
}, []);

  const startRecording = async () => {
    try {
      if (!navigator.mediaDevices?.getUserMedia) {
        throw new Error("Microphone unavailable");
      }

      const stream = await navigator.mediaDevices.getUserMedia({
        audio: true
      });

      streamRef.current = stream;
      const recorder = new MediaRecorder(stream);

      mediaRecorderRef.current = recorder;
      audioChunksRef.current = [];

      recorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          audioChunksRef.current.push(event.data);
        }
      };

      recorder.onstop = () => {
        const blob = new Blob(audioChunksRef.current, {
          type: recorder.mimeType || "audio/webm"
        });

        const url = URL.createObjectURL(blob);
        setAudioUrl(url);

        stream.getTracks().forEach(track => track.stop());
        streamRef.current = null;
      };

      recorder.start();
      setIsRecording(true);
      setError("");
    } catch {
      setError(words.microphoneError);
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current?.state === "recording") {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
    }
  };

  const handlePhoto = (event) => {
    const file = event.target.files?.[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) return;

    if (remPhoto) URL.revokeObjectURL(remPhoto);

    setRemPhoto(URL.createObjectURL(file));
    setError("");
  };

  const handleAddReminder = (event) => {
    event.preventDefault();
    enableAlerts();   // Save click = user gesture, isse permission aur sound unlock ho jaate hain
    setError("");

    if (!remTitle.trim()) {
      setError(words.required);
      return;
    }

    if (remMode === "text" && !remTextNote.trim()) {
      setError(words.noteRequired);
      return;
    }

    if (remMode === "photo" && !remPhoto) {
      setError(words.upload);
      return;
    }

    if (remMode === "voice" && !audioUrl) {
      setError(words.voiceRequired);
      return;
    }

    let detail = "";
    let type = "Option";

    if (remMode === "option") {
      type = "Option";
      detail = instructions.find(
        item => item.id === remOptionFood
      )?.label || words.after;
    }

    if (remMode === "photo") {
      type = "Photo";
      detail = words.photoAttached;
    }

    if (remMode === "text") {
      type = "Text";
      detail = remTextNote.trim();
    }

    if (remMode === "voice") {
      type = "Voice";
      detail = words.voiceInstruction;
    }

    const newItem = {
      id: Date.now(),
      title: remTitle.trim(),
      time: remTime,
      type,
      detail,
      photo: remMode === "photo" ? remPhoto : null,
      audio: remMode === "voice" ? audioUrl : null,
      taken: false,
    };

    setReminders(previous => [newItem, ...previous]);

    setRemTitle("");
    setRemTextNote("");
    setRemPhoto(null);
    setAudioUrl(null);
    setRemTime("08:00");
    setRemOptionFood("after");

    if (photoInputRef.current) {
      photoInputRef.current.value = "";
    }
  };

  const deleteReminder = (id) => {
    setReminders(previous => previous.filter(item => item.id !== id));
  };

  return (
    <div className="section-stack">
      <button
  type="button"
  className="primary-btn"
  onClick={() => {
    enableAlerts();
    fireAlarm({ id: 0, title: "Test Dawa", detail: "After Meal", time: "now", audio: null });
  }}
>
  🔔 Test Alarm
</button>
      {alarm && (
  <div style={{
    position: "fixed", inset: 0, background: "rgba(0,0,0,.5)",
    display: "flex", alignItems: "center", justifyContent: "center", zIndex: 9999
  }}>
    <div style={{ background: "#fff", padding: 28, borderRadius: 16, textAlign: "center", minWidth: 280 }}>
      <Bell size={36} />
      <h3>💊 {alarm.title}</h3>
      <p>{alarm.detail} • {alarm.time}</p>
      <button className="primary-btn" onClick={() => { toggleTaken(alarm.id); setAlarm(null); }}>
        {words.taken}
      </button>
      <button className="primary-btn" style={{ marginLeft: 8 }} onClick={() => setAlarm(null)}>
        OK
      </button>
    </div>
  </div>
)}

      {/* Create Reminder */}
      <div className="card-box">

        <div className="card-header">
          <div>
            <h3>{words.title}</h3>
            <p className="muted-text">{words.subtitle}</p>
          </div>
          <div className="form-heading-icon">
            <Pill size={22} />
          </div>
        </div>

        {/* Reminder Modes */}
        <div className="mode-tabs">

          {[
            { id: "option", icon: ListChecks, label: words.option },
            { id: "photo", icon: Camera, label: words.photo },
            { id: "text", icon: Type, label: words.text },
            { id: "voice", icon: Mic, label: words.voice },
          ].map(({ id, icon: Icon, label }) => (
            <button
              key={id}
              type="button"
              className={`mode-btn ${remMode === id ? "active" : ""}`}
              onClick={() => {
                setRemMode(id);
                setError("");
              }}
            >
              <Icon size={17} />
              {label}
            </button>
          ))}

        </div>

        <form onSubmit={handleAddReminder} className="rem-form">

          <div className="form-row">

            <div className="input-group">
              <label>{words.medicine}</label>

              <div className="input-wrapper">
                <Pill size={18} />

                <input
                  type="text"
                  placeholder={words.medicinePlaceholder}
                  value={remTitle}
                  onChange={e => setRemTitle(e.target.value)}
                />
              </div>
            </div>

            <div className="input-group">
              <label>{words.time}</label>

              <div className="input-wrapper">
                <Clock size={18} />

                <input
                  type="time"
                  value={remTime}
                  onChange={e => setRemTime(e.target.value)}
                />
              </div>
            </div>

          </div>

          {/* Option Mode */}
          {remMode === "option" && (
            <div className="mode-panel">

              <label>{words.instruction}</label>

              <div className="chip-group">
                {instructions.map(item => (
                  <button
                    key={item.id}
                    type="button"
                    className={`chip ${
                      remOptionFood === item.id ? "selected" : ""
                    }`}
                    onClick={() => setRemOptionFood(item.id)}
                  >
                    {item.label}
                  </button>
                ))}
              </div>

            </div>
          )}

          {/* Photo Mode */}
          {remMode === "photo" && (
            <div className="mode-panel">

              <input
                ref={photoInputRef}
                type="file"
                accept="image/*"
                hidden
                onChange={handlePhoto}
              />

              <button
                type="button"
                className="upload-box"
                onClick={() => photoInputRef.current?.click()}
              >
                <ImagePlus size={25} />
                <span>
                  {remPhoto ? words.changePhoto : words.upload}
                </span>
              </button>

              {remPhoto && (
                <img
                  src={remPhoto}
                  alt={words.photoAlt}
                  className="preview-thumb"
                />
              )}

            </div>
          )}

          {/* Text Mode */}
          {remMode === "text" && (
            <div className="mode-panel">

              <div className="input-wrapper">
                <Type size={18} />

                <input
                  type="text"
                  placeholder={words.notePlaceholder}
                  value={remTextNote}
                  onChange={e => setRemTextNote(e.target.value)}
                />
              </div>

            </div>
          )}

          {/* Voice Mode */}
          {remMode === "voice" && (
            <div className="mode-panel voice-box">

              {!isRecording ? (
                <button
                  type="button"
                  className="voice-rec-btn"
                  onClick={startRecording}
                >
                  <Mic size={18} />
                  {words.record}
                </button>
              ) : (
                <button
                  type="button"
                  className="voice-rec-btn recording"
                  onClick={stopRecording}
                >
                  <Square size={18} />
                  {words.stop}
                </button>
              )}

              {audioUrl && (
                <div className="recording-preview">
                  <p>{words.recorded}</p>
                  <audio
                    controls
                    src={audioUrl}
                    className="audio-player"
                  />
                </div>
              )}

            </div>
          )}

          {error && (
            <p className="auth-error" role="alert">
              {error}
            </p>
          )}

          <button type="submit" className="primary-btn">
            <Plus size={18} />
            {words.save}
          </button>

        </form>
      </div>

      {/* Saved Reminders */}
      <div className="card-box">

        <div className="card-header">
          <div>
            <h3>
              {words.saved} ({reminders.length})
            </h3>
          </div>
        </div>

        <div className="list-stack">

          {reminders.length === 0 ? (
            <div className="empty-state">
              <div className="empty-sticker">💊</div>
              <h4>{words.emptyList}</h4>
              <p>{words.emptyHint}</p>
            </div>
          ) : (

            reminders.map(item => (
              <div
                key={item.id}
                className={`med-row ${item.taken ? "medicine-taken" : ""}`}
              >

                <button
                  type="button"
                  className="med-left med-check-btn"
                  onClick={() => toggleTaken(item.id)}
                  aria-label={item.taken ? words.pending : words.taken}
                >
                  <CheckCircle2
                    size={22}
                    className={
                      item.taken ? "checked-icon" : "unchecked-icon"
                    }
                  />

                  <div>
                    <h4>{item.title}</h4>
                    <p>{item.detail}</p>

                    {item.photo && (
                      <img
                        src={item.photo}
                        alt={words.photoAlt}
                        className="mini-img"
                      />
                    )}

                    {item.audio && (
                      <audio
                        controls
                        src={item.audio}
                        className="mini-audio"
                      />
                    )}
                  </div>
                </button>

                <div className="med-right">

                  <span className="mode-pill">
                    {typeLabels[item.type] || item.type}
                  </span>

                  <span className="time-pill">
                    <Clock size={14} />
                    {item.time}
                  </span>

                  <span className="medicine-status">
                    {item.taken ? words.taken : words.pending}
                  </span>

                  <button
                    type="button"
                    className="icon-del"
                    onClick={() => deleteReminder(item.id)}
                    aria-label={words.delete}
                    title={words.delete}
                  >
                    <Trash2 size={16} />
                  </button>

                </div>

              </div>
            ))

          )}

        </div>
      </div>

    </div>
  );
}
