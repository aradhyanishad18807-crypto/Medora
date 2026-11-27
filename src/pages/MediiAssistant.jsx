
import { useState, useEffect, useRef } from "react";
import {
  Sparkles,
  Trash2,
  HeartPulse,
  Leaf,
  Stethoscope,
  ShieldCheck,
  Send,
  Plus,
  MessageSquare,
  Pencil,
  Check,
  X
} from "lucide-react";

import "./MediiAssistant.css";

const OWL_IMAGE = "/medora-owl.png";
const STORAGE_KEY = "medora_medii_chat_history";

const welcome = {
  English:
    "Hey! I'm Medii 💚 Ask me anything about health and wellness. I'm here to help you understand.",
  Hindi:
    "Hey! Main Medii hoon 💚 Health aur wellness ke baare mein kuch bhi poochho."
};

const questions = [
  {
    text: "Why is drinking water important?",
    icon: <HeartPulse size={18} />
  },
  {
    text: "How can I improve my sleep?",
    icon: <Leaf size={18} />
  },
  {
    text: "What is a balanced diet?",
    icon: <HeartPulse size={18} />
  },
  {
    text: "How can I manage stress?",
    icon: <Stethoscope size={18} />
  }
];

function MediiOwl({ className = "", alt = "Medii, your medical buddy!" }) {
  return (
    <div className={`medii-owl-wrapper ${className}`}>
      <img
        src={OWL_IMAGE}
        alt={alt}
        className="medii-real-owl"
      />
    </div>
  );
}

