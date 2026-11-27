
import React from "react";
import {
  ArrowRight,
  HeartPulse,
  FileText,
  Pill,
  History,
  Users,
  Bell,
  Bot,
  QrCode,
  ChartNoAxesCombined,
  ScanText,
  Sparkles,
  CheckCircle2,
  Stethoscope,
  Activity,
  ShieldCheck
} from "lucide-react";

import owl from "../assets/medora-owl.png";
import "./LandingPage.css";

const features = [
  {
    icon: FileText,
    title: "Medical Reports",
    description:
      "Store and access your medical reports in one organized place.",
    tag: "Health Records"
  },
  {
    icon: Pill,
    title: "Medicine Tracker",
    description:
      "Manage your medicines, dosage details and daily reminders.",
    tag: "Daily Care"
  },
  {
    icon: History,
    title: "Health History",
    description:
      "Keep track of your health journey and previous medical records.",
    tag: "Your Journey"
  },
  {
    icon: Users,
    title: "Family Profiles",
    description:
      "Organize health information for your family members.",
    tag: "Family Care"
  },
  {
    icon: Bot,
    title: "AI Health Assistant",
    description:
      "Get simple explanations and helpful health-related guidance.",
    tag: "Smart Support"
  },
  {
    icon: Bell,
    title: "Smart Reminders",
    description:
      "Stay updated with medicine schedules and important notifications.",
    tag: "Stay Updated"
  },
  {
    icon: QrCode,
    title: "Emergency Health Card",
    description:
      "Keep essential emergency health information accessible through a QR code.",
    tag: "Emergency Ready"
  },
  {
    icon: ChartNoAxesCombined,
    title: "Report Comparison",
    description:
      "Compare your previous medical reports through visual charts.",
    tag: "Health Insights"
  },
  {
    icon: ScanText,
    title: "Prescription Auto Fill",
    description:
      "Extract medicine information from uploaded prescriptions for review.",
    tag: "Smart Tracking"
  },
  {
    icon: Sparkles,
    title: "Report Explainer",
    description:
      "Understand medical report terminology in simple Hindi or English.",
    tag: "Easy Understanding"
  }
];

