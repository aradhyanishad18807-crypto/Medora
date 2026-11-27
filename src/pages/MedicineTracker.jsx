import { useEffect, useMemo, useState } from "react";
import {
  Pill, Plus, Mic, Clock, CalendarDays, CheckCircle2, Trash2,
  Pencil, X, History, Volume2, Upload, FileText, ChevronLeft,
  ChevronRight, Sparkles, ImagePlus, Bell, Check, CircleAlert,
  Play, ListChecks
} from "lucide-react";
import "./MedicineTracker.css";

const STORE = "medora_dashboard_medicines";

const todayKey = () => {
  const d = new Date();
  const offset = d.getTimezoneOffset();
  return new Date(d.getTime() - offset * 60000).toISOString().slice(0, 10);
};

const makeId = () =>
  `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

const safeRead = () => {
  try {
    const data = JSON.parse(localStorage.getItem(STORE) || "[]");
    return Array.isArray(data) ? data : [];
  } catch {
    return [];
  }
};

const periodTimes = {
  Morning: ["08:00", "09:30", "10:30", "11:00"],
  Noon: ["12:00", "13:00", "14:00", "15:00"],
  Evening: ["17:00", "18:00", "19:00", "20:00"],
  Night: ["20:00", "21:00", "22:00", "23:00"]
};

const durationOptions = [
  { label: "1 day", days: 1 },
  { label: "2 days", days: 2 },
  { label: "1 week", days: 7 },
  { label: "1 month", days: 30 }
];

const soundOptions = [
  { id: "bell", name: "Gentle Bell" },
  { id: "chime", name: "Soft Chime" },
  { id: "alarm", name: "Classic Alarm" },
  { id: "digital", name: "Digital Reminder" },
  { id: "melody", name: "Soft Melody" }
];

const emptyDraft = () => ({
  name: "",
  dose: "",
  period: "Morning",
  times: ["08:00"],
  doseCount: "1",
  duration: "7 days",
  customDuration: "",
  photo: "",
  note: "",
  frequency: "Daily"
});

const formatTime = (time) => {
  if (!time) return "--";
  const [h, m] = time.split(":").map(Number);
  const suffix = h >= 12 ? "PM" : "AM";
  return `${h % 12 || 12}:${String(m).padStart(2, "0")} ${suffix}`;
};

const NOTIFIED_STORE = "medora_notified_reminders";

const getNotifiedReminders = () => {
  try {
    return JSON.parse(localStorage.getItem(NOTIFIED_STORE) || "[]");
  } catch {
    return [];
  }
};

const isWeeklyReminderDay = (startDate, currentDate) => {
  if (!startDate) return true;

  const start = new Date(`${startDate}T00:00:00`);
  const current = new Date(`${currentDate}T00:00:00`);

  const difference = Math.floor(
    (current - start) / 86400000
  );

  return difference >= 0 && difference % 7 === 0;
};

// Convert custom duration into days.
const normalizeDuration = (value) => {
  const match = String(value).trim().match(
    /^(\d+)\s*(day|days|din|week|weeks|hafta|month|months|mahina)?$/i
  );

  if (!match) return "";

  const amount = Number(match[1]);
  const unit = (match[2] || "days").toLowerCase();

  if (amount < 1 || amount > 3650) return "";

  let days = amount;

  if (/week|hafta/.test(unit)) days *= 7;
  if (/month|mahina/.test(unit)) days *= 30;

  return `${days} days`;
};

const calculateEndDate = (duration) => {
  const match = String(duration).match(/(\d+)/);
  if (!match) return "";

  const days = Number(match[1]);
  if (!days) return "";

  const date = new Date();
  date.setDate(date.getDate() + days - 1);

  const offset = date.getTimezoneOffset();
  return new Date(date.getTime() - offset * 60000)
    .toISOString()
    .slice(0, 10);
};

const readPhoto = (file) =>
  new Promise((resolve, reject) => {
    if (!file) return resolve("");

    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });

function parseVoiceText(raw) {
  const value = raw.toLowerCase();
  const result = emptyDraft();

  const timeMatches = [];
  const timeRegex =
    /(?:subah|morning|noon|dopahar|afternoon|shaam|evening|raat|night)?\s*(\d{1,2})(?::(\d{2}))?\s*(am|pm)?\s*(?:baje|bajey|o'clock)?/gi;

  let match;

  while ((match = timeRegex.exec(value)) !== null) {
    const phrase = match[0].trim();
    const number = Number(match[1]);
    const minute = Number(match[2] || 0);
    const suffix = match[3];

    const hasTimeWord =
      /baje|bajey|o'clock|am|pm|subah|morning|dopahar|noon|afternoon|shaam|evening|raat|night/.test(
        phrase
      );

    if (!hasTimeWord || number < 1 || number > 12 || minute > 59) {
      continue;
    }

    let hour = number;

    if (suffix === "pm" && hour < 12) hour += 12;
    if (suffix === "am" && hour === 12) hour = 0;

    if (!suffix) {
      if (/raat|night|shaam|evening/.test(phrase) && hour < 12) {
        hour += 12;
      }

      if (/subah|morning/.test(phrase) && hour === 12) {
        hour = 0;
      }
    }

    const time = `${String(hour).padStart(2, "0")}:${String(minute).padStart(2, "0")}`;

    if (!timeMatches.includes(time)) timeMatches.push(time);
  }

  if (timeMatches.length) {
    result.times = timeMatches;
    result.doseCount = String(timeMatches.length);
  }

  if (/raat|night/.test(value)) result.period = "Night";
  else if (/shaam|evening/.test(value)) result.period = "Evening";
  else if (/dopahar|noon|afternoon/.test(value)) result.period = "Noon";
  else if (/subah|morning/.test(value)) result.period = "Morning";

  if (/weekly|every week|hafte mein|haftay mein|har hafte/.test(value)) {
    result.frequency = "Weekly";
  }

  const durationMatch = value.match(
    /(\d+)\s*(day|days|din|week|weeks|hafta|month|months|mahina)/i
  );

  if (durationMatch) {
    const amount = Number(durationMatch[1]);
    const unit = durationMatch[2].toLowerCase();

    if (/week|hafta/.test(unit)) result.duration = `${amount * 7} days`;
    else if (/month|mahina/.test(unit)) result.duration = `${amount * 30} days`;
    else result.duration = `${amount} days`;
  } else if (/one week|ek hafta/.test(value)) {
    result.duration = "7 days";
  } else if (/one month|ek mahina/.test(value)) {
    result.duration = "30 days";
  } else if (/one day|ek din/.test(value)) {
    result.duration = "1 day";
  }

  const doseMatch = value.match(
    /(\d+(?:\.\d+)?)\s*(tablet|tablets|tab|tabs|ml|capsule|capsules|spoon|spoons)/
  );

  if (doseMatch) {
    result.dose = `${doseMatch[1]} ${doseMatch[2]}`;
  }

  const removeWords =
    /\b(take|medicine|medication|tablet|tablets|daily|every day|weekly|every week|roz|roj|subah|morning|noon|dopahar|afternoon|shaam|evening|raat|night|baje|bajey|at|on|for|please|reminder|remind me|mujhe|dawa|ki|ka|ko|lene|leni|hai|rozana|after food|before food)\b/gi;

  let name = raw
    .replace(removeWords, " ")
    .replace(/\d{1,2}(?::\d{2})?\s*(am|pm)?/gi, " ")
    .replace(/\d+(?:\.\d+)?\s*(tablet|tablets|tab|tabs|ml|capsule|capsules|spoon|spoons)/gi, " ")
    .replace(/[.,!?]/g, " ")
    .replace(/\s+/g, " ")
    .trim();

  if (name.length > 1) result.name = name;

  return result;
}

export default function MedicineTracker({ language = "English" }) {
  const hindi = language === "Hindi";

  const words = {
    title: hindi ? "मेडिसिन ट्रैकर" : "Medicine Tracker",
    subtitle: hindi ? "अपनी दवाइयों और रिमाइंडर को मैनेज करें" : "Manage your medicines and reminders",
    add: hindi ? "रिमाइंडर जोड़ें" : "Add Reminder",
    guided: hindi ? "गाइडेड रिमाइंडर" : "Guided Reminder",
    voice: hindi ? "वॉइस + फोटो रिमाइंडर" : "Voice + Photo Reminder",
    active: hindi ? "एक्टिव रिमाइंडर" : "Active Reminders",
    history: hindi ? "मेडिसिन हिस्ट्री" : "Medicine History",
    sound: hindi ? "रिमाइंडर साउंड" : "Reminder Sound",
    name: hindi ? "दवाई का नाम" : "Medicine Name",
    dose: hindi ? "डोज़ / मात्रा" : "Dose / Quantity",
    duration: hindi ? "कितने दिनों तक?" : "Duration",
    time: hindi ? "समय" : "Time",
    save: hindi ? "रिमाइंडर सेव करें" : "Save Reminder",
    cancel: hindi ? "कैंसिल" : "Cancel",
    next: hindi ? "आगे बढ़ें" : "Continue",
    back: hindi ? "पीछे" : "Back",
    edit: hindi ? "एडिट" : "Edit",
    delete: hindi ? "डिलीट" : "Delete",
    empty: hindi ? "अभी कोई रिमाइंडर नहीं है" : "No reminders added yet",
    listening: hindi ? "सुन रही हूँ..." : "Listening...",
    startVoice: hindi ? "बोलना शुरू करें" : "Start Speaking",
    note: hindi ? "नोट (वैकल्पिक)" : "Note (Optional)",
    photo: hindi ? "दवाई की फोटो (वैकल्पिक)" : "Medicine Photo (Optional)",
    fill: hindi ? "Fill this field!" : "Fill this field!",
    half: hindi ? "अधूरी जानकारी से रिमाइंडर सेट नहीं हो सकता!" : "Half information can't set reminder!",
    confirm: hindi ? "जानकारी चेक करके सेव करें" : "Review and confirm your details",
    taken: hindi ? "ले ली" : "Taken",
    preview: hindi ? "साउंड सुनें" : "Preview Sound",
    choose: hindi ? "चुनें" : "Select",
    upload: hindi ? "फोटो अपलोड करें" : "Upload Photo",
    daily: hindi ? "रोज़ाना" : "Daily",
    weekly: hindi ? "हर सप्ताह" : "Weekly",
    frequency: hindi ? "रिमाइंडर कितनी बार?" : "Repeat Frequency"
  };

  const [medicines, setMedicines] = useState(safeRead);
  const [method, setMethod] = useState("guided");
  const [showWizard, setShowWizard] = useState(false);
  const [step, setStep] = useState(0);
  const [draft, setDraft] = useState(emptyDraft);
  const [editingId, setEditingId] = useState(null);
  const [reviewOpen, setReviewOpen] = useState(false);
  const [message, setMessage] = useState("");
  const [voiceText, setVoiceText] = useState("");
  const [listening, setListening] = useState(false);
  const [sound, setSound] = useState("bell");
  const [customAudio, setCustomAudio] = useState("");
  const [customAudioName, setCustomAudioName] = useState("");
  const [playingSound, setPlayingSound] = useState(false);
  const [alarm, setAlarm] = useState(null);

  // Save medicines and notify Dashboard about changes.
  useEffect(() => {
    localStorage.setItem(STORE, JSON.stringify(medicines));
    window.dispatchEvent(new Event("medora-medicines-updated"));
  }, [medicines]);

// MEDORA automatic medicine reminder scheduler
useEffect(() => {
  const checkReminders = () => {
    

    const now = new Date();

    const currentDate = todayKey();

    const currentTime =
      `${String(now.getHours()).padStart(2, "0")}:` +
      `${String(now.getMinutes()).padStart(2, "0")}`;

    const notified = getNotifiedReminders();

    let updatedNotified = false;

    medicines.forEach((medicine) => {
      // Skip expired medicines
      if (medicine.endDate && medicine.endDate < currentDate) {
        return;
      }

      // Skip medicines that have not started
      if (medicine.startDate && medicine.startDate > currentDate) {
        return;
      }

      // Weekly schedule
      if (
        medicine.frequency === "Weekly" &&
        !isWeeklyReminderDay(medicine.startDate, currentDate)
      ) {
        return;
      }

      const times = medicine.times?.length
        ? medicine.times
        : [medicine.time];

      times.forEach((time) => {
        if (!time || time !== currentTime) return;
        try {
          new Notification("MEDORA - Medicine Reminder", {
            body: `Time to take ${medicine.name} (${medicine.dose}).`,
            icon: "/favicon.ico",
            tag: reminderKey
          });

          notified.push(reminderKey);
          updatedNotified = true;
        } catch (error) {
          console.error("Reminder notification failed:", error);
        }
        // Skip if already taken
        const taken = (medicine.history || []).some(
          (entry) =>
            entry.date === currentDate &&
            entry.time === time &&
            entry.status === "Taken"
        );

        if (taken) return;

        const reminderKey =
          `${medicine.id}_${currentDate}_${time}`;

        // Prevent duplicate notifications
        if (notified.includes(reminderKey)) return;

        try {
          new Notification("MEDORA - Medicine Reminder", {
            body: `Time to take ${medicine.name} (${medicine.dose}).`,
            icon: "/favicon.ico",
            tag: reminderKey
          });

          notified.push(reminderKey);
          updatedNotified = true;
        } catch (error) {
          console.error("Reminder notification failed:", error);
        }
      });
    });

    if (updatedNotified) {
      // Keep only recent notification records
      localStorage.setItem(
        NOTIFIED_STORE,
        JSON.stringify(notified.slice(-500))
      );
    }
  };

  // Check immediately and then every 15 seconds
  checkReminders();

  const interval = window.setInterval(checkReminders, 15000);

  return () => window.clearInterval(interval);
}, [medicines]);


  useEffect(() => {
    return () => {
      if (customAudio) URL.revokeObjectURL(customAudio);
    };
  }, [customAudio]);

  const activeMedicines = useMemo(
    () => medicines.filter((m) => !m.endDate || m.endDate >= todayKey()),
    [medicines]
  );

  const history = useMemo(
    () =>
      medicines
        .flatMap((m) =>
          (m.history || []).map((entry) => ({
            ...entry,
            medicineName: m.name,
            medicineId: m.id
          }))
        )
        .sort((a, b) =>
          `${b.date}${b.time}`.localeCompare(`${a.date}${a.time}`)
        ),
    [medicines]
  );

  const updateDraft = (key, value) => {
    setDraft((old) => ({ ...old, [key]: value }));
  };

  const openWizard = () => {
    setMethod("guided");
    setEditingId(null);
    setDraft(emptyDraft());
    setStep(0);
    setShowWizard(true);
    setReviewOpen(false);
    setMessage("");
  };

  const openVoice = () => {
    setMethod("voice");
    setEditingId(null);
    setDraft(emptyDraft());
    setVoiceText("");
    setShowWizard(false);
    setReviewOpen(false);
    setMessage("");
  };

  const startVoice = () => {
    const SpeechRecognition =
      window.SpeechRecognition || window.webkitSpeechRecognition;

    if (!SpeechRecognition) {
      setMessage(
        hindi
          ? "इस ब्राउज़र में Voice Recognition उपलब्ध नहीं है। Chrome या Edge इस्तेमाल करें।"
          : "Voice recognition is not supported in this browser. Try Chrome or Edge."
      );
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = hindi ? "hi-IN" : "en-IN";
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;

    recognition.onstart = () => setListening(true);
    recognition.onend = () => setListening(false);

    recognition.onerror = () => {
      setListening(false);
      setMessage(
        hindi
          ? "माइक की अनुमति दें और दोबारा कोशिश करें।"
          : "Please allow microphone access and try again."
      );
    };

    recognition.onresult = (event) => {
      const transcript = event.results[0][0].transcript;
      setVoiceText(transcript);
      setDraft((old) => ({ ...old, ...parseVoiceText(transcript) }));
      setMessage("");
    };

    recognition.start();
  };

  const handlePhoto = async (file) => {
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setMessage("Please select an image file.");
      return;
    }

    if (file.size > 4 * 1024 * 1024) {
      setMessage("Please select an image smaller than 4 MB.");
      return;
    }

    try {
      const photoData = await readPhoto(file);
      updateDraft("photo", photoData);
    } catch {
      setMessage("Photo could not be loaded.");
    }
  };

  const setDoseCount = (value) => {
    const count = Math.max(1, Math.min(8, Number(value) || 1));

    setDraft((old) => {
      const times = [...old.times];

      while (times.length < count) times.push("");

      return {
        ...old,
        doseCount: String(count),
        times: times.slice(0, count)
      };
    });
  };

  const updateDoseTime = (index, value) => {
    setDraft((old) => {
      const times = [...old.times];
      times[index] = value;

      return { ...old, times };
    });
  };

  const getFinalDuration = () => {
    return draft.duration === "Custom"
      ? normalizeDuration(draft.customDuration)
      : draft.duration;
  };

  const missingFields = () => {
    const missing = [];

    if (!draft.name.trim()) missing.push("name");
    if (!draft.dose.trim()) missing.push("dose");

    const count = Number(draft.doseCount);

    if (
      !count ||
      !draft.times.length ||
      draft.times.length !== count ||
      draft.times.some((time) => !time)
    ) {
      missing.push("times");
    }

    if (!getFinalDuration()) missing.push("duration");

    if (!["Daily", "Weekly"].includes(draft.frequency)) {
      missing.push("frequency");
    }

    return missing;
  };

  const goToReview = () => {
    if (missingFields().length) {
      setMessage(words.half);
      return;
    }

    setMessage("");
    setReviewOpen(true);
    setShowWizard(false);
  };

  const startEditing = (medicine) => {
    const times = medicine.times?.length
      ? medicine.times
      : [medicine.time || "08:00"];

    setDraft({
      ...emptyDraft(),
      name: medicine.name || "",
      dose: medicine.dose || "",
      period: medicine.timingPeriod || "Morning",
      times,
      doseCount: String(times.length),
      duration: medicine.duration || "7 days",
      customDuration: "",
      photo: medicine.photo || "",
      note: medicine.note || "",
      frequency: medicine.frequency || "Daily"
    });

    setEditingId(medicine.id);
    setMethod(medicine.source === "voice" ? "voice" : "guided");
    setShowWizard(false);
    setReviewOpen(true);
    setMessage("");
  };

  const saveMedicine = () => {
    if (missingFields().length) {
      setMessage(words.half);
      setReviewOpen(true);
      return;
    }

    const duration = getFinalDuration();
    const times = draft.times.filter(Boolean).sort();
    const oldMedicine = medicines.find((m) => m.id === editingId);

    const medicine = {
      ...(oldMedicine || {}),
      id: editingId || makeId(),
      name: draft.name.trim(),
      dose: draft.dose.trim(),
      time: times[0],
      times,
      timingPeriod: draft.period,
      doseCount: times.length,
      frequency: draft.frequency,
      duration,
      startDate: oldMedicine?.startDate || todayKey(),
      endDate: oldMedicine?.startDate
        ? calculateEndDateFromStart(oldMedicine.startDate, duration)
        : calculateEndDate(duration),
      history: oldMedicine?.history || [],
      source: method,
      photo: draft.photo || "",
      note: draft.note || "",
      profileId: oldMedicine?.profileId || "self"
    };

    setMedicines((old) =>
      editingId
        ? old.map((m) => (m.id === editingId ? medicine : m))
        : [medicine, ...old]
    );

    setReviewOpen(false);
    setShowWizard(false);
    setEditingId(null);
    setDraft(emptyDraft());
    setVoiceText("");

    setMessage(
      hindi ? "रिमाइंडर सेव हो गया!" : "Reminder saved successfully!"
    );
  };

  const markTaken = (id, time) => {
    setMedicines((old) =>
      old.map((medicine) => {
        if (medicine.id !== id) return medicine;

        const historyList = medicine.history || [];

        const alreadyTaken = historyList.some(
          (entry) =>
            entry.date === todayKey() &&
            entry.time === time &&
            entry.status === "Taken"
        );

        if (alreadyTaken) return medicine;

        return {
          ...medicine,
          takenDate: todayKey(),
          history: [
            ...historyList,
            {
              date: todayKey(),
              time,
              status: "Taken"
            }
          ]
        };
      })
    );
  };

  const deleteMedicine = (id) => {
    if (!window.confirm("Delete this medicine reminder?")) return;

    setMedicines((old) => old.filter((m) => m.id !== id));
  };

  const exportHistory = () => {
    const rows = [
      ["Medicine", "Date", "Time", "Status"],
      ...history.map((h) => [
        h.medicineName,
        h.date,
        h.time,
        h.status
      ])
    ];

    const csv = rows
      .map((row) =>
        row
          .map((value) => `"${String(value ?? "").replace(/"/g, '""')}"`)
          .join(",")
      )
      .join("\n");

    const blob = new Blob([csv], {
      type: "text/csv;charset=utf-8;"
    });

    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");

    a.href = url;
    a.download = "medora-medicine-history.csv";
    a.click();

    URL.revokeObjectURL(url);
  };

  const playTone = async (type = sound) => {
    if (type === "custom" && customAudio) {
      const audio = new Audio(customAudio);
      audio.currentTime = 0;
      audio.play().catch(() => setMessage("Audio preview could not play."));
      return;
    }

    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) {
      setMessage("Audio preview is not supported in this browser.");
      return;
    }

    const ctx = new AudioContextClass();
    if (ctx.state === "suspended") await ctx.resume();

    // Presets intentionally differ in waveform, rhythm and note length.
    const patterns = {
      bell: [
        { f: 660, wave: "sine", at: 0, duration: 0.75, volume: 0.20 },
        { f: 880, wave: "sine", at: 0.28, duration: 0.95, volume: 0.15 }
      ],
      chime: [
        { f: 1046, wave: "triangle", at: 0, duration: 0.42, volume: 0.13 },
        { f: 1318, wave: "triangle", at: 0.19, duration: 0.48, volume: 0.13 },
        { f: 1568, wave: "triangle", at: 0.38, duration: 0.72, volume: 0.12 }
      ],
      alarm: [
        { f: 740, wave: "square", at: 0, duration: 0.16, volume: 0.075 },
        { f: 740, wave: "square", at: 0.25, duration: 0.16, volume: 0.075 },
        { f: 880, wave: "square", at: 0.50, duration: 0.16, volume: 0.075 },
        { f: 880, wave: "square", at: 0.75, duration: 0.16, volume: 0.075 }
      ],
      digital: [
        { f: 520, wave: "sawtooth", at: 0, duration: 0.09, volume: 0.045 },
        { f: 980, wave: "sawtooth", at: 0.13, duration: 0.09, volume: 0.045 },
        { f: 520, wave: "sawtooth", at: 0.26, duration: 0.09, volume: 0.045 },
        { f: 980, wave: "sawtooth", at: 0.39, duration: 0.09, volume: 0.045 }
      ],
      melody: [
        { f: 523, wave: "triangle", at: 0, duration: 0.28, volume: 0.11 },
        { f: 659, wave: "triangle", at: 0.30, duration: 0.28, volume: 0.11 },
        { f: 784, wave: "triangle", at: 0.60, duration: 0.42, volume: 0.11 },
        { f: 659, wave: "triangle", at: 1.05, duration: 0.58, volume: 0.10 }
      ]
    };

    const notes = patterns[type] || patterns.bell;
    notes.forEach(({ f, wave, at, duration, volume }) => {
      const oscillator = ctx.createOscillator();
      const gain = ctx.createGain();
      const start = ctx.currentTime + at;
      const end = start + duration;

      oscillator.type = wave;
      oscillator.frequency.setValueAtTime(f, start);
      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.exponentialRampToValueAtTime(volume, start + 0.018);
      gain.gain.exponentialRampToValueAtTime(0.0001, end);
      oscillator.connect(gain);
      gain.connect(ctx.destination);
      oscillator.start(start);
      oscillator.stop(end + 0.02);
    });

    setPlayingSound(true);
    const totalDuration = Math.max(...notes.map((note) => note.at + note.duration));
    window.setTimeout(() => setPlayingSound(false), totalDuration * 1000 + 100);
    window.setTimeout(() => ctx.close(), totalDuration * 1000 + 250);
  };

  const handleCustomAudio = (file) => {
    if (!file) return;

    if (!file.type.startsWith("audio/")) {
      setMessage("Please select an audio file.");
      return;
    }

    if (customAudio) URL.revokeObjectURL(customAudio);

    setCustomAudio(URL.createObjectURL(file));
    setCustomAudioName(file.name);
    setSound("custom");
  };

  const isTaken = (medicine, time) =>
    (medicine.history || []).some(
      (entry) =>
        entry.date === todayKey() &&
        entry.time === time &&
        entry.status === "Taken"
    );

  const wizardQuestions = [
    {
      title: "What is the medicine name?",
      subtitle: "Enter the name written on your medicine."
    },
    {
      title: "What is the dose?",
      subtitle: "Example: 1 tablet, 5 ml, 2 capsules."
    },
    {
      title: "Which time of the day?",
      subtitle: "Choose the main timing category."
    },
    {
      title: "How many doses per day?",
      subtitle: "Choose how many times you take this medicine."
    },
    {
      title: "Set each dose time",
      subtitle: "Select a separate time for every dose."
    },
    {
      title: "For how long?",
      subtitle: "Choose duration and repeat frequency."
    },
    {
      title: "Add medicine photo",
      subtitle: "This step is optional."
    },
    {
      title: "Add a note",
      subtitle: "This step is optional."
    }
  ];

  const renderFieldStatus = (key) =>
    message && missingFields().includes(key) ? (
      <small className="mt-field-error">{words.fill}</small>
    ) : null;

  const currentQuestion = wizardQuestions[step];

  return (
    <div className="medicine-tracker-page">
      <div className="mt-heading">
        <div className="mt-heading-copy">
          <span className="mt-eyebrow">
            <Sparkles size={14} /> MEDORA CARE
          </span>
          <h1>Medicine Reminder</h1>
          <p>{words.subtitle}</p>
          <div className="mt-notification-control">
            <span><Bell size={14} /> Browser notifications</span>
            <button
              type="button"
              onClick={async () => {
                if (!("Notification" in window)) {
                  setMessage("Your browser does not support notifications.");
                  return;
                }

                const permission = await Notification.requestPermission();

                if (permission === "granted") {
              if (permission === "granted") {
  setMessage("Notifications enabled! MEDORA will remind you at your scheduled medicine times while the website is open.");
}
                } else {
                  setMessage("Please allow notifications in browser settings.");
                }
              }}
            >
              Enable Notifications
            </button>
          </div>
        </div>

        <button className="mt-primary-btn" onClick={openWizard}>
          <Plus size={18} /> {words.add}
        </button>
      </div>

      {message && !showWizard && !reviewOpen && (
        <div className="mt-message">
          <CircleAlert size={17} /> {message}
          <button onClick={() => setMessage("")} aria-label="Close">
            <X size={16} />
          </button>
        </div>
      )}

      <section className="mt-method-section">
        <div className="mt-section-heading">
          <div>
            <span className="mt-eyebrow">GET STARTED</span>
            <h2>How would you like to add a reminder?</h2>
          </div>
          <Pill size={26} />
        </div>

        <div className="mt-method-grid">
          <button className="mt-method-card" onClick={openWizard}>
            <span className="mt-method-icon">
              <ListChecks size={25} />
            </span>
            <span>
              <strong>{words.guided}</strong>
              <small>Answer a few simple questions, one by one.</small>
            </span>
            <ChevronRight size={20} />
          </button>

          <button className="mt-method-card voice-method" onClick={openVoice}>
            <span className="mt-method-icon">
              <Mic size={25} />
            </span>
            <span>
              <strong>{words.voice}</strong>
              <small>Speak your reminder and add a medicine photo.</small>
            </span>
            <ChevronRight size={20} />
          </button>
        </div>
      </section>

      {method === "voice" && (
        <section className="mt-voice-panel">
          <div className="mt-panel-title">
            <div>
              <span className="mt-eyebrow">VOICE ASSISTANT</span>
              <h2>Tell MEDORA your reminder</h2>
              <p>
                Example: "Paracetamol 1 tablet subah 8 baje roz 5 days."
              </p>
            </div>
            <Mic size={28} />
          </div>

          <button
            className={`mt-voice-btn ${listening ? "listening" : ""}`}
            onClick={listening ? undefined : startVoice}
            disabled={listening}
          >
            <Mic size={18} />
            {listening ? "Listening..." : words.startVoice}
          </button>

          {voiceText && (
            <div className="mt-transcript">
              <span>HEARD</span>
              <p>“{voiceText}”</p>
            </div>
          )}

          <div className="mt-voice-fields">
            <label>
              {words.name}
              <input
                value={draft.name}
                onChange={(e) => updateDraft("name", e.target.value)}
                placeholder={words.fill}
              />
              {renderFieldStatus("name")}
            </label>

            <label>
              {words.dose}
              <input
                value={draft.dose}
                onChange={(e) => updateDraft("dose", e.target.value)}
                placeholder="e.g. 1 tablet"
              />
              {renderFieldStatus("dose")}
            </label>

            <label>
              {words.duration}
              <select
                value={draft.duration}
                onChange={(e) => updateDraft("duration", e.target.value)}
              >
                {durationOptions.map((d) => (
                  <option key={d.label} value={`${d.days} days`}>
                    {d.label}
                  </option>
                ))}
                <option value="Custom">Custom</option>
              </select>
            </label>

            {draft.duration === "Custom" && (
              <label>
                Custom duration
                <input
                  value={draft.customDuration}
                  onChange={(e) => updateDraft("customDuration", e.target.value)}
                  placeholder="e.g. 10 days / 2 weeks"
                />
                {renderFieldStatus("duration")}
              </label>
            )}

            <label>
              {words.frequency}
              <select
                value={draft.frequency}
                onChange={(e) => updateDraft("frequency", e.target.value)}
              >
                <option value="Daily">{words.daily}</option>
                <option value="Weekly">{words.weekly}</option>
              </select>
            </label>
          </div>

          <div className="mt-voice-fields">
            <label>
              Timing category
              <select
                value={draft.period}
                onChange={(e) => updateDraft("period", e.target.value)}
              >
                {Object.keys(periodTimes).map((p) => (
                  <option key={p}>{p}</option>
                ))}
              </select>
            </label>

            <label>
              First dose time
              <input
                type="time"
                value={draft.times[0] || ""}
                onChange={(e) => updateDoseTime(0, e.target.value)}
              />
              {renderFieldStatus("times")}
            </label>

            <label>
              Doses per day
              <select
                value={draft.doseCount}
                onChange={(e) => setDoseCount(e.target.value)}
              >
                {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => (
                  <option key={n} value={n}>{n}</option>
                ))}
              </select>
            </label>
          </div>

          {draft.times.slice(1).map((time, index) => (
            <label className="mt-extra-time" key={index}>
              Dose {index + 2} time
              <input
                type="time"
                value={time}
                onChange={(e) => updateDoseTime(index + 1, e.target.value)}
              />
              {!time && message && renderFieldStatus("times")}
            </label>
          ))}

          <label className="mt-full-label">
            {words.photo}
            <span className="mt-upload-box">
              <ImagePlus size={20} />
              <span>{draft.photo ? "Photo added" : words.upload}</span>
              <input
                type="file"
                accept="image/*"
                capture="environment"
                onChange={(e) => handlePhoto(e.target.files?.[0])}
              />
            </span>
          </label>

          {draft.photo && (
            <div className="mt-photo-preview">
              <img src={draft.photo} alt="Medicine" />
              <button onClick={() => updateDraft("photo", "")}>
                <X size={15} />
              </button>
            </div>
          )}

          <label className="mt-full-label">
            {words.note}
            <textarea
              value={draft.note}
              onChange={(e) => updateDraft("note", e.target.value)}
              placeholder="e.g. Take after food"
              rows={2}
            />
          </label>

          <button className="mt-primary-btn" onClick={goToReview}>
            Review Reminder <ChevronRight size={18} />
          </button>
        </section>
      )}

      <section className="mt-active-section">
        <div className="mt-section-heading">
          <div>
            <span className="mt-eyebrow">YOUR SCHEDULE</span>
            <h2>{words.active}</h2>
          </div>
          <span className="mt-count">{activeMedicines.length} Active</span>
        </div>

        {activeMedicines.length === 0 ? (
          <div className="mt-empty">
            <div className="mt-empty-icon">
              <Pill size={30} />
            </div>
            <h3>{words.empty}</h3>
            <p>Add your first reminder to see it here.</p>
            <button className="mt-outline-btn" onClick={openWizard}>
              <Plus size={16} /> {words.add}
            </button>
          </div>
        ) : (
          <div className="mt-medicine-grid">
            {activeMedicines.map((medicine) => (
              <article className="mt-medicine-card" key={medicine.id}>
                <div className="mt-medicine-top">
                  <div className="mt-pill-icon">
                    <Pill size={22} />
                  </div>

                  <div className="mt-medicine-actions">
                    <button
                      onClick={() => startEditing(medicine)}
                      title="Edit"
                    >
                      <Pencil size={16} />
                    </button>
                    <button
                      onClick={() => deleteMedicine(medicine.id)}
                      title="Delete"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>

                {medicine.photo && (
                  <img
                    className="mt-medicine-photo"
                    src={medicine.photo}
                    alt={medicine.name}
                  />
                )}

                <h3>{medicine.name}</h3>
                <p className="mt-dose-text">{medicine.dose}</p>

                <div className="mt-medicine-meta">
                  <span>
                    <CalendarDays size={14} /> {medicine.duration}
                  </span>
                  <span>
                    <Clock size={14} /> {medicine.frequency || "Daily"}
                  </span>
                </div>

                <div className="mt-dose-list">
                  {(medicine.times?.length
                    ? medicine.times
                    : [medicine.time]
                  )
                    .filter(Boolean)
                    .map((time) => (
                      <div className="mt-dose-row" key={time}>
                        <span>
                          <Clock size={15} /> {formatTime(time)}
                        </span>

                        {isTaken(medicine, time) ? (
                          <span className="mt-taken-label">
                            <CheckCircle2 size={15} /> {words.taken}
                          </span>
                        ) : (
                          <button onClick={() => markTaken(medicine.id, time)}>
                            <Check size={14} /> {words.taken}
                          </button>
                        )}
                      </div>
                    ))}
                </div>

                {medicine.note && (
                  <p className="mt-note-text">{medicine.note}</p>
                )}
              </article>
            ))}
          </div>
        )}
      </section>

      <section className="mt-history-section">
        <div className="mt-section-heading">
          <div>
            <span className="mt-eyebrow">YOUR RECORDS</span>
            <h2>
              <History size={21} /> {words.history}
            </h2>
          </div>

          <button
            className="mt-outline-btn"
            onClick={exportHistory}
            disabled={!history.length}
          >
            <FileText size={16} /> Export CSV
          </button>
        </div>

        {history.length ? (
          <div className="mt-history-list">
            {history.map((entry, index) => (
              <div
                className="mt-history-row"
                key={`${entry.medicineId}-${entry.date}-${entry.time}-${index}`}
              >
                <span className="mt-history-icon">
                  <CheckCircle2 size={18} />
                </span>

                <div>
                  <strong>{entry.medicineName}</strong>
                  <small>
                    {entry.date} · {formatTime(entry.time)}
                  </small>
                </div>

                <span className="mt-history-status">{entry.status}</span>
              </div>
            ))}
          </div>
        ) : (
          <div className="mt-history-empty">
            Your medicine activity will appear here.
          </div>
        )}
      </section>

      <section className="mt-sound-section">
        <div className="mt-sound-heading">
          <div>
            <span className="mt-eyebrow">PERSONALIZE</span>
            <h2><Volume2 size={19} /> {words.sound}</h2>
            <p>Pick a preview sound for when MEDORA is open.</p>
          </div>
        </div>

        <div className="mt-sound-options">
          {soundOptions.map((option) => (
            <div
              className={`mt-sound-option ${sound === option.id ? "selected" : ""}`}
              key={option.id}
            >
              <button
                type="button"
                className="mt-sound-select"
                onClick={() => setSound(option.id)}
                aria-pressed={sound === option.id}
              >
                <span className="mt-sound-radio">
                  {sound === option.id && <Check size={11} />}
                </span>
                <strong>{option.name}</strong>
              </button>
              <button
                type="button"
                className="mt-preview-btn"
                onClick={() => playTone(option.id)}
                disabled={playingSound}
              >
                <Play size={12} /> Preview
              </button>
            </div>
          ))}
        </div>

        <div className="mt-custom-sound-row">
          <label className="mt-custom-sound">
            <Upload size={16} />
            <span>{customAudioName || "Upload a custom sound (optional)"}</span>
            <input
              type="file"
              accept="audio/*"
              onChange={(e) => handleCustomAudio(e.target.files?.[0])}
            />
          </label>
          {sound === "custom" && customAudio && (
            <button
              type="button"
              className="mt-preview-btn"
              onClick={() => playTone("custom")}
            >
              <Play size={12} /> Preview Custom
            </button>
          )}
        </div>

        <p className="mt-sound-note">
          Preview only works while this page is open. Browser/device notification sounds are controlled separately.
        </p>
      </section>

      {showWizard && (
        <div
          className="mt-modal-backdrop"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) setShowWizard(false);
          }}
        >
          <div className="mt-wizard-modal">
            <div className="mt-modal-top">
              <div>
                <span className="mt-eyebrow">
                  GUIDED SETUP · STEP {step + 1} OF 8
                </span>

                <div className="mt-progress-track">
                  <span style={{ width: `${((step + 1) / 8) * 100}%` }} />
                </div>
              </div>

              <button
                className="mt-close-btn"
                onClick={() => setShowWizard(false)}
              >
                <X />
              </button>
            </div>

            <h2>{currentQuestion.title}</h2>
            <p className="mt-question-subtitle">
              {currentQuestion.subtitle}
            </p>

            <div className="mt-question-content">
              {step === 0 && (
                <label>
                  {words.name}
                  <input
                    autoFocus
                    value={draft.name}
                    onChange={(e) => updateDraft("name", e.target.value)}
                    placeholder="e.g. Paracetamol"
                  />
                </label>
              )}

              {step === 1 && (
                <label>
                  {words.dose}
                  <input
                    autoFocus
                    value={draft.dose}
                    onChange={(e) => updateDraft("dose", e.target.value)}
                    placeholder="e.g. 1 tablet / 5 ml"
                  />
                </label>
              )}

              {step === 2 && (
                <div className="mt-choice-grid">
                  {Object.keys(periodTimes).map((period) => (
                    <button
                      key={period}
                      className={draft.period === period ? "active" : ""}
                      onClick={() => {
                        updateDraft("period", period);
                        updateDraft("times", [periodTimes[period][0]]);
                        updateDraft("doseCount", "1");
                      }}
                    >
                      <Clock size={17} /> {period}
                    </button>
                  ))}
                </div>
              )}

              {step === 3 && (
                <>
                  <div className="mt-choice-grid count-grid">
                    {[1, 2, 3, 4].map((n) => (
                      <button
                        key={n}
                        className={
                          Number(draft.doseCount) === n ? "active" : ""
                        }
                        onClick={() => setDoseCount(n)}
                      >
                        {n} {n === 1 ? "time" : "times"}
                      </button>
                    ))}
                  </div>

                  <label className="mt-custom-count">
                    Custom doses per day (1–8)
                    <input
                      type="number"
                      min="1"
                      max="8"
                      value={draft.doseCount}
                      onChange={(e) => setDoseCount(e.target.value)}
                    />
                  </label>
                </>
              )}

              {step === 4 && (
                <div className="mt-time-options">
                  {draft.times.map((time, index) => (
                    <label key={index}>
                      Dose {index + 1} time

                      <div className="mt-time-input-row">
                        {index === 0 && (
                          <div className="mt-suggestion-chips">
                            {periodTimes[draft.period].map((suggestion) => (
                              <button
                                type="button"
                                key={suggestion}
                                className={
                                  time === suggestion ? "active" : ""
                                }
                                onClick={() =>
                                  updateDoseTime(index, suggestion)
                                }
                              >
                                {formatTime(suggestion)}
                              </button>
                            ))}
                          </div>
                        )}

                        <input
                          type="time"
                          value={time}
                          onChange={(e) =>
                            updateDoseTime(index, e.target.value)
                          }
                        />
                      </div>
                    </label>
                  ))}

                  {renderFieldStatus("times")}
                </div>
              )}

              {step === 5 && (
                <>
                  <div className="mt-choice-grid duration-grid">
                    {durationOptions.map((option) => (
                      <button
                        key={option.label}
                        className={
                          draft.duration === `${option.days} days`
                            ? "active"
                            : ""
                        }
                        onClick={() =>
                          updateDraft("duration", `${option.days} days`)
                        }
                      >
                        <CalendarDays size={16} /> {option.label}
                      </button>
                    ))}

                    <button
                      className={
                        draft.duration === "Custom" ? "active" : ""
                      }
                      onClick={() => updateDraft("duration", "Custom")}
                    >
                      Custom
                    </button>
                  </div>

                  {draft.duration === "Custom" && (
                    <label>
                      Custom duration
                      <input
                        value={draft.customDuration}
                        onChange={(e) =>
                          updateDraft("customDuration", e.target.value)
                        }
                        placeholder="e.g. 10 days / 2 weeks"
                      />
                      {renderFieldStatus("duration")}
                    </label>
                  )}

                  <label className="mt-custom-count">
                    {words.frequency}
                    <select
                      value={draft.frequency}
                      onChange={(e) =>
                        updateDraft("frequency", e.target.value)
                      }
                    >
                      <option value="Daily">{words.daily}</option>
                      <option value="Weekly">{words.weekly}</option>
                    </select>
                  </label>
                </>
              )}

              {step === 6 && (
                <div className="mt-photo-question">
                  <label className="mt-upload-box large-upload">
                    <ImagePlus size={27} />
                    <strong>
                      {draft.photo ? "Photo added" : words.upload}
                    </strong>
                    <small>Choose a medicine photo from your device</small>

                    <input
                      type="file"
                      accept="image/*"
                      capture="environment"
                      onChange={(e) => handlePhoto(e.target.files?.[0])}
                    />
                  </label>

                  {draft.photo && (
                    <img src={draft.photo} alt="Medicine preview" />
                  )}
                </div>
              )}

              {step === 7 && (
                <label>
                  {words.note}
                  <textarea
                    rows={4}
                    value={draft.note}
                    onChange={(e) => updateDraft("note", e.target.value)}
                    placeholder="e.g. Take after food"
                  />
                </label>
              )}
            </div>

            {message && (
              <div className="mt-message">
                <CircleAlert size={16} /> {message}
              </div>
            )}

            <div className="mt-wizard-footer">
              <button
                className="mt-outline-btn"
                onClick={() =>
                  step === 0
                    ? setShowWizard(false)
                    : setStep((s) => s - 1)
                }
              >
                <ChevronLeft size={17} />
                {step === 0 ? words.cancel : words.back}
              </button>

              <button
                className="mt-primary-btn"
                onClick={() => {
                  if (step === 0 && !draft.name.trim()) {
                    return setMessage(words.fill);
                  }

                  if (step === 1 && !draft.dose.trim()) {
                    return setMessage(words.fill);
                  }

                  if (
                    step === 4 &&
                    draft.times.some((time) => !time)
                  ) {
                    return setMessage(words.half);
                  }

                  if (
                    step === 5 &&
                    !getFinalDuration()
                  ) {
                    return setMessage(words.half);
                  }

                  setMessage("");

                  if (step === 7) {
                    goToReview();
                  } else {
                    setStep((s) => s + 1);
                  }
                }}
              >
                {step === 7 ? "Review Reminder" : words.next}
                <ChevronRight size={17} />
              </button>
            </div>
          </div>
        </div>
      )}

      {reviewOpen && (
        <div className="mt-modal-backdrop">
          <div className="mt-review-modal">
            <div className="mt-modal-top">
              <div>
                <span className="mt-eyebrow">FINAL CHECK</span>
                <h2>{words.confirm}</h2>
              </div>

              <button
                className="mt-close-btn"
                onClick={() => setReviewOpen(false)}
              >
                <X />
              </button>
            </div>

            <div className="mt-review-fields">
              <label>
                {words.name}
                <input
                  value={draft.name}
                  onChange={(e) => updateDraft("name", e.target.value)}
                />
                {renderFieldStatus("name")}
              </label>

              <label>
                {words.dose}
                <input
                  value={draft.dose}
                  onChange={(e) => updateDraft("dose", e.target.value)}
                />
                {renderFieldStatus("dose")}
              </label>

              <label>
                Timing category
                <select
                  value={draft.period}
                  onChange={(e) => updateDraft("period", e.target.value)}
                >
                  {Object.keys(periodTimes).map((p) => (
                    <option key={p}>{p}</option>
                  ))}
                </select>
              </label>

              <label>
                {words.duration}
                <select
                  value={draft.duration}
                  onChange={(e) => updateDraft("duration", e.target.value)}
                >
                  {durationOptions.map((d) => (
                    <option key={d.label} value={`${d.days} days`}>
                      {d.label}
                    </option>
                  ))}
                  <option value="Custom">Custom</option>
                </select>
              </label>

              {draft.duration === "Custom" && (
                <label>
                  Custom duration
                  <input
                    value={draft.customDuration}
                    onChange={(e) =>
                      updateDraft("customDuration", e.target.value)
                    }
                    placeholder="e.g. 10 days / 2 weeks"
                  />
                  {renderFieldStatus("duration")}
                </label>
              )}

              <label>
                {words.frequency}
                <select
                  value={draft.frequency}
                  onChange={(e) =>
                    updateDraft("frequency", e.target.value)
                  }
                >
                  <option value="Daily">{words.daily}</option>
                  <option value="Weekly">{words.weekly}</option>
                </select>
              </label>

              <div className="mt-review-times">
                <strong>Dose times</strong>

                {draft.times.map((time, index) => (
                  <label key={index}>
                    Dose {index + 1}
                    <input
                      type="time"
                      value={time}
                      onChange={(e) =>
                        updateDoseTime(index, e.target.value)
                      }
                    />
                  </label>
                ))}

                {renderFieldStatus("times")}
              </div>

              <label>
                {words.note}
                <textarea
                  rows={2}
                  value={draft.note}
                  onChange={(e) => updateDraft("note", e.target.value)}
                />
              </label>

              <label className="mt-upload-box">
                <ImagePlus size={18} />
                <span>
                  {draft.photo ? "Change medicine photo" : words.photo}
                </span>

                <input
                  type="file"
                  accept="image/*"
                  capture="environment"
                  onChange={(e) => handlePhoto(e.target.files?.[0])}
                />
              </label>

              {draft.photo && (
                <div className="mt-photo-preview">
                  <img src={draft.photo} alt="Medicine" />
                  <button onClick={() => updateDraft("photo", "")}>
                    <X size={15} />
                  </button>
                </div>
              )}
            </div>

            {message && (
              <div className="mt-message">
                <CircleAlert size={16} /> {message}
              </div>
            )}

            <div className="mt-wizard-footer">
              <button
                className="mt-outline-btn"
                onClick={() => setReviewOpen(false)}
              >
                {words.back}
              </button>

              <button className="mt-primary-btn" onClick={saveMedicine}>
                <CheckCircle2 size={17} /> {words.save}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// Preserve the original start date when an existing reminder is edited.
function calculateEndDateFromStart(startDate, duration) {
  const match = String(duration).match(/(\d+)/);
  if (!match || !startDate) return "";

  const days = Number(match[1]);
  if (!days) return "";

  const date = new Date(`${startDate}T00:00:00`);
  date.setDate(date.getDate() + days - 1);

  const offset = date.getTimezoneOffset();
  return new Date(date.getTime() - offset * 60000)
    .toISOString()
    .slice(0, 10);
}