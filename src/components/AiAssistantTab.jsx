
import { useState, useRef, useEffect } from "react";
import {
  Search,
  Mic,
  Send,
  UserRound,
  Trash2,
  Sparkles,
  Pill,
  FileText,
  History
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
      ? "अपने स्वास्थ्य रिकॉर्ड और सामान्य स्वास्थ्य सवाल पूछें।"
      : "Ask about your saved health records and general health questions.",

    synced: hindi ? "रिकॉर्ड उपलब्ध" : "Records Available",

    placeholder: hindi
      ? "अपना सवाल यहाँ लिखें..."
      : "Type your question here...",

    greeting: hindi
      ? "नमस्ते! मैं MEDORA AI हूँ। आप अपनी दवाइयों, मेडिकल रिपोर्ट्स और स्वास्थ्य इतिहास के बारे में पूछ सकते हैं।"
      : "Namaste! I'm MEDORA AI. You can ask me about your medicines, medical reports and health history.",

    medicineQuestion: hindi ? "मेरी दवाइयाँ बताओ" : "Show my medicines",

    reportQuestion: hindi ? "मेरी रिपोर्ट्स बताओ" : "Show my reports",

    historyQuestion: hindi
      ? "मेरा स्वास्थ्य इतिहास बताओ"
      : "Show my health history",

    clear: hindi ? "चैट साफ़ करें" : "Clear Chat",

    listening: hindi ? "सुन रहा हूँ..." : "Listening...",

    micError: hindi
      ? "आवाज़ पहचानने की सुविधा इस ब्राउज़र में उपलब्ध नहीं है।"
      : "Voice recognition is not supported in this browser.",

    safety: hindi
      ? "यह AI जानकारी समझने में मदद करता है। यह डॉक्टर की सलाह या बीमारी की पहचान का विकल्प नहीं है।"
      : "MEDORA AI helps explain information. It does not replace professional medical advice or diagnose conditions.",

    thinking: hindi
      ? "MEDORA AI जवाब तैयार कर रहा है..."
      : "MEDORA AI is preparing your response...",

    error: hindi
      ? "अभी AI से जवाब नहीं मिल पाया। कृपया दोबारा कोशिश करें।"
      : "Unable to get an AI response right now. Please try again.",
  };

  const [aiInput, setAiInput] = useState("");
  const [isListening, setIsListening] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const recognitionRef = useRef(null);
  const chatEndRef = useRef(null);

  const [messages, setMessages] = useState([
    { sender: "ai", text: words.greeting }
  ]);

  // Scroll to latest message
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({
      behavior: "smooth",
      block: "end",
    });
  }, [messages, isLoading]);

  // Update greeting when language changes
  useEffect(() => {
    setMessages([
      { sender: "ai", text: words.greeting }
    ]);
  }, [language]);

  // Stop voice recognition when component unmounts
  useEffect(() => {
    return () => {
      recognitionRef.current?.stop();
    };
  }, []);

  // Voice input
  const startVoiceSearch = () => {
    const SpeechRecognition =
      window.SpeechRecognition ||
      window.webkitSpeechRecognition;

    if (!SpeechRecognition) {
      setMessages(previous => [
        ...previous,
        { sender: "ai", text: words.micError }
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

  // Prepare saved records for AI
  const getRecordsContext = () => {
    return {
      medicines: reminders.map(item => ({
        name: item.title || "Medicine",
        time: item.time || "Not specified",
        details: item.detail || "",
        taken: Boolean(item.taken),
      })),

      reports: reports.map(item => ({
        name: item.title || item.name || "Medical Report",
        date: item.date || "Not specified",
        doctor: item.doctor || "Not specified",
        category: item.category || "Not specified",
      })),

      healthHistory: historyList.map(item => ({
        condition: item.condition || "Not specified",
        date: item.date || "Not specified",
        notes: item.notes || "",
      })),
    };
  };

  // Send question to Gemini backend
  const handleAskAI = async (e, customQuestion) => {
    e?.preventDefault();

    const query = (customQuestion || aiInput).trim();

    if (!query || isLoading) return;

    setMessages(previous => [
      ...previous,
      { sender: "user", text: query }
    ]);

    setAiInput("");
    setIsLoading(true);

    try {
      const response = await fetch(
        "http://localhost:5000/api/ai/chat",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            question: query,
            language,
            records: getRecordsContext(),
            chatHistory: messages.slice(-8).map(item => ({
              role: item.sender === "user" ? "user" : "model",
              text: item.text,
            })),
          }),
        }
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "AI request failed");
      }

      setMessages(previous => [
        ...previous,
        {
          sender: "ai",
          text: data.answer || words.error,
        }
      ]);

    } catch (error) {
      console.error("MEDORA AI ERROR:", error);

      setMessages(previous => [
        ...previous,
        {
          sender: "ai",
          text: words.error,
        }
      ]);

    } finally {
      setIsLoading(false);
    }
  };

  // Clear chat
  const clearChat = () => {
    setMessages([
      { sender: "ai", text: words.greeting }
    ]);
  };

  const quickQuestions = [
    { label: words.medicineQuestion, icon: Pill },
    { label: words.reportQuestion, icon: FileText },
    { label: words.historyQuestion, icon: History },
  ];

  // Reusable MEDORA Owl
  const OwlAvatar = ({ className = "" }) => (
    <img
      src="/medora-owl.png"
      alt="MEDORA AI Owl"
      className={className}
      style={{
        width: "100%",
        height: "100%",
        objectFit: "contain",
        display: "block",
      }}
    />
  );

  return (
    <div className="card-box ai-container">

      {/* Header */}
      <div className="card-header ai-header">

        <div className="ai-brand">

          <div className="ai-avatar">
            <OwlAvatar />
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
              disabled={isLoading}
              onClick={() => handleAskAI(null, question.label)}
            >
              <Icon size={16} />
              {question.label}
            </button>
          );
        })}

      </div>

      {/* Chat Window */}
      <div className="chat-window">

        {messages.map((item, index) => (

          <div
            key={index}
            className={`chat-message ${item.sender}`}
          >

            {item.sender === "ai" && (
              <div className="chat-avatar">
                <OwlAvatar />
              </div>
            )}

            <div className={`chat-bubble ${item.sender}`}>
              {item.text}
            </div>

            {item.sender === "user" && (
              <div className="chat-avatar user-avatar">
                <UserRound size={17} />
              </div>
            )}

          </div>

        ))}

        {/* AI Loading */}
        {isLoading && (

          <div className="chat-message ai">

            <div className="chat-avatar">
              <OwlAvatar />
            </div>

            <div className="chat-bubble ai">
              {words.thinking}
            </div>

          </div>

        )}

        <div ref={chatEndRef} />

      </div>

      {/* Chat Input */}
      <form
        onSubmit={handleAskAI}
        className="chat-input-bar"
      >

        <button
          type="button"
          className={`mic-btn ${isListening ? "listening" : ""}`}
          onClick={startVoiceSearch}
          title={words.listening}
          aria-label={words.listening}
          disabled={isLoading}
        >
          <Mic size={19} />
        </button>

        <input
          type="text"
          placeholder={
            isListening ? words.listening : words.placeholder
          }
          value={aiInput}
          onChange={e => setAiInput(e.target.value)}
          disabled={isLoading}
        />

        <button
          type="submit"
          className="primary-btn"
          disabled={!aiInput.trim() || isLoading}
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
