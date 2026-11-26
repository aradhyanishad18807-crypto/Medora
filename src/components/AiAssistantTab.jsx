
import { useState, useRef, useEffect } from "react";
import {
  Search,
  Mic,
  Send,
  Bot,
  UserRound,
  Trash2,
  Sparkles,
  Pill,
  FileText,
  History,
  Volume2
} from "lucide-react";

export default function AiAssistantTab({
  language = "English",
  reminders = [],
  reports = [],
  historyList = [],
}) {
  const hindi = language === "Hindi";

  const words = {
    title: hindi ? "मेडोरा स्वास्थ्य सहायक" : "MEDORA Health Assistant",
    subtitle: hindi
      ? "अपने सुरक्षित स्वास्थ्य रिकॉर्ड के बारे में पूछें।"
      : "Ask questions about your saved health records.",
    synced: hindi ? "रिकॉर्ड उपलब्ध" : "Records Available",
    placeholder: hindi
      ? "अपना सवाल यहाँ लिखें..."
      : "Type your question here...",
    greeting: hindi
      ? "नमस्ते! मैं MEDORA का स्वास्थ्य रिकॉर्ड सहायक हूँ। आप अपनी सेव की गई दवाइयों, मेडिकल रिपोर्ट्स और स्वास्थ्य इतिहास के बारे में मुझसे पूछ सकते हैं।"
      : "Namaste! I'm your MEDORA Health Records Assistant. You can ask me about your saved medicines, medical reports and health history.",
    medicineQuestion: hindi
      ? "मेरी दवाइयाँ बताओ"
      : "Show my medicines",
    reportQuestion: hindi
      ? "मेरी रिपोर्ट्स बताओ"
      : "Show my reports",
    historyQuestion: hindi
      ? "मेरा स्वास्थ्य इतिहास बताओ"
      : "Show my health history",
    clear: hindi ? "चैट साफ़ करें" : "Clear Chat",
    empty: hindi
      ? "अभी कोई रिकॉर्ड सेव नहीं है।"
      : "No saved records found.",
    noMedicine: hindi
      ? "आपकी कोई दवा अभी सेव नहीं है।"
      : "You have no saved medicine reminders.",
    noReport: hindi
      ? "आपकी कोई मेडिकल रिपोर्ट सेव नहीं है।"
      : "You have no saved medical reports.",
    noHistory: hindi
      ? "आपका स्वास्थ्य इतिहास अभी खाली है।"
      : "Your health history is currently empty.",
    medicineIntro: hindi
      ? "आपके सेव किए गए दवा रिमाइंडर:"
      : "Here are your saved medicine reminders:",
    reportIntro: hindi
      ? "आपकी सेव की गई मेडिकल रिपोर्ट्स:"
      : "Here are your saved medical reports:",
    historyIntro: hindi
      ? "आपका सेव किया गया स्वास्थ्य इतिहास:"
      : "Here is your saved health history:",
    notFound: hindi
      ? "मुझे आपके सेव किए गए रिकॉर्ड में इस सवाल से जुड़ी जानकारी नहीं मिली। आप अपनी दवा, रिपोर्ट या स्वास्थ्य इतिहास के बारे में पूछ सकते हैं।"
      : "I couldn't find information related to this question in your saved records. You can ask about your medicines, reports or health history.",
    listening: hindi ? "सुन रहा हूँ..." : "Listening...",
    micError: hindi
      ? "आवाज़ पहचानने की सुविधा इस ब्राउज़र में उपलब्ध नहीं है।"
      : "Voice recognition is not supported in this browser.",
    safety: hindi
      ? "ध्यान दें: यह सहायक आपके सेव किए गए रिकॉर्ड खोजता है। यह डॉक्टर की सलाह, बीमारी की पहचान या दवा की खुराक तय नहीं करता।"
      : "Note: This assistant searches your saved records. It does not diagnose conditions or determine medicine doses.",
    taken: hindi ? "ले ली गई" : "Taken",
    pending: hindi ? "बाकी है" : "Pending",
    doctor: hindi ? "डॉक्टर" : "Doctor",
    date: hindi ? "तारीख" : "Date",
    time: hindi ? "समय" : "Time",
    noMatch: hindi
      ? "इस विषय पर कोई रिकॉर्ड नहीं मिला।"
      : "No matching records found.",
  };

  const [aiInput, setAiInput] = useState("");
  const [isListening, setIsListening] = useState(false);
  const recognitionRef = useRef(null);
  const chatEndRef = useRef(null);

  const [messages, setMessages] = useState([
    {
      sender: "ai",
      text: words.greeting,
    },
  ]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({
      behavior: "smooth",
      block: "end",
    });
  }, [messages]);

  useEffect(() => {
    setMessages([
      {
        sender: "ai",
        text: words.greeting,
      },
    ]);
  }, [language]);

  const startVoiceSearch = () => {
    const SpeechRecognition =
      window.SpeechRecognition ||
      window.webkitSpeechRecognition;

    if (!SpeechRecognition) {
      setMessages(previous => [
        ...previous,
        { sender: "ai", text: words.micError },
      ]);
      return;
    }

    const recognition = new SpeechRecognition();

    recognition.lang = hindi ? "hi-IN" : "en-IN";
    recognition.continuous = false;
    recognition.interimResults = false;

    recognition.onstart = () => setIsListening(true);

    recognition.onend = () => setIsListening(false);

    recognition.onerror = () => setIsListening(false);

    recognition.onresult = (event) => {
      const transcript = event.results?.[0]?.[0]?.transcript;

      if (transcript) {
        setAiInput(transcript);
      }
    };

    recognitionRef.current = recognition;
    recognition.start();
  };

  const findRecordReply = (query) => {
    const q = query.toLowerCase();

    const medicineKeywords = [
      "medicine", "medicines", "dawa", "dawai",
      "tablet", "pills", "reminder", "दवा", "दवाई",
      "गोली", "रिमाइंडर"
    ];

    const reportKeywords = [
      "report", "reports", "blood", "test",
      "medical", "रिपोर्ट", "जांच", "जाँच"
    ];

    const historyKeywords = [
      "history", "past", "condition", "fever",
      "checkup", "इतिहास", "पुरानी", "बुखार",
      "जाँच", "स्वास्थ्य"
    ];

    const includesAny = (keywords) =>
      keywords.some(keyword => q.includes(keyword));

    const medicine = reminders.filter(item =>
      q.includes(item.title.toLowerCase()) ||
      includesAny(medicineKeywords)
    );

    const report = reports.filter(item =>
      q.includes(item.title.toLowerCase()) ||
      includesAny(reportKeywords)
    );

    const history = historyList.filter(item =>
      q.includes(item.condition.toLowerCase()) ||
      includesAny(historyKeywords)
    );

    if (includesAny(medicineKeywords)) {
      if (!reminders.length) return words.noMedicine;

      return `${words.medicineIntro}\n\n${reminders.map(item =>
        `• ${item.title}\n  ${words.time}: ${item.time}\n  ${item.detail}\n  ${item.taken ? words.taken : words.pending}`
      ).join("\n\n")}`;
    }

    if (includesAny(reportKeywords)) {
      if (!reports.length) return words.noReport;

      return `${words.reportIntro}\n\n${reports.map(item =>
        `• ${item.title}\n  ${words.date}: ${item.date}\n  ${words.doctor}: ${item.doctor}`
      ).join("\n\n")}`;
    }

    if (includesAny(historyKeywords)) {
      if (!historyList.length) return words.noHistory;

      return `${words.historyIntro}\n\n${historyList.map(item =>
        `• ${item.condition}\n  ${words.date}: ${item.date}\n  ${item.notes}`
      ).join("\n\n")}`;
    }

    const matchedMedicine = reminders.find(item =>
      q.includes(item.title.toLowerCase())
    );

    if (matchedMedicine) {
      return `${matchedMedicine.title}\n${words.time}: ${matchedMedicine.time}\n${matchedMedicine.detail}\n${matchedMedicine.taken ? words.taken : words.pending}`;
    }

    const matchedReport = reports.find(item =>
      q.includes(item.title.toLowerCase())
    );

    if (matchedReport) {
      return `${matchedReport.title}\n${words.date}: ${matchedReport.date}\n${words.doctor}: ${matchedReport.doctor}`;
    }

    const matchedHistory = historyList.find(item =>
      q.includes(item.condition.toLowerCase())
    );

    if (matchedHistory) {
      return `${matchedHistory.condition}\n${words.date}: ${matchedHistory.date}\n${matchedHistory.notes}`;
    }

    return words.notFound;
  };

  const handleAskAI = (e) => {
    e.preventDefault();

    if (!aiInput.trim()) return;

    const query = aiInput.trim();

    const userMessage = {
      sender: "user",
      text: query,
    };

    const reply = findRecordReply(query);

    const aiMessage = {
      sender: "ai",
      text: reply,
    };

    setMessages(previous => [
      ...previous,
      userMessage,
      aiMessage,
    ]);

    setAiInput("");
  };

  const clearChat = () => {
    setMessages([
      {
        sender: "ai",
        text: words.greeting,
      },
    ]);
  };

  const quickQuestions = [
    {
      label: words.medicineQuestion,
      icon: Pill,
    },
    {
      label: words.reportQuestion,
      icon: FileText,
    },
    {
      label: words.historyQuestion,
      icon: History,
    },
  ];

  return (
    <div className="card-box ai-container">

      {/* Header */}
      <div className="card-header ai-header">

        <div className="ai-brand">
          <div className="ai-avatar">
            <Bot size={23} />
          </div>

          <div>
            <h3>{words.title}</h3>
            <p className="muted-text">{words.subtitle}</p>
          </div>
        </div>

        <div className="ai-header-actions">
          <span className="mode-pill">
            <Search size={14} />
            {words.synced}
          </span>

          <button
            type="button"
            className="icon-del"
            onClick={clearChat}
            title={words.clear}
            aria-label={words.clear}
          >
            <Trash2 size={17} />
          </button>
        </div>

      </div>

      {/* Quick Questions */}
      <div className="ai-quick-questions">

        {quickQuestions.map((question, index) => {
          const Icon = question.icon;

          return (
            <button
              type="button"
              key={index}
              className="ai-quick-btn"
              onClick={() => {
                setAiInput(question.label);
              }}
            >
              <Icon size={16} />
              {question.label}
            </button>
          );
        })}

      </div>

      {/* Chat Window */}
      <div className="chat-window">

        {messages.map((message, index) => (
          <div
            key={index}
            className={`chat-message ${message.sender}`}
          >

            {message.sender === "ai" && (
              <div className="chat-avatar">
                <Bot size={17} />
              </div>
            )}

            <div className={`chat-bubble ${message.sender}`}>
              {message.text}
            </div>

            {message.sender === "user" && (
              <div className="chat-avatar user-avatar">
                <UserRound size={17} />
              </div>
            )}

          </div>
        ))}

        <div ref={chatEndRef} />

      </div>

      {/* Input */}
      <form onSubmit={handleAskAI} className="chat-input-bar">

        <button
          type="button"
          className={`mic-btn ${isListening ? "listening" : ""}`}
          onClick={startVoiceSearch}
          title={words.listening}
          aria-label={words.listening}
        >
          <Mic size={19} />
        </button>

        <input
          type="text"
          placeholder={isListening ? words.listening : words.placeholder}
          value={aiInput}
          onChange={e => setAiInput(e.target.value)}
        />

        <button
          type="submit"
          className="primary-btn"
          disabled={!aiInput.trim()}
          aria-label={hindi ? "भेजें" : "Send"}
        >
          <Send size={17} />
        </button>

      </form>

      {/* Disclaimer */}
      <div className="ai-disclaimer">
        <Sparkles size={16} />
        <p>{words.safety}</p>
      </div>

    </div>
  );
}
