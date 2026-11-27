import { useEffect, useMemo, useState } from "react";
import {
  Pill, Plus, Mic, Clock, CalendarDays, CheckCircle2, Trash2,
  Pencil, X, History, Volume2, Upload, FileText, ChevronLeft,
  ChevronRight, Sparkles, ImagePlus, Bell, Check, CircleAlert,
  Play, ListChecks
} from "lucide-react";
import "./MedicineTracker.css";

import { createPortal } from "react-dom";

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

// ---------- Voice parsing (Hindi / English / Hinglish) ----------
const normSpeech = (s) =>
  String(s)
    .toLowerCase()
    .normalize("NFD")
    .replace(/\u093c/g, "")
    .replace(/\u0901/g, "\u0902");

const SPEECH_WORDS = {};
const addWords = (canon, list) =>
  list.forEach((w) => {
    SPEECH_WORDS[normSpeech(w)] = canon;
  });

// numbers (English, Roman Hindi, Devanagari)
addWords("1", ["one", "ek", "एक"]);
addWords("2", ["two", "do", "दो"]);
addWords("3", ["three", "teen", "तीन"]);
addWords("4", ["four", "char", "chaar", "चार"]);
addWords("5", ["five", "paanch", "panch", "पांच", "पाँच"]);
addWords("6", ["six", "chhe", "chhah", "cheh", "छह", "छे"]);
addWords("7", ["seven", "saat", "सात"]);
addWords("8", ["eight", "aath", "आठ"]);
addWords("9", ["nine", "nau", "नौ"]);
addWords("10", ["ten", "das", "दस"]);
addWords("11", ["eleven", "gyarah", "ग्यारह"]);
addWords("12", ["twelve", "barah", "baarah", "बारह"]);
addWords("0.5", ["half", "aadha", "adha", "aadhi", "आधा", "आधी"]);
addWords("1 times", ["once"]);
addWords("2 times", ["twice"]);
addWords("3 times", ["thrice"]);

// parts of the day
addWords("morning", ["morning", "subah", "subha", "सुबह", "सवेरे", "savere"]);
addWords("noon", ["noon", "afternoon", "dopahar", "दोपहर"]);
addWords("evening", ["evening", "shaam", "sham", "शाम"]);
addWords("night", ["night", "raat", "रात", "raatri"]);
addWords("baje", ["baje", "bajey", "bajay", "बजे"]);

// duration / frequency
addWords("day", ["day", "days", "din", "दिन"]);
addWords("week", ["week", "weeks", "hafta", "hafte", "haftey", "hafton", "हफ्ता", "हफ्ते", "हफ्तों", "सप्ताह", "saptah"]);
addWords("month", ["month", "months", "mahina", "mahine", "mahino", "महीना", "महीने", "महीनों"]);
addWords("weekly", ["weekly", "saptahik", "साप्ताहिक"]);
addWords("daily", ["daily", "rozana", "roz", "roj", "रोज", "रोजाना", "everyday"]);
addWords("every", ["every", "each", "har", "हर", "per"]);
addWords("times", ["time", "times", "baar", "bar", "बार"]);

// dose units
addWords("tablet", ["tablet", "tablets", "tab", "tabs", "goli", "goliyan", "goliyaan", "gooli", "गोली", "गोलियां", "टैबलेट", "टेबलेट"]);
addWords("capsule", ["capsule", "capsules", "capsul", "कैप्सूल"]);
addWords("ml", ["ml", "मिली", "एमएल", "millilitre", "milliliter", "मिलीलीटर"]);
addWords("spoon", ["spoon", "spoons", "teaspoon", "tsp", "chammach", "chamach", "चम्मच"]);
addWords("drop", ["drop", "drops", "boond", "बूंद"]);

// food notes
addWords("khane", ["khane", "खाने"]);
addWords("khana", ["khana", "खाना"]);
addWords("baad", ["baad", "bad", "बाद"]);
addWords("pehle", ["pehle", "pahle", "पहले"]);
addWords("khali", ["khali", "खाली"]);
addWords("pet", ["pet", "पेट"]);
addWords("ke", ["ke", "के"]);
addWords("se", ["se", "से"]);