function LandingPage({ onGetStarted }) {
  const scrollToFeatures = () => {
    document.getElementById("medora-features")?.scrollIntoView({
      behavior: "smooth"
    });
  };

  return (
    <main className="landing-page">

      {/* NAVBAR */}

      <nav className="landing-navbar">

        <a href="#home" className="landing-logo">
          <span className="logo-symbol">
            <img src={owl} alt="MEDORA Owl Logo" />
          </span>

          <span>
            MEDORA
            <small>YOUR HEALTH COMPANION</small>
          </span>
        </a>

        <div className="landing-nav-links">
          <a href="#home">Home</a>
          <a href="#about">About</a>
          <a href="#medora-features">Features</a>
        </div>

        <button
          className="nav-start-btn"
          onClick={onGetStarted}
        >
          Get Started <ArrowRight size={16} />
        </button>

      </nav>

      {/* HERO SECTION */}

      <section className="landing-hero" id="home">

        <div className="hero-background-circle circle-one" />
        <div className="hero-background-circle circle-two" />

        <div className="hero-content">

          <div className="hero-badge">
            <Sparkles size={14} />
            YOUR PERSONAL HEALTH COMPANION
          </div>

          <h1>
            Your Health,
            <br />
            Your Care,
            <br />
            <span>All in One Place.</span>
          </h1>

          <p className="hero-description">
            Taking care of your health should feel simple.
            MEDORA brings your medical reports, medicines,
            health history and family care together in one
            convenient platform.
          </p>

          <div className="hero-buttons">

            <button
              className="hero-primary-btn"
              onClick={onGetStarted}
            >
              Get Started <ArrowRight size={19} />
            </button>

            <button
              className="hero-secondary-btn"
              onClick={scrollToFeatures}
            >
              Explore Features
            </button>

          </div>

          <div className="hero-trust">
            <span>
              <CheckCircle2 size={16} />
              Organized Health Records
            </span>

            <span>
              <CheckCircle2 size={16} />
              Easy to Use
            </span>
          </div>

        </div>

        {/* ONLY MAIN OWL MASCOT */}

        <div className="hero-visual">

          <div className="owl-glow" />

          <div className="owl-decoration decoration-top">
            <HeartPulse size={23} />
          </div>

          <div className="owl-decoration decoration-right">
            <PlusIcon />
          </div>

          <img
            src={owl}
            alt="MEDORA friendly doctor owl mascot"
            className="hero-owl"
          />

          <div className="owl-message">
            <span className="message-dot" />
            Hi! I'm your MEDORA health buddy.
          </div>

          <div className="floating-info floating-report">

            <span className="floating-icon">
              <FileText size={19} />
            </span>

            <span>
              <strong>Medical Reports</strong>
              <small>All in one place</small>
            </span>

          </div>

          <div className="floating-info floating-medicine">

            <span className="floating-icon">
              <Pill size={19} />
            </span>

            <span>
              <strong>Medicine Tracker</strong>
              <small>Stay on schedule</small>
            </span>

          </div>

        </div>

        <div className="hero-bottom-note">
          <span>01</span>
          <span className="note-line" />
          <span>HEALTHCARE, SIMPLIFIED</span>
        </div>

      </section>

      {/* ABOUT SECTION */}

      <section className="landing-about" id="about">

        <div className="about-visual">

          <div className="about-circle">

            <div className="about-icon">
              <HeartPulse size={62} />
            </div>

            <span className="about-small-icon about-icon-one">
              <Activity size={21} />
            </span>

            <span className="about-small-icon about-icon-two">
              <ShieldCheck size={21} />
            </span>

          </div>

        </div>

        <div className="about-content">

          <span className="section-eyebrow">
            GET TO KNOW MEDORA
          </span>

          <h2>
            Healthcare management,
            <br />
            <span>made more personal.</span>
          </h2>

          <p>
            MEDORA is designed to make everyday healthcare
            management easier and more organized. From storing
            medical reports to tracking medicines, it helps
            bring important health information together.
          </p>

          <div className="about-points">

            <div>
              <CheckCircle2 size={19} />
              <span>One place for your health information</span>
            </div>

            <div>
              <CheckCircle2 size={19} />
              <span>Simple and organized health management</span>
            </div>

            <div>
              <CheckCircle2 size={19} />
              <span>Designed with you and your family in mind</span>
            </div>

          </div>

        </div>

      </section>

      {/* FEATURES SECTION */}

      <section
        className="landing-features"
        id="medora-features"
      >

        <div className="features-heading">

          <span className="section-eyebrow">
            EXPLORE MEDORA
          </span>

          <h2>
            Everything your health needs,
            <br />
            <span>in one little place.</span>
          </h2>

          <p>
            Thoughtful tools to help you organize, understand
            and manage your everyday healthcare.
          </p>

        </div>

        <div className="features-grid">

          {features.map((feature, index) => {
            const Icon = feature.icon;

            return (
              <article
                className="feature-card"
                key={feature.title}
              >

                <div className="feature-card-top">

                  <div className="feature-card-icon">
                    <Icon size={24} />
                  </div>

                  <span className="feature-number">
                    {String(index + 1).padStart(2, "0")}
                  </span>

                </div>

                <span className="feature-tag">
                  {feature.tag}
                </span>

                <h3>{feature.title}</h3>

                <p>{feature.description}</p>

                <div className="feature-card-bottom">
                  <span>Explore MEDORA</span>
                  <ArrowRight size={17} />
                </div>

              </article>
            );
          })}

        </div>

      </section>

      {/* WHY MEDORA */}

      <section className="why-medora">

        <div className="why-content">

          <span className="section-eyebrow">
            WHY MEDORA?
          </span>

          <h2>
            Less confusion.
            <br />
            <span>More organized care.</span>
          </h2>

          <p>
            Your health information deserves a dedicated
            space. MEDORA brings useful healthcare tools
            together in a simple and approachable experience.
          </p>

          <div className="why-highlights">

            <div>
              <ShieldCheck size={22} />
              <span>
                <strong>Organized</strong>
                <small>Keep important information together.</small>
              </span>
            </div>

            <div>
              <Stethoscope size={22} />
              <span>
                <strong>Convenient</strong>
                <small>Manage everyday healthcare with ease.</small>
              </span>
            </div>

            <div>
              <HeartPulse size={22} />
              <span>
                <strong>Personal</strong>
                <small>Healthcare tools for you and your family.</small>
              </span>
            </div>

          </div>

        </div>

        {/* MEDICINE STICKER - NO OWL */}

        <div className="why-owl medicine-sticker">

          <div className="sticker-circle">
            <Pill size={82} strokeWidth={1.5} />
          </div>

          <span>Medicine Management</span>

        </div>

      </section>

      {/* FINAL CTA */}

      <section className="landing-cta">

        <div className="cta-decoration cta-decoration-one" />
        <div className="cta-decoration cta-decoration-two" />

        <div className="cta-content">

          <span className="cta-eyebrow">
            YOUR HEALTH JOURNEY STARTS HERE
          </span>

          <h2>
            Ready to make your
            <br />
            healthcare simpler?
          </h2>

          <p>
            Bring your health information together
            with MEDORA.
          </p>

          <button
            className="cta-button"
            onClick={onGetStarted}
          >
            Get Started with MEDORA
            <ArrowRight size={19} />
          </button>

        </div>

        {/* REPORT STICKER - NO OWL */}

        <div className="cta-owl report-sticker">

          <div className="sticker-circle">
            <FileText size={82} strokeWidth={1.5} />
          </div>

          <span>Health Records</span>

        </div>

      </section>

      {/* FOOTER */}

      <footer className="landing-footer">

        <a href="#home" className="landing-logo footer-logo">

          <span className="logo-symbol">
            <img src={owl} alt="MEDORA Owl Logo" />
          </span>

          <span>
            MEDORA
            <small>YOUR HEALTH COMPANION</small>
          </span>

        </a>

        <p>
          Making healthcare management a little simpler,
          one day at a time.
        </p>

        <div className="footer-bottom">
          <span>© 2026 MEDORA. All rights reserved.</span>
          <a href="#home">Back to top ↑</a>
        </div>

      </footer>

    </main>
  );
}

function PlusIcon() {
  return <Sparkles size={22} />;
}

export default LandingPage;