function MediiAssistant({ user, language = "English" }) {
  const [messages, setMessages] = useState([
    {
      role: "assistant",
      content: welcome[language] || welcome.English
    }
  ]);

  const [chats, setChats] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
    } catch {
      return [];
    }
  });

  const [activeChatId, setActiveChatId] = useState(null);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [editTitle, setEditTitle] = useState("");

  const chatEndRef = useRef(null);

  const welcomeMessage = {
    role: "assistant",
    content: welcome[language] || welcome.English
  };

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(chats));
  }, [chats]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({
      behavior: "smooth"
    });
  }, [messages, loading]);

  const updateHistory = (id, updatedMessages, title) => {
    setChats(prev => {
      const exists = prev.some(chat => chat.id === id);

      if (exists) {
        return prev.map(chat =>
          chat.id === id
            ? {
                ...chat,
                title: title || chat.title,
                messages: updatedMessages,
                updatedAt: Date.now()
              }
            : chat
        );
      }

      return [
        {
          id,
          title,
          messages: updatedMessages,
          updatedAt: Date.now()
        },
        ...prev
      ];
    });
  };

  const startNewChat = () => {
    if (loading) return;

    setActiveChatId(null);
    setMessages([welcomeMessage]);
    setInput("");
    setEditingId(null);
  };

  const openChat = chat => {
    if (loading) return;

    setActiveChatId(chat.id);
    setMessages(chat.messages);
    setInput("");
    setEditingId(null);
  };

  const renameChat = id => {
    const newTitle = editTitle.trim();

    if (!newTitle) return;

    setChats(prev =>
      prev.map(chat =>
        chat.id === id
          ? { ...chat, title: newTitle }
          : chat
      )
    );

    setEditingId(null);
    setEditTitle("");
  };

  const deleteChat = id => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this conversation?"
    );

    if (!confirmed) return;

    setChats(prev => prev.filter(chat => chat.id !== id));

    if (activeChatId === id) {
      setActiveChatId(null);
      setMessages([welcomeMessage]);
    }

    setEditingId(null);
  };

  const sendMessage = async (text = input) => {
    const message = text.trim();

    if (!message || loading) return;

    setInput("");

    const chatId =
      activeChatId ||
      (crypto.randomUUID
        ? crypto.randomUUID()
        : Date.now().toString());

    const isNewChat = !activeChatId;

    const updatedMessages = [
      ...(isNewChat ? [welcomeMessage] : messages),
      { role: "user", content: message }
    ];

    const chatTitle = isNewChat
      ? message.length > 42
        ? message.slice(0, 42) + "..."
        : message
      : chats.find(chat => chat.id === chatId)?.title || message;

    setActiveChatId(chatId);
    setMessages(updatedMessages);

    updateHistory(chatId, updatedMessages, chatTitle);

    setLoading(true);

    try {
      const response = await fetch(
        "http://localhost:5000/api/ai/chat",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            question: message,
            language,
            records: {},
            chatHistory: updatedMessages.slice(-10).map(item => ({
              role: item.role,
              content: item.content
            }))
          })
        }
      );

      const data = await response.json();

      if (!response.ok || !data.answer) {
        throw new Error(data.message || "AI service unavailable");
      }

      const finalMessages = [
        ...updatedMessages,
        {
          role: "assistant",
          content: data.answer
        }
      ];

      setMessages(finalMessages);
      updateHistory(chatId, finalMessages, chatTitle);

    } catch (error) {
      console.error("Medii AI Error:", error);

      const errorMessages = [
        ...updatedMessages,
        {
          role: "assistant",
          content:
            "I'm sorry! My AI connection isn't ready right now. Please check whether the MEDORA backend is running and try again. 💚"
        }
      ];

      setMessages(errorMessages);
      updateHistory(chatId, errorMessages, chatTitle);

    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="medii-page">

      {/* PAGE HEADING */}
      <div className="medii-heading">
        <div>
          <span className="medii-eyebrow">
            <Sparkles size={15} />
            MEDORA AI EXPERIENCE
          </span>

          <h1>
            Meet Medii <span>♡</span>
          </h1>

          <p>
            Your little companion for better health awareness.
          </p>
        </div>

        <button
          className="medii-clear"
          type="button"
          onClick={startNewChat}
          disabled={loading}
        >
          <Plus size={16} />
          New Chat
        </button>
      </div>

      {/* MAIN LAYOUT */}
      <div className="medii-chat-layout">

        {/* LEFT INTRO CARD */}
        <aside className="medii-character-card">

          <div className="medii-owl-container">
            <MediiOwl
              className="medii-main-owl"
              alt="Medii your medical buddy!"
            />
          </div>

          <span className="medii-online">
            <span />
            YOUR HEALTH BUDDY
          </span>

          <h2>Hey, I'm Medii!</h2>

          <p>
            Medii, your medical buddy! 💚
            Here to make health information easier
            to understand, one question at a time.
          </p>

          <div className="medii-character-tags">
            <span>
              <HeartPulse size={15} />
              Health Awareness
            </span>

            <span>
              <Leaf size={15} />
              Daily Wellness
            </span>

            <span>
              <Stethoscope size={15} />
              Health Education
            </span>
          </div>

          <div className="medii-character-note">
            <ShieldCheck size={19} />

            <span>
              Your health matters. Always consult
              a qualified healthcare professional
              for personal medical advice.
            </span>
          </div>

          {/* CHAT HISTORY */}
          <div className="medii-history">

            <div className="medii-history-heading">
              <h3>
                <MessageSquare size={17} />
                Chat History
              </h3>

              <span>{chats.length}</span>
            </div>

            <button
              type="button"
              className="medii-new-chat"
              onClick={startNewChat}
              disabled={loading}
            >
              <Plus size={16} />
              New Conversation
            </button>

            <div className="medii-history-list">

              {chats.length === 0 ? (
                <div className="medii-history-empty">
                  <MessageSquare size={22} />
                  <p>No conversations yet.</p>
                  <span>Your chats will appear here.</span>
                </div>
              ) : (
                chats.map(chat => (
                  <div
                    key={chat.id}
                    className={`medii-history-item ${
                      activeChatId === chat.id ? "active" : ""
                    }`}
                  >

                    {editingId === chat.id ? (
                      <div className="medii-rename-box">

                        <input
                          value={editTitle}
                          onChange={e => setEditTitle(e.target.value)}
                          autoFocus
                          onKeyDown={e => {
                            if (e.key === "Enter") {
                              renameChat(chat.id);
                            }

                            if (e.key === "Escape") {
                              setEditingId(null);
                            }
                          }}
                        />

                        <button
                          type="button"
                          onClick={() => renameChat(chat.id)}
                          aria-label="Save title"
                        >
                          <Check size={15} />
                        </button>

                        <button
                          type="button"
                          onClick={() => setEditingId(null)}
                          aria-label="Cancel rename"
                        >
                          <X size={15} />
                        </button>

                      </div>
                    ) : (
                      <>
                        <button
                          type="button"
                          className="medii-history-title"
                          onClick={() => openChat(chat)}
                          disabled={loading}
                          title={chat.title}
                        >
                          <MessageSquare size={15} />
                          <span>{chat.title}</span>
                        </button>

                        <div className="medii-history-actions">

                          <button
                            type="button"
                            title="Rename chat"
                            aria-label="Rename chat"
                            onClick={() => {
                              setEditingId(chat.id);
                              setEditTitle(chat.title);
                            }}
                          >
                            <Pencil size={14} />
                          </button>

                          <button
                            type="button"
                            title="Delete chat"
                            aria-label="Delete chat"
                            onClick={() => deleteChat(chat.id)}
                          >
                            <Trash2 size={14} />
                          </button>

                        </div>
                      </>
                    )}

                  </div>
                ))
              )}

            </div>
          </div>

        </aside>

        {/* RIGHT AI ASSISTANT */}
        <section className="medii-chat-card">

          <div className="medii-chat-header">

            <div className="medii-chat-avatar">
              <MediiOwl alt="Medii AI mascot" />
            </div>

            <div>
              <h3>Medii AI Assistant</h3>
              <span>
                Here to help you understand your health
              </span>
            </div>

            <span className="medii-status">
              ONLINE
            </span>

          </div>

          {/* CHAT MESSAGES */}
          <div className="medii-messages">

            {/* SUGGESTED QUESTIONS */}
            {messages.length === 1 && (
              <div className="medii-suggestions">

                <h3>Suggested Questions</h3>

                <p>
                  Choose a topic to start chatting with Medii.
                </p>

                <div className="medii-question-list">

                  {questions.map(q => (
                    <button
                      key={q.text}
                      type="button"
                      onClick={() => sendMessage(q.text)}
                      disabled={loading}
                    >
                      <span>{q.icon}</span>
                      <span>{q.text}</span>
                    </button>
                  ))}

                </div>
              </div>
            )}

            {messages.map((msg, index) => (
              <div
                key={index}
                className={`medii-message ${msg.role}`}
              >

                {msg.role === "assistant" && (
                  <div className="medii-small-avatar">
                    <MediiOwl alt="Medii" />
                  </div>
                )}

                <div className="medii-message-content">

                  <span>
                    {msg.role === "assistant" ? "Medii" : "You"}
                  </span>

                  <p>{msg.content}</p>

                </div>

              </div>
            ))}

            {loading && (
              <div className="medii-typing">

                <MediiOwl alt="Medii is thinking" />

                <span>Medii is thinking</span>

                <div className="medii-dots">
                  <i />
                  <i />
                  <i />
                </div>

              </div>
            )}

            <div ref={chatEndRef} />

          </div>

          {/* INPUT AREA */}
          <form
            className="medii-input-area"
            onSubmit={e => {
              e.preventDefault();
              sendMessage();
            }}
          >

            <input
              value={input}
              onChange={e => setInput(e.target.value)}
              placeholder="Ask Medii anything about health..."
              disabled={loading}
            />

            <button
              type="submit"
              disabled={!input.trim() || loading}
              aria-label="Send message"
            >
              <Send size={19} />
            </button>

          </form>

          <p className="medii-disclaimer">
            <ShieldCheck size={14} />
            Medii provides general health education,
            not medical diagnosis or treatment.
          </p>

        </section>
      </div>
    </div>
  );
}

export default MediiAssistant;