const SPEECH_STOPWORDS = new Set(
  [
    // English
    "take", "taking", "medicine", "medicines", "medication", "tablet", "capsule",
    "ml", "spoon", "drop", "at", "on", "for", "a", "an", "the", "in", "of", "to",
    "and", "with", "my", "me", "i", "need", "want", "please", "reminder", "remind",
    "set", "add", "daily", "every", "day", "week", "month", "weekly", "times",
    "morning", "noon", "evening", "night", "baje", "am", "pm", "after", "before",
    "food", "meal", "meals", "khane", "khana", "baad", "pehle", "ke", "se", "khali",
    "pet", "empty", "stomach", "is", "it", "this", "that", "then", "also", "from",
    "until", "till", "tonight", "today",
    // Roman Hindi
    "kar", "karo", "karna", "karein", "lena", "lene", "leni", "lo", "hai", "hain",
    "hu", "hoon", "mujhe", "mere", "meri", "mera", "hamara", "ko", "ka", "ki", "me",
    "mein", "mai", "par", "pe", "tak", "aur", "ya", "bhi", "ye", "yeh", "wo", "woh",
    "dawa", "dawai", "davai", "dawaiyan", "yaad", "dilana", "dilao", "lagao",
    // Devanagari
    "दवा", "दवाई", "दवाइयां", "लेना", "लेनी", "लेने", "लो", "है", "हैं", "हूं",
    "मुझे", "मेरी", "मेरा", "मेरे", "को", "का", "की", "में", "मे", "पर", "तक",
    "और", "या", "भी", "ये", "यह", "वो", "वह", "याद", "दिलाना", "दिलाओ",
    "रिमाइंडर", "सेट", "करो", "करना", "कर", "रात्रि"
  ].map(normSpeech)
);

const PERIOD_LABEL = {
  morning: "Morning",
  noon: "Noon",
  evening: "Evening",
  night: "Night"
};
const PERIOD_RE = "morning|noon|evening|night";

