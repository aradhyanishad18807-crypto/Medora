
import { useEffect, useMemo, useState } from "react";
import {
  LayoutDashboard, Pill, FileText, HeartPulse, Users, Bot, LogOut,
  Menu, X, CheckCircle2, Clock, Activity, UserRound, Bell,
  Trash2, ChevronRight, Upload, History, CalendarDays,
  Leaf, Sparkles, ArrowRight, ShieldCheck, ClipboardList
} from "lucide-react";
import MedicineTracker from "./MedicineTracker";
import MedicalReports from "../MedicalReports";
import "./Dashboard.css";

const STORE = "medora_dashboard_medicines";

const todayKey = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};

const isTakenToday = (medicine) => {
  return (
    medicine.takenDate === todayKey() ||
    (medicine.history || []).some(
      (entry) =>
        entry.date === todayKey() && entry.status === "Taken"
    )
  );
};

const translations = {
  English: {
    tagline: "YOUR HEALTH, OUR PRIORITY",
    hello: "Hello",
    subtitle: "Take a little step towards a healthier day.",
    pill: "Stay Healthy · Stay Happy",
    menu: "MAIN MENU",
    dashboard: "Dashboard",
    medicines: "Medicine Tracker",
    reports: "Medical Reports",
    history: "Health History",
    family: "Family Profiles",
    assistant: "AI Health Assistant",
    profile: "My Profile",
    logout: "Logout",
    quick: "QUICK ACCESS",
    setReminder: "Set a Reminder",
    upload: "Upload a Report",
    previous: "Previous Records",
    ai: "AI Assistant",
    familyCard: "Family Profiles",
    myProfile: "My Profile",
    overview: "YOUR HEALTH AT A GLANCE",
    upcoming: "Upcoming Medicines",
    recent: "Recently Added Reports",
    viewAll: "View all",
    noMedicines: "No medicine reminders added yet.",
    noReports: "Your recent reports will appear here.",
    healthTip: "Health Tip of the Day",
    tip: "Small healthy habits, practised regularly, can make a positive difference.",
    markTaken: "Mark Taken",
    taken: "Taken",
    delete: "Delete",
    sectionSoon: "This section is being prepared and will be available in the next phase.",
    backHome: "Back to Dashboard",
    today: "Today",
    welcomeBack: "Have a lovely day!",
    demo: "Preview · Features will be connected in the next phase.",
    takenToday: "Taken today",
    pending: "Pending",
    total: "Total medicines",
    reportDemo: "No reports uploaded yet"
  },

  Hindi: {
    tagline: "आपका स्वास्थ्य, हमारी प्राथमिकता",
    hello: "नमस्ते",
    subtitle: "स्वस्थ जीवन की ओर आज एक छोटा-सा कदम बढ़ाएँ।",
    pill: "स्वस्थ रहें · खुश रहें",
    menu: "मुख्य मेन्यू",
    dashboard: "डैशबोर्ड",
    medicines: "दवा प्रबंधन",
    reports: "चिकित्सा रिपोर्ट",
    history: "स्वास्थ्य इतिहास",
    family: "परिवार के सदस्य",
    assistant: "एआई स्वास्थ्य सहायक",
    profile: "मेरी प्रोफ़ाइल",
    logout: "लॉग आउट",
    quick: "त्वरित सुविधाएँ",
    setReminder: "दवा की याद दिलाएँ",
    upload: "रिपोर्ट अपलोड करें",
    previous: "पुराने रिकॉर्ड",
    ai: "एआई सहायक",
    familyCard: "परिवार के सदस्य",
    myProfile: "मेरी प्रोफ़ाइल",
    overview: "आपके स्वास्थ्य की एक झलक",
    upcoming: "आने वाली दवाएँ",
    recent: "हाल ही में जोड़ी गई रिपोर्टें",
    viewAll: "सभी देखें",
    noMedicines: "अभी तक दवा की कोई याद-दिहानी नहीं जोड़ी गई है।",
    noReports: "आपकी हाल की रिपोर्टें यहाँ दिखाई देंगी।",
    healthTip: "आज का स्वास्थ्य सुझाव",
    tip: "छोटी-छोटी अच्छी आदतें नियमित रूप से अपनाने से स्वास्थ्य बेहतर रखने में मदद मिल सकती है।",
    markTaken: "दवा ली",
    taken: "ले ली गई",
    delete: "हटाएँ",
    sectionSoon: "यह सुविधा तैयार की जा रही है और अगले चरण में उपलब्ध होगी।",
    backHome: "डैशबोर्ड पर वापस जाएँ",
    today: "आज",
    welcomeBack: "आपका दिन शुभ हो!",
    demo: "पूर्वावलोकन · सुविधाएँ अगले चरण में जोड़ी जाएँगी।",
    takenToday: "आज ली गईं",
    pending: "बाकी",
    total: "कुल दवाएँ",
    reportDemo: "अभी कोई रिपोर्ट अपलोड नहीं की गई है"
  }
};