// Reads a spoken sentence and returns ONLY the fields it could find.
function parseVoiceText(raw) {
  const result = {
    name: "",
    dose: "",
    times: [],
    timesPerDay: 0,
    duration: "",
    customDuration: "",
    frequency: "",
    period: "",
    note: ""
  };

  const text = normSpeech(raw)
    .replace(/[०-९]/g, (d) => String("०१२३४५६७८९".indexOf(d)))
    .replace(/\ba\.m\.?/g, " am ")
    .replace(/\bp\.m\.?/g, " pm ")
    .replace(/o['’]clock/g, " baje ")
    .replace(/[,!?;।"“”]/g, " ")
    .replace(/[:.](?!\d)/g, " ")
    .replace(/(\d)(?=[^\d\s:.])/g, "$1 ");

  const tokens = text
    .split(/\s+/)
    .filter(Boolean)
    .map((w) => SPEECH_WORDS[w] ?? w);

  let canon = ` ${tokens.join(" ")} `;

  // part of the day (looked at before anything is removed)
  const periods = [
    ...new Set([...canon.matchAll(/\b(morning|noon|evening|night)\b/g)].map((m) => m[1]))
  ];
  if (periods.length) result.period = PERIOD_LABEL[periods[0]];

  // weekly / daily
  if (/\b(?:every week|weekly|times (?:a|per|every) week)\b/.test(canon)) {
    result.frequency = "Weekly";
  } else if (/\b(?:daily|every day)\b/.test(canon)) {
    result.frequency = "Daily";
  }

  // food note
  if (/\b(?:after (?:food|meal|meals)|(?:khane|khana) (?:ke )?(?:baad|bad))\b/.test(canon)) {
    result.note = "Take after food";
  } else if (
    /\b(?:before (?:food|meal|meals)|(?:khane|khana) (?:se )?(?:pehle|pahle)|khali pet|empty stomach)\b/.test(canon)
  ) {
    result.note = "Take before food";
  }

  // dose: "1 tablet", "5 ml", "2 goli"
  const doseMatch = canon.match(/(\d+(?:\.\d+)?)\s+(tablet|capsule|ml|spoon|drop)\b/);
  if (doseMatch) {
    const amount = Number(doseMatch[1]);
    const unit = doseMatch[2];
    result.dose = `${amount} ${unit}${amount > 1 && unit !== "ml" ? "s" : ""}`;
    canon = canon.replace(doseMatch[0], " ");
  }

  // duration: "5 days", "2 weeks", "1 month", "for a week"
  let amount = 0;
  let unit = "";
  const d1 = canon.match(/(\d+)\s+(day|week|month)\b/);
  const d2 = canon.match(/\bfor a (day|week|month)\b/);
  if (d1) {
    amount = Number(d1[1]);
    unit = d1[2];
    canon = canon.replace(d1[0], " ");
  } else if (d2) {
    amount = 1;
    unit = d2[1];
    canon = canon.replace(d2[0], " ");
  }
  if (amount) {
    const days = amount * (unit === "week" ? 7 : unit === "month" ? 30 : 1);
    if (days >= 1 && days <= 3650) {
      if ([1, 2, 7, 30].includes(days)) {
        result.duration = `${days} days`;
      } else {
        result.duration = "Custom";
        result.customDuration = `${days} days`;
      }
    }
  }

  // how many times a day: "2 times", "twice", "teen baar"
  const freq = canon.match(/(\d+)\s+times\b/);
  if (freq) {
    result.timesPerDay = Math.min(8, Math.max(1, Number(freq[1])));
    canon = canon.replace(freq[0], " ");
  }

  // clock times
  const timeRe = new RegExp(
    `(?:\\b(${PERIOD_RE})\\s+)?(?<![\\d.:])(\\d{1,2})(?::(\\d{2}))?(?!\\d)\\s*(am|pm)?\\s*(baje)?(?:\\s+(${PERIOD_RE})\\b(?!\\s*\\d))?`,
    "g"
  );
  const matched = [];
  let m;
  while ((m = timeRe.exec(canon)) !== null) {
    const [full, pre, hh, mm, ap, baje, suf] = m;
    if (!(pre || suf || ap || baje || mm)) continue;

    let hour = Number(hh);
    const minute = Number(mm || 0);
    if (hour > 23 || minute > 59) continue;
    if ((ap || pre || suf) && hour > 12) continue;

    const p = pre || suf || "";
    if (ap === "pm" && hour < 12) hour += 12;
    else if (ap === "am" && hour === 12) hour = 0;
    else if (!ap) {
      if (p === "noon" && hour < 7) hour += 12;
      else if (p === "evening" && hour < 12) hour += 12;
      else if (p === "night") {
        if (hour === 12) hour = 0;
        else if (hour >= 6 && hour < 12) hour += 12;
      } else if (p === "morning" && hour === 12) hour = 0;
    }

    const time = `${String(hour).padStart(2, "0")}:${String(minute).padStart(2, "0")}`;
    if (!result.times.includes(time)) result.times.push(time);
    matched.push(full);
  }
  matched.forEach((full) => {
    canon = canon.replace(full, " ");
  });
  result.times.sort();

  // "subah aur raat" with no clock time = 2 doses, times still to be filled
  if (!freq && !result.times.length && periods.length > 1) {
    result.timesPerDay = periods.length;
  }

  // medicine name = whatever words are left over
  const rest = canon.split(/\s+/).filter(Boolean);
  const nameTokens = [];
  rest.forEach((tok, i) => {
    if (SPEECH_STOPWORDS.has(tok)) return;
    if (tok === "mg") {
      if (nameTokens.length) nameTokens.push(tok);
      return;
    }
    if (/\d/.test(tok)) {
      if (/^\d{3,}$/.test(tok) || rest[i + 1] === "mg") nameTokens.push(tok);
      return;
    }
    nameTokens.push(tok);
  });
  result.name = nameTokens
    .slice(0, 4)
    .join(" ")
    .replace(/^./, (c) => c.toUpperCase());

  return result;
}

// Puts newly heard times into empty slots first, so a 2nd sentence can fill gaps.
const mergeTimes = (oldTimes, newTimes, perDay) => {
  const result = [...oldTimes];
  newTimes.forEach((t) => {
    if (result.includes(t)) return;
    const empty = result.findIndex((x) => !x);
    if (empty >= 0) result[empty] = t;
    else result.push(t);
  });
  while (result.length < perDay) result.push("");
  return result.slice(0, 8);
};

const blankVoiceDraft = () => ({
  ...emptyDraft(),
  times: [""],
  doseCount: "1",
  duration: ""
});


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
  const [voiceLang, setVoiceLang] = useState(hindi ? "hi-IN" : "en-IN");
  const [voiceChecked, setVoiceChecked] = useState(false);

  // Save medicines and notify Dashboard about changes.
  useEffect(() => {
    localStorage.setItem(STORE, JSON.stringify(medicines));
    window.dispatchEvent(new Event("medora-medicines-updated"));
  }, [medicines]);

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
        if (medicine.endDate && medicine.endDate < currentDate) return;
        if (medicine.startDate && medicine.startDate > currentDate) return;

        if (
          medicine.frequency === "Weekly" &&
          !isWeeklyReminderDay(medicine.startDate, currentDate)
        ) {
          return;
        }

        const times = medicine.times?.length ? medicine.times : [medicine.time];

        times.forEach((time) => {
          if (!time || time !== currentTime) return;

          const taken = (medicine.history || []).some(
            (entry) =>
              entry.date === currentDate &&
              entry.time === time &&
              entry.status === "Taken"
          );
          if (taken) return;

          const reminderKey = `${medicine.id}_${currentDate}_${time}`;
          if (notified.includes(reminderKey)) return;

          // Popup + sound
          setAlarm({ id: medicine.id, name: medicine.name, dose: medicine.dose, time });
          playTone();

          // System notification (only if allowed)
          try {
            if ("Notification" in window && Notification.permission === "granted") {
              new Notification("MEDORA - Medicine Reminder", {
                body: `Time to take ${medicine.name} (${medicine.dose}).`,
                icon: "/favicon.ico",
                tag: reminderKey
              });
            }
          } catch (error) {
            console.error("Reminder notification failed:", error);
          }

          notified.push(reminderKey);
          updatedNotified = true;
        });
      });

      if (updatedNotified) {
        localStorage.setItem(NOTIFIED_STORE, JSON.stringify(notified.slice(-500)));
      }
    };

    checkReminders();
    const interval = window.setInterval(checkReminders, 15000);
    return () => window.clearInterval(interval);
  }, [medicines, sound, customAudio]);

  useEffect(() => {
    return () => {
      if (customAudio) URL.revokeObjectURL(customAudio);
    };
  }, [customAudio]);

  const updateDraft = (key, value) => {
    setDraft((old) => ({ ...old, [key]: value }));
  };

  const openWizard = () => {
    setVoiceChecked(false);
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
    setVoiceChecked(false);
    setEditingId(null);
    setDraft(blankVoiceDraft());
    setVoiceText("");
    setShowWizard(false);
    setReviewOpen(false);
    setMessage("");
  };

  // Fills only the fields the sentence contained; the rest stay empty (and get flagged).
  const applyVoice = (transcript) => {
    const found = parseVoiceText(transcript);

    setDraft((old) => {
      const next = { ...old };

      if (found.name) next.name = found.name;
      if (found.dose) next.dose = found.dose;
      if (found.duration) {
        next.duration = found.duration;
        next.customDuration = found.customDuration || "";
      }
      if (found.frequency) next.frequency = found.frequency;
      if (found.period) next.period = found.period;
      if (found.note && !old.note) next.note = found.note;

      if (found.times.length || found.timesPerDay) {
        const times = mergeTimes(old.times, found.times, found.timesPerDay);
        next.times = times;
        next.doseCount = String(times.length);
      }

      return next;
    });

    setVoiceChecked(true);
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
    recognition.lang = voiceLang;
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;

    recognition.onstart = () => setListening(true);
    recognition.onend = () => setListening(false);

    recognition.onerror = (event) => {
      setListening(false);

      if (event?.error === "no-speech") {
        setMessage(
          hindi
            ? "कुछ सुनाई नहीं दिया, दोबारा बोलें।"
            : "I couldn't hear anything. Please try again."
        );
        return;
      }

      setMessage(
        hindi
          ? "माइक की अनुमति दें और दोबारा कोशिश करें।"
          : "Please allow microphone access and try again."
      );
    };

    recognition.onresult = (event) => {
      const transcript = event.results[0][0].transcript;
      setVoiceText(transcript);
      applyVoice(transcript);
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

    setVoiceChecked(false);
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
    setDraft(method === "voice" ? blankVoiceDraft() : emptyDraft());
    setVoiceChecked(false);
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

  const missingLabels = () => {
    const labels = {
      name: words.name,
      dose: words.dose,
      times: hindi ? "दवाई का समय" : "Dose time",
      duration: words.duration
    };

    return missingFields()
      .filter((key) => labels[key])
      .map((key) => labels[key]);
  };

  const fieldStyle = (isEmpty) =>
    isEmpty && (voiceChecked || message)
      ? { borderColor: "#d93025", outline: "1px solid #d93025" }
      : undefined;

  const requiredStar = <b style={{ color: "#d93025" }}> *</b>;

  const renderFieldStatus = (key) =>
    (message || voiceChecked) && missingFields().includes(key) ? (
      <small className="mt-field-error">{words.fill}</small>
    ) : null;

  const currentQuestion = wizardQuestions[step];

  return (
    <div className="medicine-tracker-page">
      <button
  type="button"
  onClick={() => {
    setAlarm({ id: null, name: "Test Medicine", dose: "1 tablet", time: "now" });
    playTone();
  }}
  style={{
    position: "fixed", right: 20, bottom: 20, zIndex: 9998,
    padding: "14px 20px", borderRadius: 14, border: "none",
    background: "#168A74", color: "#fff", fontSize: 16,
    fontWeight: 700, cursor: "pointer"
  }}
>
  🔔 Test Alarm
</button>
{alarm && createPortal(
  <div
    style={{
      position: "fixed", inset: 0, background: "rgba(0,0,0,.55)",
      display: "flex", alignItems: "center", justifyContent: "center",
      zIndex: 2147483647
    }}
  >
    <div
      style={{
        background: "#fff", color: "#111", padding: 28, borderRadius: 18,
        textAlign: "center", minWidth: 290,
        boxShadow: "0 20px 60px rgba(0,0,0,.35)"
      }}
    >
      <Bell size={38} />
      <h2 style={{ margin: "10px 0 4px" }}>💊 {alarm.name}</h2>
      <p style={{ margin: "0 0 16px" }}>
        Time to take {alarm.dose}{" "}
        {alarm.time !== "now" ? `(${formatTime(alarm.time)})` : ""}
      </p>
      <button
        className="mt-primary-btn"
        onClick={() => {
          if (alarm.id) markTaken(alarm.id, alarm.time);
          setAlarm(null);
        }}
      >
        <Check size={16} /> {words.taken}
      </button>
      <button
        className="mt-outline-btn"
        style={{ marginLeft: 8 }}
        onClick={() => setAlarm(null)}
      >
        OK
      </button>
    </div>
  </div>,
  document.body
)}
      <div className="mt-heading">
        <div className="mt-heading-copy">
          <span className="mt-eyebrow">
            <Sparkles size={14} /> MEDORA CARE
          </span>
         <h1>Stay on top of your meds,effortlessly!</h1>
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
                  setMessage("Notifications enabled! MEDORA will remind you at your scheduled medicine times while the website is open.");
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
                Example: "Paracetamol 1 tablet subah 8 baje roz 5 din" or
                "पैरासिटामोल 1 गोली सुबह 8 बजे रोज़ 5 दिन"
              </p>
            </div>
            <Mic size={28} />
          </div>

          <div style={{ display: "flex", gap: 8, flexWrap: "wrap", margin: "0 0 10px" }}>
            {[
              ["hi-IN", "हिंदी / Hinglish"],
              ["en-IN", "English"]
            ].map(([code, label]) => (
              <button
                key={code}
                type="button"
                className={voiceLang === code ? "mt-primary-btn" : "mt-outline-btn"}
                onClick={() => setVoiceLang(code)}
                disabled={listening}
              >
                {label}
              </button>
            ))}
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

          {voiceChecked &&
            (missingFields().length ? (
              <div className="mt-message">
                <CircleAlert size={17} />{" "}
                {hindi ? "ये जानकारी छूट गई है: " : "Still missing: "}
                <strong>{missingLabels().join(", ")}</strong>
                {hindi
                  ? " — दोबारा बोलें या नीचे खुद भरें।"
                  : " — speak again or fill it in below."}
              </div>
            ) : (
              <div className="mt-message">
                <CheckCircle2 size={17} />{" "}
                {hindi
                  ? "सारी जानकारी मिल गई! नीचे चेक करके आगे बढ़ें।"
                  : "All details captured! Check below and continue."}
              </div>
            ))}

          <div className="mt-voice-fields">
            <label>
              {words.name}{requiredStar}
              <input
                value={draft.name}
                onChange={(e) => updateDraft("name", e.target.value)}
                placeholder={words.fill}
                style={fieldStyle(!draft.name.trim())}
              />
              {renderFieldStatus("name")}
            </label>

            <label>
              {words.dose}{requiredStar}
              <input
                value={draft.dose}
                onChange={(e) => updateDraft("dose", e.target.value)}
                placeholder="e.g. 1 tablet"
                style={fieldStyle(!draft.dose.trim())}
              />
              {renderFieldStatus("dose")}
            </label>

            <label>
              {words.duration}{requiredStar}
              <select
                value={draft.duration}
                onChange={(e) => updateDraft("duration", e.target.value)}
                style={fieldStyle(!getFinalDuration())}
              >
                <option value="">{hindi ? "चुनें" : "Select duration"}</option>
                {durationOptions.map((d) => (
                  <option key={d.label} value={`${d.days} days`}>
                    {d.label}
                  </option>
                ))}
                <option value="Custom">Custom</option>
              </select>
              {draft.duration !== "Custom" && renderFieldStatus("duration")}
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
              First dose time{requiredStar}
              <input
                type="time"
                value={draft.times[0] || ""}
                onChange={(e) => updateDoseTime(0, e.target.value)}
                style={fieldStyle(!draft.times[0])}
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
              Dose {index + 2} time{requiredStar}
              <input
                type="time"
                value={time}
                onChange={(e) => updateDoseTime(index + 1, e.target.value)}
                style={fieldStyle(!time)}
              />
              {!time && renderFieldStatus("times")}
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