function Dashboard({
  user,
  language,
  onLanguageChange,
  currentPage,
  onNavigate,
  onLogout
}) {
  const t = translations[language] || translations.English;
  const isHindi = language === "Hindi";
  const isHinglish = language === "Hinglish";

  const [sidebarOpen, setSidebarOpen] = useState(false);

  const [medicines, setMedicines] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(STORE) || "[]");
    } catch {
      return [];
    }
  });

  const [notice, setNotice] = useState("");

  useEffect(() => {
    localStorage.setItem(STORE, JSON.stringify(medicines));
  }, [medicines]);

  useEffect(() => {
    const refreshMedicines = () => {
      try {
        const saved = JSON.parse(localStorage.getItem(STORE) || "[]");
        if (Array.isArray(saved)) {
          setMedicines(saved);
        }
      } catch (error) {
        console.error("Medicine sync error:", error);
      }
    };

    window.addEventListener("medora-medicines-updated", refreshMedicines);
    window.addEventListener("storage", refreshMedicines);

    return () => {
      window.removeEventListener("medora-medicines-updated", refreshMedicines);
      window.removeEventListener("storage", refreshMedicines);
    };
  }, []);

  useEffect(() => {
    if (!("Notification" in window)) return;

    let lastCheckedAt = Date.now();

    const checkReminders = () => {
      const now = new Date();
      const currentDate = todayKey();

      if (Notification.permission !== "granted") {
        lastCheckedAt = now.getTime();
        return;
      }

      let savedMedicines = [];

      try {
        savedMedicines = JSON.parse(
          localStorage.getItem(STORE) || "[]"
        );
      } catch (error) {
        console.error("Could not read medicines:", error);
        return;
      }

      if (!Array.isArray(savedMedicines)) return;

      savedMedicines.forEach((medicine) => {
        if (medicine.startDate && medicine.startDate > currentDate) return;
        if (medicine.endDate && medicine.endDate < currentDate) return;

        if (medicine.frequency === "Weekly" && medicine.startDate) {
          const start = new Date(medicine.startDate + "T00:00:00");
          const today = new Date(currentDate + "T00:00:00");

          const daysPassed = Math.floor(
            (today - start) / (1000 * 60 * 60 * 24)
          );

          if (daysPassed < 0 || daysPassed % 7 !== 0) return;
        }

        const times = medicine.times?.length
          ? medicine.times
          : medicine.time
            ? [medicine.time]
            : [];

        times.forEach((time) => {
          if (!time) return;

          const [hours, minutes] = time.split(":").map(Number);

          if (
            !Number.isInteger(hours) ||
            !Number.isInteger(minutes) ||
            hours < 0 ||
            hours > 23 ||
            minutes < 0 ||
            minutes > 59
          ) {
            return;
          }

          const scheduledAt = new Date(now);
          scheduledAt.setHours(hours, minutes, 0, 0);

          const isDue =
            scheduledAt.getTime() > lastCheckedAt &&
            scheduledAt.getTime() <= now.getTime();

          if (!isDue) return;

          const alreadyHandled = (medicine.history || []).some(
            (entry) =>
              entry.date === currentDate &&
              entry.time === time &&
              ["Taken", "Skipped"].includes(entry.status)
          );

          if (alreadyHandled) return;

          const notificationKey =
            `medora-notified-${currentDate}-${medicine.id}-${time}`;

          if (localStorage.getItem(notificationKey)) return;

          try {
            const notification = new Notification(
              "MEDORA Medicine Reminder",
              {
                body: `${medicine.name} · ${medicine.dose || ""}\n${
                  medicine.note || "It's time for your medicine."
                }`,
                tag: notificationKey
              }
            );

            notification.onclick = () => {
              window.focus();
              notification.close();
            };

            localStorage.setItem(notificationKey, "1");
          } catch (error) {
            console.error("Notification failed:", error);
          }
        });
      });

      lastCheckedAt = now.getTime();
    };

    checkReminders();

    const timer = window.setInterval(checkReminders, 5000);

    return () => window.clearInterval(timer);
  }, []);

  const firstName =
    user?.name?.trim()?.split(/\s+/)[0] ||
    (isHindi ? "मित्र" : "there");

  const displayName =
    isHindi && firstName.toLowerCase() === "aradhya"
      ? "आराध्या"
      : firstName;

  const takenToday = useMemo(
    () => medicines.filter(isTakenToday).length,
    [medicines]
  );

  const upcomingMedicines = useMemo(
    () =>
      medicines
        .filter((m) => !isTakenToday(m))
        .slice()
        .sort((a, b) => (a.time || "").localeCompare(b.time || ""))
        .slice(0, 4),
    [medicines]
  );

  const navigation = [
    { id: "dashboard", label: t.dashboard, icon: LayoutDashboard },
    { id: "medicines", label: t.medicines, icon: Pill },
    { id: "reports", label: t.reports, icon: FileText },
    { id: "history", label: t.history, icon: HeartPulse },
    { id: "family", label: t.family, icon: Users },
    { id: "assistant", label: t.assistant, icon: Bot },
    { id: "my-profile", label: t.profile, icon: UserRound }
  ];

  const quickActions = [
    { id: "medicines", label: t.setReminder, icon: Pill, tone: "quick-card-dark" },
    { id: "reports", label: t.upload, icon: Upload, tone: "quick-card-light" },
    { id: "history", label: t.previous, icon: History, tone: "quick-card-light" },
    { id: "assistant", label: t.ai, icon: Bot, tone: "quick-card-dark" },
    { id: "family", label: t.familyCard, icon: Users, tone: "quick-card-light" },
    { id: "my-profile", label: t.myProfile, icon: UserRound, tone: "quick-card-light" }
  ];

  function navigate(page) {
    setSidebarOpen(false);
    setNotice("");
    onNavigate?.(page);
  }

  function deleteMedicine(id) {
    const confirmed = window.confirm(
      isHindi
        ? "क्या आप इस दवा को हटाना चाहते हैं?"
        : "Are you sure you want to delete this medicine?"
    );

    if (!confirmed) return;

    setMedicines((prev) => prev.filter((m) => m.id !== id));
  }

  function toggleMedicine(id) {
    setMedicines((prev) =>
      prev.map((m) => {
        if (m.id !== id) return m;

        const alreadyTaken = isTakenToday(m);

        if (Array.isArray(m.history)) {
          return {
            ...m,
            history: alreadyTaken
              ? m.history.filter(
                  (entry) =>
                    !(entry.date === todayKey() && entry.status === "Taken")
                )
              : [
                  ...m.history,
                  {
                    date: todayKey(),
                    time: m.time || "08:00",
                    status: "Taken"
                  }
                ]
          };
        }

        return {
          ...m,
          takenDate: alreadyTaken ? "" : todayKey()
        };
      })
    );
  }

  const dateText = new Date().toLocaleDateString(
    isHindi ? "hi-IN" : "en-IN",
    {
      weekday: "short",
      day: "2-digit",
      month: "short",
      year: "numeric"
    }
  );

  if (currentPage && currentPage !== "dashboard") {
    const active = navigation.find(
      (item) => item.id === currentPage
    );

    const PageIcon = active?.icon || LayoutDashboard;

    return (
      <div className="dashboard-layout" lang={isHindi ? "hi" : "en"}>
        {sidebarOpen && (
          <button
            className="sidebar-overlay"
            aria-label="Close navigation"
            onClick={() => setSidebarOpen(false)}
          />
        )}

        <aside className={`sidebar ${sidebarOpen ? "sidebar-open" : ""}`}>
          <div className="sidebar-brand">
            <span className="brand-mark">✦</span>
            <span>MEDORA</span>

            <button
              className="close-sidebar"
              onClick={() => setSidebarOpen(false)}
              aria-label="Close menu"
            >
              <X />
            </button>
          </div>

          <p className="sidebar-label">{t.menu}</p>

          <nav>
            {navigation.map((item) => {
              const Icon = item.icon;

              return (
                <button
                  key={item.id}
                  className={`nav-item ${currentPage === item.id ? "active" : ""}`}
                  onClick={() => navigate(item.id)}
                >
                  <Icon size={19} />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>

          <div className="sidebar-bottom">
            <button className="logout-btn" onClick={onLogout}>
              <LogOut size={19} />
              {t.logout}
            </button>
          </div>
        </aside>

        <main className="main-area">
          <header className="topbar">
            <button
              className="menu-btn"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open navigation"
              aria-expanded={sidebarOpen}
            >
              <Menu />
            </button>

            <div className="topbar-brand">
              MEDORA <span>♡</span>
            </div>

            <div className="topbar-right">
              <select
                aria-label="Select language"
                value={language}
                onChange={(e) => onLanguageChange(e.target.value)}
              >
                <option value="English">English</option>
                <option value="Hindi">हिन्दी</option>
                <option value="Hinglish">Hinglish</option>
              </select>

              <div className="user-mini">
                <span className="avatar">
                  <UserRound size={19} />
                </span>
                <strong>{user?.name || "User"}</strong>
              </div>
            </div>
          </header>

          <div className="page-content">
            {currentPage === "medicines" ? (
              <MedicineTracker language={language} />
            ) : currentPage === "reports" ? (
              <MedicalReports language={language} />
            ) : (
              <section className="coming-soon-card">
                <span className="coming-soon-icon">
                  <PageIcon size={34} />
                </span>

                <span className="section-tag">MEDORA</span>

                <h1>{active?.label || t.dashboard}</h1>

                <p>{t.sectionSoon}</p>

                <button
                  className="primary-btn"
                  onClick={() => navigate("dashboard")}
                >
                  <ArrowRight size={17} />
                  {t.backHome}
                </button>
              </section>
            )}
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="dashboard-layout" lang={isHindi ? "hi" : "en"}>
      {sidebarOpen && (
        <button
          className="sidebar-overlay"
          aria-label="Close navigation"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <aside className={`sidebar ${sidebarOpen ? "sidebar-open" : ""}`}>
        <div className="sidebar-brand">
          <span className="brand-mark">✦</span>
          <span>MEDORA</span>

          <button
            className="close-sidebar"
            onClick={() => setSidebarOpen(false)}
            aria-label="Close menu"
          >
            <X />
          </button>
        </div>

        <p className="sidebar-label">{t.menu}</p>

        <nav>
          {navigation.map((item) => {
            const Icon = item.icon;

            return (
              <button
                key={item.id}
                className={`nav-item ${currentPage === item.id ? "active" : ""}`}
                onClick={() => navigate(item.id)}
              >
                <Icon size={19} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="sidebar-bottom">
          <button className="logout-btn" onClick={onLogout}>
            <LogOut size={19} />
            {t.logout}
          </button>
        </div>
      </aside>

      <main className="main-area">
        <header className="topbar">
          <button
            className="menu-btn"
            onClick={() => setSidebarOpen(true)}
            aria-label="Open navigation"
            aria-expanded={sidebarOpen}
          >
            <Menu />
          </button>

          <div className="topbar-motto">
            <Leaf size={17} />
            <span>
              {isHindi
                ? "आपका स्वास्थ्य, हमारी प्राथमिकता"
                : "Your Health, Our Priority"} ♡
            </span>
          </div>

          <div className="topbar-right">
            <label className="language-select">
              <span>◎</span>
              <select
                aria-label="Select language"
                value={language}
                onChange={(e) => onLanguageChange(e.target.value)}
              >
                <option value="English">English</option>
                <option value="Hindi">हिन्दी</option>
                <option value="Hinglish">Hinglish</option>
              </select>
            </label>

            <div className="user-mini">
              <span className="avatar">
                <UserRound size={19} />
              </span>
              <strong>{user?.name || "User"}</strong>
            </div>
          </div>
        </header>

        <div className="page-content medora-home">
          {notice && (
            <div className="dashboard-notice" role="status">
              {notice}
            </div>
          )}

          {/* WELCOME SECTION */}
          <section className="medora-welcome">
            <div className="welcome-content">
              <span className="welcome-kicker">
                {isHindi ? "आपके MEDORA परिवार में स्वागत है" : "WELCOME TO YOUR MEDORA SPACE"}
              </span>

              <h1>
                {t.hello}, {displayName}!
              </h1>

              <p>{t.subtitle}</p>

              <span className="welcome-pill">
                <Sparkles size={15} />
                {t.pill}
              </span>
            </div>

            <div className="welcome-illustration">
              <img
                src="/medora-waving-owl.png"
                alt="MEDORA doctor owl mascot"
                className="welcome-owl"
              />
            </div>
          </section>

          {/* QUICK ACCESS */}
          <section className="quick-access-section">
            <div className="section-heading-row">
              <div>
                <span className="section-tag">{t.quick}</span>
                <h2>{isHindi ? "आपकी सुविधाएँ" : isHinglish ? "Aapki Quick Services" : "Your Quick Services"}</h2>
              </div>
              <span className="today-date">
                <CalendarDays size={15} />
                {dateText}
              </span>
            </div>

            <div className="quick-access-grid">
              {quickActions.map((action) => {
                const Icon = action.icon;

                return (
                  <button
                    className={`quick-access-card ${action.tone}`}
                    key={action.id}
                    onClick={() => navigate(action.id)}
                  >
                    <span className="quick-icon">
                      <Icon size={22} />
                    </span>
                    <strong>{action.label}</strong>
                    <ArrowRight size={16} className="quick-arrow" />
                  </button>
                );
              })}
            </div>
          </section>

          {/* DASHBOARD OVERVIEW */}
          <section className="health-overview-section">
            <div className="section-heading-row">
              <div>
                <span className="section-tag">{t.overview}</span>
                <h2>{isHindi ? "आपकी सेहत का हाल" : isHinglish ? "Aapki Health Overview" : "Your Health Overview"}</h2>
              </div>
            </div>

            <div className="dashboard-content-grid">
              {/* UPCOMING MEDICINES */}
              <article className="dashboard-panel upcoming-panel">
                <div className="panel-heading">
                  <div>
                    <span className="panel-icon">
                      <Pill size={20} />
                    </span>
                    <h3>{t.upcoming}</h3>
                  </div>

                  <button onClick={() => navigate("medicines")}>
                    {t.viewAll}
                    <ArrowRight size={15} />
                  </button>
                </div>

                {upcomingMedicines.length === 0 ? (
                  <div className="empty-state">
                    <span className="empty-state-icon">
                      <CheckCircle2 size={25} />
                    </span>
                    <p>{t.noMedicines}</p>
                  </div>
                ) : (
                  <div className="upcoming-list">
                    {upcomingMedicines.map((medicine) => (
                      <div className="medicine-preview-item" key={medicine.id}>
                        <span className="medicine-preview-icon">
                          <Pill size={19} />
                        </span>

                        <div className="medicine-preview-info">
                          <strong>{medicine.name}</strong>
                          <small>
                            {medicine.dose || ""}
                            {medicine.time ? ` · ${medicine.time}` : ""}
                          </small>
                        </div>

                        <div className="medicine-preview-actions">
                          <button
                            className="taken-action"
                            onClick={() => toggleMedicine(medicine.id)}
                            title={t.markTaken}
                            aria-label={`${t.markTaken}: ${medicine.name}`}
                          >
                            <CheckCircle2 size={18} />
                          </button>

                          <button
                            className="delete-action"
                            onClick={() => deleteMedicine(medicine.id)}
                            title={t.delete}
                            aria-label={`${t.delete}: ${medicine.name}`}
                          >
                            <Trash2 size={17} />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                <button
                  className="panel-bottom-link"
                  onClick={() => navigate("medicines")}
                >
                  {t.setReminder}
                  <ArrowRight size={16} />
                </button>
              </article>

              {/* REPORTS PREVIEW */}
              <article className="dashboard-panel reports-panel">
                <div className="panel-heading">
                  <div>
                    <span className="panel-icon report-icon">
                      <FileText size={20} />
                    </span>
                    <h3>{t.recent}</h3>
                  </div>

                  <button onClick={() => navigate("reports")}>
                    {t.viewAll}
                    <ArrowRight size={15} />
                  </button>
                </div>

                <div className="report-preview">
                  <span className="report-file-icon">
                    <FileText size={26} />
                  </span>

                  <div>
                    <strong>{t.reportDemo}</strong>
                    <small>PDF · JPG · PNG</small>
                  </div>

                  <Upload size={19} />
                </div>

                <button
                  className="report-upload-action"
                  onClick={() => navigate("reports")}
                >
                  <Upload size={17} />
                  {t.upload}
                </button>
              </article>
            </div>
          </section>

          {/* HEALTH NEWS */}
          <section className="health-content-section health-news-section">
            <div className="health-section-heading">
              <div>
                <span className="section-tag">
                  {isHindi ? "स्वास्थ्य जागरूकता" : isHinglish ? "HEALTH JAANKARI" : "HEALTH AWARENESS"}
                </span>

                <h2>
                  {isHindi ? "स्वास्थ्य समाचार एवं जानकारी" : "Health News & Updates"}
                </h2>

                <p>
                  {isHindi
                    ? "स्वास्थ्य से जुड़ी उपयोगी और जागरूकता-आधारित जानकारी।"
                    : isHinglish
                      ? "Health se judi useful awareness updates."
                      : "Useful awareness updates about health and wellbeing."}
                </p>
              </div>

              <span className="health-count">
                12 {isHindi ? "जानकारियाँ" : "Updates"}
              </span>
            </div>

            <div className="health-news-grid">
              {[
                {
                  icon: "♡",
                  tone: "pastel-rose",
                  en: "Heart Health Awareness",
                  hi: "हृदय स्वास्थ्य जागरूकता",
                  hg: "Heart health ka dhyan",
                  desc: "Learn about everyday habits that support heart health.",
                  dhi: "दिल की सेहत के लिए अच्छी रोज़मर्रा की आदतों के बारे में जानें।",
                  dhg: "Roz ki healthy habits se heart ko support karein."
                },
                {
                  icon: "◉",
                  tone: "pastel-lilac",
                  en: "World Diabetes Awareness",
                  hi: "मधुमेह जागरूकता",
                  hg: "Diabetes awareness",
                  desc: "Understand risk factors and the value of regular check-ups.",
                  dhi: "जोखिम के कारणों और नियमित जाँच के महत्व को समझें।",
                  dhg: "Risk factors aur regular check-up ki importance samjhein."
                },
                {
                  icon: "☼",
                  tone: "pastel-yellow",
                  en: "Mental Well-being",
                  hi: "मानसिक स्वास्थ्य",
                  hg: "Mental well-being",
                  desc: "Mental wellbeing is an important part of overall health.",
                  dhi: "मानसिक स्वास्थ्य, संपूर्ण स्वास्थ्य का एक महत्वपूर्ण हिस्सा है।",
                  dhg: "Mental wellbeing overall health ka important part hai."
                },
                {
                  icon: "✚",
                  tone: "pastel-mint",
                  en: "Importance of Vaccination",
                  hi: "टीकाकरण का महत्व",
                  hg: "Vaccination kyun zaroori hai",
                  desc: "Vaccines help protect individuals and communities from diseases.",
                  dhi: "टीके लोगों और समुदायों को कई बीमारियों से बचाने में मदद करते हैं।",
                  dhg: "Vaccines kai diseases se protection mein help karte hain."
                },
                {
                  icon: "☁",
                  tone: "pastel-blue",
                  en: "Seasonal Flu Prevention",
                  hi: "मौसमी फ्लू से बचाव",
                  hg: "Seasonal flu se bachav",
                  desc: "Know simple ways to reduce the spread of seasonal infections.",
                  dhi: "मौसमी संक्रमणों के फैलाव को कम करने के आसान तरीके जानें।",
                  dhg: "Seasonal infection ka spread kam karne ke simple tareeke."
                },
                {
                  icon: "♀",
                  tone: "pastel-peach",
                  en: "Women's Health Awareness",
                  hi: "महिला स्वास्थ्य जागरूकता",
                  hg: "Women's health awareness",
                  desc: "Timely health information and check-ups matter at every age.",
                  dhi: "हर उम्र में सही स्वास्थ्य जानकारी और जाँच महत्वपूर्ण हैं।",
                  dhg: "Har age mein sahi health info aur check-up important hain."
                },
                {
                  icon: "♡",
                  tone: "pastel-lilac",
                  en: "Children's Nutrition",
                  hi: "बच्चों का पोषण",
                  hg: "Children's nutrition",
                  desc: "Balanced meals support children's growth and development.",
                  dhi: "संतुलित भोजन बच्चों के विकास में मदद करता है।",
                  dhg: "Balanced meals bachchon ki growth mein help karte hain."
                },
                {
                  icon: "☾",
                  tone: "pastel-blue",
                  en: "Healthy Sleep Research",
                  hi: "स्वस्थ नींद",
                  hg: "Healthy sleep",
                  desc: "Sleep supports learning, mood, and general wellbeing.",
                  dhi: "नींद सीखने, मनोदशा और सामान्य स्वास्थ्य को सहारा देती है।",
                  dhg: "Sleep learning, mood aur wellbeing ko support karti hai."
                },
                {
                  icon: "☘",
                  tone: "pastel-sage",
                  en: "Air Pollution & Lung Health",
                  hi: "वायु प्रदूषण और फेफड़ों का स्वास्थ्य",
                  hg: "Air pollution aur lung health",
                  desc: "Air quality can affect breathing and respiratory health.",
                  dhi: "हवा की गुणवत्ता साँस और फेफड़ों के स्वास्थ्य को प्रभावित कर सकती है।",
                  dhg: "Air quality breathing aur lungs ko affect kar sakti hai."
                },
                {
                  icon: "❋",
                  tone: "pastel-yellow",
                  en: "Food Safety Awareness",
                  hi: "खाद्य सुरक्षा जागरूकता",
                  hg: "Food safety awareness",
                  desc: "Safe food handling and clean water help prevent illness.",
                  dhi: "खाने को सुरक्षित रखना और साफ पानी बीमारियों से बचाव में मदद करते हैं।",
                  dhg: "Safe food handling aur clean water illness se bachate hain."
                },
                {
                  icon: "✧",
                  tone: "pastel-peach",
                  en: "Oral Health Awareness",
                  hi: "मौखिक स्वास्थ्य जागरूकता",
                  hg: "Oral health awareness",
                  desc: "Daily oral hygiene and dental visits help maintain healthy teeth.",
                  dhi: "रोज़ाना मुँह की सफाई और दाँतों की जाँच जरूरी है।",
                  dhg: "Daily oral hygiene aur dental visits zaroori hain."
                },
                {
                  icon: "＋",
                  tone: "pastel-mint",
                  en: "Regular Health Check-ups",
                  hi: "नियमित स्वास्थ्य जाँच",
                  hg: "Regular health check-up",
                  desc: "Routine check-ups can help identify some concerns early.",
                  dhi: "नियमित जाँच से कुछ स्वास्थ्य समस्याओं का जल्दी पता चल सकता है।",
                  dhg: "Regular check-up se kuch problems ka early pata chal sakta hai."
                }
              ].map((item, index) => (
                <article
                  className={`health-info-card ${item.tone}`}
                  key={item.en}
                >
                  <span className="health-card-icon">{item.icon}</span>
                  <span className="health-card-number">
                    {String(index + 1).padStart(2, "0")}
                  </span>

                  <h3>
                    {isHindi ? item.hi : isHinglish ? item.hg : item.en}
                  </h3>

                  <p>
                    {isHindi ? item.dhi : isHinglish ? item.dhg : item.desc}
                  </p>
                </article>
              ))}
            </div>

            <p className="health-content-note">
              {isHindi
                ? "शैक्षिक जागरूकता सामग्री · यह लाइव समाचार फ़ीड नहीं है।"
                : isHinglish
                  ? "Educational awareness content · Ye live news feed nahi hai."
                  : "Educational awareness content · This is not a live news feed."}
            </p>
          </section>

          {/* HEALTH TIPS */}
          <section className="health-content-section health-tips-section">
            <div className="health-section-heading">
              <div>
                <span className="section-tag">
                  {isHindi ? "रोज़मर्रा की देखभाल" : isHinglish ? "DAILY CARE" : "DAILY WELLNESS"}
                </span>

                <h2>{isHindi ? "स्वास्थ्य सुझाव" : "Health Tips"}</h2>

                <p>
                  {isHindi
                    ? "छोटी और आसान आदतें, जो सेहत का ध्यान रखने में मदद करें।"
                    : isHinglish
                      ? "Chhoti aur easy habits jo health ka dhyan rakhne mein help karein."
                      : "Small, practical habits that can support your wellbeing."}
                </p>
              </div>

              <span className="health-count">
                11 {isHindi ? "सुझाव" : "Tips"}
              </span>
            </div>

            <div className="health-tips-grid">
              {[
                {
                  icon: "💧",
                  tone: "pastel-blue",
                  en: "Stay Hydrated",
                  hi: "पर्याप्त पानी पिएँ",
                  hg: "Enough paani piyo",
                  desc: "Drink water regularly and pay attention to your thirst.",
                  dhi: "नियमित रूप से पानी पिएँ और प्यास लगने पर ध्यान दें।",
                  dhg: "Regular paani piyo aur pyaas ko ignore mat karo."
                },
                {
                  icon: "☾",
                  tone: "pastel-lilac",
                  en: "Keep a Sleep Routine",
                  hi: "नींद का नियमित समय रखें",
                  hg: "Sleep routine banao",
                  desc: "Try to sleep and wake up at a consistent time.",
                  dhi: "सोने और जागने का समय नियमित रखने की कोशिश करें।",
                  dhg: "Sone aur uthne ka time mostly same rakhne ki koshish karo."
                },
                {
                  icon: "🥗",
                  tone: "pastel-mint",
                  en: "Eat Balanced Meals",
                  hi: "संतुलित भोजन करें",
                  hg: "Balanced meals khao",
                  desc: "Include a variety of fruits, vegetables, and other nourishing foods.",
                  dhi: "फल, सब्ज़ियाँ और पौष्टिक खाद्य पदार्थ भोजन में शामिल करें।",
                  dhg: "Meals mein fruits, vegetables aur nutritious food include karo."
                },
                {
                  icon: "✋",
                  tone: "pastel-peach",
                  en: "Wash Hands Properly",
                  hi: "हाथ अच्छी तरह धोएँ",
                  hg: "Hands properly wash karo",
                  desc: "Wash hands with soap, especially before eating and after using the toilet.",
                  dhi: "खाने से पहले और शौचालय के बाद साबुन से हाथ धोएँ।",
                  dhg: "Khaane se pehle aur washroom ke baad soap se hands wash karo."
                },
                {
                  icon: "▣",
                  tone: "pastel-yellow",
                  en: "Take Screen Breaks",
                  hi: "स्क्रीन से बीच-बीच में विराम लें",
                  hg: "Screen breaks lo",
                  desc: "Look away from screens regularly and give your eyes a break.",
                  dhi: "स्क्रीन से नियमित विराम लें और आँखों को आराम दें।",
                  dhg: "Screen se beech-beech mein break lo aur eyes ko rest do."
                },
                {
                  icon: "✧",
                  tone: "pastel-lilac",
                  en: "Maintain Oral Hygiene",
                  hi: "मुँह की सफाई रखें",
                  hg: "Oral hygiene maintain karo",
                  desc: "Brush twice daily and follow your dentist's advice.",
                  dhi: "दिन में दो बार ब्रश करें और दंत चिकित्सक की सलाह मानें।",
                  dhg: "Din mein do baar brush karo aur dentist ki advice follow karo."
                },
                {
                  icon: "♧",
                  tone: "pastel-sage",
                  en: "Stay Physically Active",
                  hi: "शारीरिक रूप से सक्रिय रहें",
                  hg: "Active raho",
                  desc: "Choose enjoyable movement that suits your ability and routine.",
                  dhi: "अपनी क्षमता और दिनचर्या के अनुसार आनंददायक गतिविधि चुनें।",
                  dhg: "Apni ability aur routine ke hisaab se enjoyable movement choose karo."
                },
                {
                  icon: "☀",
                  tone: "pastel-yellow",
                  en: "Spend Time Outdoors Safely",
                  hi: "सुरक्षित तरीके से बाहर समय बिताएँ",
                  hg: "Safe tareeke se outdoors time bitao",
                  desc: "Enjoy fresh air while using sun protection when needed.",
                  dhi: "ज़रूरत के अनुसार धूप से बचाव करते हुए बाहर समय बिताएँ।",
                  dhg: "Zaroorat par sun protection use karke fresh air enjoy karo."
                },
                {
                  icon: "▤",
                  tone: "pastel-peach",
                  en: "Organize Your Medicines",
                  hi: "दवाओं को व्यवस्थित रखें",
                  hg: "Medicines organize rakho",
                  desc: "Keep medicines in their original packaging and follow prescribed directions.",
                  dhi: "दवाओं को उनके मूल पैक में रखें और डॉक्टर के निर्देशों का पालन करें।",
                  dhg: "Medicines original pack mein rakho aur prescribed directions follow karo."
                },
                {
                  icon: "❋",
                  tone: "pastel-mint",
                  en: "Maintain Personal Hygiene",
                  hi: "व्यक्तिगत स्वच्छता रखें",
                  hg: "Personal hygiene maintain karo",
                  desc: "Keep your body, clothes, and frequently used items clean.",
                  dhi: "शरीर, कपड़ों और रोज़ इस्तेमाल की चीज़ों को साफ रखें।",
                  dhg: "Body, clothes aur daily-use items clean rakho."
                },
                {
                  icon: "♡",
                  tone: "pastel-rose",
                  en: "Don't Ignore Persistent Symptoms",
                  hi: "लगातार बने लक्षणों को नज़रअंदाज़ न करें",
                  hg: "Persistent symptoms ignore mat karo",
                  desc: "Speak with a qualified healthcare professional about symptoms that persist or worry you.",
                  dhi: "लगातार बने रहने वाले या परेशान करने वाले लक्षणों पर योग्य स्वास्थ्य विशेषज्ञ से बात करें।",
                  dhg: "Symptoms continue hon ya concern ho toh qualified health professional se baat karo."
                }
              ].map((item, index) => (
                <article
                  className={`health-info-card tip-info-card ${item.tone}`}
                  key={item.en}
                >
                  <span className="health-card-icon">{item.icon}</span>
                  <span className="health-card-number">
                    {String(index + 1).padStart(2, "0")}
                  </span>

                  <h3>
                    {isHindi ? item.hi : isHinglish ? item.hg : item.en}
                  </h3>

                  <p>
                    {isHindi ? item.dhi : isHinglish ? item.dhg : item.desc}
                  </p>
                </article>
              ))}
            </div>

            <p className="health-content-note">
              {isHindi
                ? "ये सामान्य स्वास्थ्य सुझाव हैं और व्यक्तिगत चिकित्सकीय सलाह का विकल्प नहीं हैं।"
                : isHinglish
                  ? "Ye general health tips hain, personal medical advice ka replacement nahi."
                  : "These are general wellness tips, not a substitute for personal medical advice."}
            </p>
          </section>

          {/* EMERGENCY ASSISTANCE */}
          <section className="emergency-card">
            <div className="emergency-heading">
              <span className="emergency-icon">
                <HeartPulse size={25} />
              </span>

              <div>
                <span className="feature-kicker">
                  {isHindi ? "तुरंत सहायता" : isHinglish ? "JALDI MADAD" : "QUICK MEDICAL HELP"}
                </span>

                <h2>Emergency Assistance</h2>

                <p>
                  {isHindi
                    ? "आपात स्थिति में उपलब्ध आधिकारिक सहायता नंबर।"
                    : isHinglish
                      ? "Medical emergency mein official help numbers."
                      : "Verified public emergency support numbers in India."}
                </p>
              </div>
            </div>

            <div className="emergency-number-grid">
              <a className="emergency-number" href="tel:112">
                <span>112</span>
                <strong>
                  {isHindi ? "राष्ट्रीय आपातकालीन सहायता" : "National Emergency Support"}
                </strong>
                <small>
                  {isHindi ? "स्वास्थ्य सहित आपात सेवाएँ" : "Emergency response, including health"}
                </small>
                <b>
                  {isHindi ? "कॉल करें" : "Call now"} <ArrowRight size={14} />
                </b>
              </a>

              <a className="emergency-number" href="tel:108">
                <span>108</span>
                <strong>{isHindi ? "एम्बुलेंस सेवा" : "Ambulance Service"}</strong>
                <small>
                  {isHindi ? "राज्य के अनुसार उपलब्धता" : "Availability may vary by state"}
                </small>
                <b>
                  {isHindi ? "कॉल करें" : "Call now"} <ArrowRight size={14} />
                </b>
              </a>

              <a className="emergency-number" href="tel:102">
                <span>102</span>
                <strong>
                  {isHindi ? "राष्ट्रीय एम्बुलेंस सेवा" : "National Ambulance Service"}
                </strong>
                <small>
                  {isHindi ? "मुख्यतः बुनियादी रोगी परिवहन" : "Primarily basic patient transport"}
                </small>
                <b>
                  {isHindi ? "कॉल करें" : "Call now"} <ArrowRight size={14} />
                </b>
              </a>
            </div>

            <p className="emergency-disclaimer">
              {isHindi
                ? "गंभीर आपात स्थिति में 112 पर कॉल करें।"
                : "For an immediate emergency, call 112. Numbers 108/102 availability and services can vary by state."}
            </p>
          </section>

          {/* HEALTH SUMMARY */}
          <section className="health-summary-card">
            <div className="summary-title">
              <Activity size={22} />
              <h2>{isHindi ? "स्वास्थ्य सारांश" : "Health Summary"}</h2>
            </div>

            <div className="summary-stats">
              <div>
                <Pill />
                <strong>{medicines.length}</strong>
                <small>{t.total}</small>
              </div>

              <div>
                <CheckCircle2 />
                <strong>{takenToday}</strong>
                <small>{t.takenToday}</small>
              </div>

              <div>
                <ShieldCheck />
                <strong>{Math.max(medicines.length - takenToday, 0)}</strong>
                <small>{t.pending}</small>
              </div>
            </div>

            <button
              className="summary-link"
              onClick={() => navigate("history")}
            >
              {t.previous}
              <ArrowRight size={15} />
            </button>
          </section>

          {/* FOOTER */}
          <footer className="medora-footer">
            <Leaf size={20} />

            <span>
              {isHindi
                ? "आपका स्वस्थ रहना, हमारी प्राथमिकता है।"
                : "Your well-being, our priority."} ♡
            </span>

            <Leaf size={20} />
          </footer>
        </div>
      </main>
    </div>
  );
}

export default Dashboard;
