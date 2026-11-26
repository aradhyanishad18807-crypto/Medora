
import { useState } from "react";
import {
  X,
  Eye,
  EyeOff,
  Mail,
  Lock,
  UserRound,
  CalendarDays,
  ArrowLeft,
  HeartPulse,
  ShieldCheck,
  ArrowRight,
  Sparkles,
} from "lucide-react";

import "./AuthPage.css";

const translations = {
  English: {
    welcome: "Welcome to MEDORA",
    tagline: "Your health, thoughtfully cared for.",
    loginTitle: "Welcome Back",
    loginSubtitle: "Sign in to continue your health journey.",
    signupTitle: "Create Account",
    signupSubtitle: "Start your journey towards better healthcare.",
    login: "Login",
    signup: "Sign Up",
    name: "Full Name",
    email: "Email Address",
    age: "Age",
    password: "Password",
    confirmPassword: "Confirm Password",
    emailPlaceholder: "Enter your email",
    passwordPlaceholder: "Enter your password",
    namePlaceholder: "Enter your full name",
    agePlaceholder: "Enter your age",
    confirmPlaceholder: "Confirm your password",
    forgot: "Forgot password?",
    remember: "Remember me",
    noAccount: "Don't have an account?",
    haveAccount: "Already have an account?",
    createAccount: "Create an account",
    signIn: "Sign in",
    loginButton: "Login to MEDORA",
    signupButton: "Create My Account",
    secure: "Your health information stays private and secure.",
    backLogin: "Back to Login",
    forgotTitle: "Reset Password",
    forgotSubtitle: "Enter your registered email and choose a new password.",
    newPassword: "New Password",
    resetButton: "Update Password",
    resetSuccess: "Password updated successfully. You can now log in.",
    emailRequired: "Please enter your email address.",
    invalidEmail: "Please enter a valid email address.",
    passwordShort: "Password must contain at least 6 characters.",
    passwordMismatch: "Passwords do not match.",
    nameRequired: "Please enter your full name.",
    ageInvalid: "Please enter a valid age.",
    userExists: "An account with this email already exists.",
    userNotFound: "No account found with this email.",
    wrongPassword: "Incorrect password. Please try again.",
    loginSuccess: "Login successful!",
    signupSuccess: "Account created successfully!",
    resetError: "Unable to reset password.",
    loginHint: "Your personal healthcare space is waiting for you.",
    signupHint: "One account. A healthier way to manage your care.",
  },

  Hindi: {
    welcome: "MEDORA में आपका स्वागत है",
    tagline: "आपका स्वास्थ्य, हमारी प्राथमिकता।",
    loginTitle: "वापसी पर स्वागत है!",
    loginSubtitle: "अपनी स्वास्थ्य यात्रा जारी रखने के लिए लॉगिन करें।",
    signupTitle: "नया खाता बनाएँ",
    signupSubtitle: "बेहतर स्वास्थ्य देखभाल की शुरुआत करें।",
    login: "लॉगिन",
    signup: "साइन अप",
    name: "पूरा नाम",
    email: "ईमेल पता",
    age: "आयु",
    password: "पासवर्ड",
    confirmPassword: "पासवर्ड की पुष्टि करें",
    emailPlaceholder: "अपना ईमेल पता दर्ज करें",
    passwordPlaceholder: "अपना पासवर्ड दर्ज करें",
    namePlaceholder: "अपना पूरा नाम दर्ज करें",
    agePlaceholder: "अपनी आयु दर्ज करें",
    confirmPlaceholder: "पासवर्ड दोबारा दर्ज करें",
    forgot: "क्या आप पासवर्ड भूल गए?",
    remember: "मुझे याद रखें",
    noAccount: "क्या आपका खाता नहीं है?",
    haveAccount: "क्या आपका पहले से खाता है?",
    createAccount: "नया खाता बनाएँ",
    signIn: "लॉगिन करें",
    loginButton: "MEDORA में लॉगिन करें",
    signupButton: "मेरा खाता बनाएँ",
    secure: "आपकी स्वास्थ्य संबंधी जानकारी सुरक्षित और गोपनीय है।",
    backLogin: "लॉगिन पर वापस जाएँ",
    forgotTitle: "पासवर्ड बदलें",
    forgotSubtitle: "अपना पंजीकृत ईमेल और नया पासवर्ड दर्ज करें।",
    newPassword: "नया पासवर्ड",
    resetButton: "पासवर्ड अपडेट करें",
    resetSuccess: "पासवर्ड सफलतापूर्वक बदल दिया गया है। अब लॉगिन करें।",
    emailRequired: "कृपया अपना ईमेल पता दर्ज करें।",
    invalidEmail: "कृपया सही ईमेल पता दर्ज करें।",
    passwordShort: "पासवर्ड कम से कम 6 अक्षरों का होना चाहिए।",
    passwordMismatch: "दोनों पासवर्ड एक जैसे नहीं हैं।",
    nameRequired: "कृपया अपना पूरा नाम दर्ज करें।",
    ageInvalid: "कृपया सही आयु दर्ज करें।",
    userExists: "इस ईमेल से पहले से ही एक खाता मौजूद है।",
    userNotFound: "इस ईमेल से कोई खाता नहीं मिला।",
    wrongPassword: "पासवर्ड गलत है। कृपया दोबारा प्रयास करें।",
    loginSuccess: "लॉगिन सफल रहा!",
    signupSuccess: "खाता सफलतापूर्वक बन गया!",
    resetError: "पासवर्ड बदलने में समस्या हुई।",
    loginHint: "आपकी व्यक्तिगत स्वास्थ्य देखभाल की दुनिया आपका इंतज़ार कर रही है।",
    signupHint: "एक खाता, आपकी स्वास्थ्य देखभाल को आसान बनाने के लिए।",
  },
};

function AuthPage({
  language = "English",
  setLanguage = () => {},
  onAuthSuccess,
  onClose,
}) {
  const [isLogin, setIsLogin] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [forgotMode, setForgotMode] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [form, setForm] = useState({
    name: "",
    email: "",
    age: "",
    password: "",
    confirmPassword: "",
  });

  const t = translations[language] || translations.English;

  const updateForm = (event) => {
    setForm({
      ...form,
      [event.target.name]: event.target.value,
    });
    setError("");
    setSuccess("");
  };

  const getUsers = () => {
    try {
      return JSON.parse(localStorage.getItem("medoraUsers") || "[]");
    } catch {
      return [];
    }
  };

  const validEmail = (email) => {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    setError("");
    setSuccess("");

    const email = form.email.trim().toLowerCase();
    const password = form.password;

    if (!email) {
      setError(t.emailRequired);
      return;
    }

    if (!validEmail(email)) {
      setError(t.invalidEmail);
      return;
    }

    if (password.length < 6) {
      setError(t.passwordShort);
      return;
    }

    const users = getUsers();

    // LOGIN
    if (isLogin && !forgotMode) {
      const existingUser = users.find(
        (user) => user.email.toLowerCase() === email
      );

      if (!existingUser) {
        setError(t.userNotFound);
        return;
      }

      if (existingUser.password !== password) {
        setError(t.wrongPassword);
        return;
      }

      localStorage.setItem(
        "medoraCurrentUser",
        JSON.stringify(existingUser)
      );

      onAuthSuccess?.(existingUser);
      return;
    }

    // SIGN UP
    if (!isLogin && !forgotMode) {
      if (!form.name.trim()) {
        setError(t.nameRequired);
        return;
      }

      const age = Number(form.age);

      if (!Number.isInteger(age) || age < 1 || age > 120) {
        setError(t.ageInvalid);
        return;
      }

      if (users.some((user) => user.email.toLowerCase() === email)) {
        setError(t.userExists);
        return;
      }

      if (password !== form.confirmPassword) {
        setError(t.passwordMismatch);
        return;
      }

      const newUser = {
        name: form.name.trim(),
        email,
        age,
        password,
      };

      const updatedUsers = [...users, newUser];

      localStorage.setItem("medoraUsers", JSON.stringify(updatedUsers));
      localStorage.setItem("medoraCurrentUser", JSON.stringify(newUser));

      onAuthSuccess?.(newUser);
      return;
    }

    // FORGOT PASSWORD
    if (forgotMode) {
      if (password !== form.confirmPassword) {
        setError(t.passwordMismatch);
        return;
      }

      const userIndex = users.findIndex(
        (user) => user.email.toLowerCase() === email
      );

      if (userIndex === -1) {
        setError(t.userNotFound);
        return;
      }

      users[userIndex] = {
        ...users[userIndex],
        password,
      };

      localStorage.setItem("medoraUsers", JSON.stringify(users));

      setSuccess(t.resetSuccess);
      setForm({
        name: "",
        email: "",
        age: "",
        password: "",
        confirmPassword: "",
      });

      return;
    }
  };

  const switchMode = (loginMode) => {
    setIsLogin(loginMode);
    setForgotMode(false);
    setError("");
    setSuccess("");
    setShowPassword(false);
    setShowConfirmPassword(false);
    setForm({
      name: "",
      email: "",
      age: "",
      password: "",
      confirmPassword: "",
    });
  };

  const openForgotPassword = () => {
    setForgotMode(true);
    setError("");
    setSuccess("");
    setForm({
      name: "",
      email: "",
      age: "",
      password: "",
      confirmPassword: "",
    });
  };

  const closeModal = () => {
    onClose?.();
  };

  return (
    <div className="medora-auth-overlay" onMouseDown={closeModal}>
      <div
        className="medora-auth-modal"
        onMouseDown={(event) => event.stopPropagation()}
      >
        <button
          type="button"
          className="auth-close-btn"
          onClick={closeModal}
          aria-label="Close authentication"
        >
          <X size={21} />
        </button>

        <div className="auth-language">
          <select
            value={language}
            onChange={(event) => setLanguage(event.target.value)}
            aria-label="Select language"
          >
            <option value="English">EN</option>
            <option value="Hindi">HI</option>
          </select>
        </div>

        {forgotMode ? (
          <div className="auth-forgot-layout">
            <div className="auth-glass-panel">
              <div className="auth-glass-content">
                <div className="auth-brand-mark">
                  <HeartPulse size={28} />
                </div>
                <span className="auth-brand-name">MEDORA</span>
                <h2>{t.welcome}</h2>
                <p>{t.tagline}</p>
                <div className="auth-glass-bottom">
                  <ShieldCheck size={19} />
                  <span>{t.secure}</span>
                </div>
              </div>
            </div>

            <div className="auth-form-panel">
              <button
                className="auth-back-btn"
                type="button"
                onClick={() => {
                  setForgotMode(false);
                  setError("");
                  setSuccess("");
                }}
              >
                <ArrowLeft size={17} />
                {t.backLogin}
              </button>

              <div className="auth-form-heading">
                <span className="auth-eyebrow">MEDORA ACCOUNT</span>
                <h1>{t.forgotTitle}</h1>
                <p>{t.forgotSubtitle}</p>
              </div>

              <form onSubmit={handleSubmit} className="auth-form">
                <label>{t.email}</label>
                <div className="auth-input-wrap">
                  <Mail size={18} />
                  <input
                    type="email"
                    name="email"
                    value={form.email}
                    onChange={updateForm}
                    placeholder={t.emailPlaceholder}
                    required
                  />
                </div>

                <label>{t.newPassword}</label>
                <div className="auth-input-wrap">
                  <Lock size={18} />
                  <input
                    type={showPassword ? "text" : "password"}
                    name="password"
                    value={form.password}
                    onChange={updateForm}
                    placeholder={t.passwordPlaceholder}
                    required
                  />
                  <button
                    type="button"
                    className="auth-eye-btn"
                    onClick={() => setShowPassword(!showPassword)}
                  >
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>

                <label>{t.confirmPassword}</label>
                <div className="auth-input-wrap">
                  <Lock size={18} />
                  <input
                    type={showConfirmPassword ? "text" : "password"}
                    name="confirmPassword"
                    value={form.confirmPassword}
                    onChange={updateForm}
                    placeholder={t.confirmPlaceholder}
                    required
                  />
                  <button
                    type="button"
                    className="auth-eye-btn"
                    onClick={() =>
                      setShowConfirmPassword(!showConfirmPassword)
                    }
                  >
                    {showConfirmPassword ? (
                      <EyeOff size={18} />
                    ) : (
                      <Eye size={18} />
                    )}
                  </button>
                </div>

                {error && <p className="auth-message auth-error">{error}</p>}
                {success && (
                  <p className="auth-message auth-success">{success}</p>
                )}

                <button type="submit" className="auth-submit-btn">
                  {t.resetButton}
                  <ArrowRight size={18} />
                </button>
              </form>
            </div>
          </div>
        ) : (
          <div className="auth-flip-scene">
            <div
              className={`auth-flip-card ${isLogin ? "" : "is-flipped"}`}
            >
              {/* LOGIN SIDE */}
              <section className="auth-face auth-front">
                <div className="auth-glass-panel">
                  <div className="auth-glass-content">
                    <div className="auth-brand-mark">
                      <HeartPulse size={28} />
                    </div>
                    <span className="auth-brand-name">MEDORA</span>
                    <h2>{t.welcome}</h2>
                    <p>{t.loginHint}</p>

                    <div className="auth-glass-feature">
                      <span><ShieldCheck size={17} /></span>
                      <div>
                        <strong>Care with confidence</strong>
                        <small>Your healthcare, all in one place.</small>
                      </div>
                    </div>

                    <div className="auth-glass-bottom">
                      <Sparkles size={18} />
                      <span>{t.tagline}</span>
                    </div>
                  </div>
                </div>

                <div className="auth-form-panel">
                  <div className="auth-form-heading">
                    <span className="auth-eyebrow">YOUR HEALTHCARE SPACE</span>
                    <h1>{t.loginTitle}</h1>
                    <p>{t.loginSubtitle}</p>
                  </div>

                  <form onSubmit={handleSubmit} className="auth-form">
                    <label>{t.email}</label>
                    <div className="auth-input-wrap">
                      <Mail size={18} />
                      <input
                        type="email"
                        name="email"
                        value={form.email}
                        onChange={updateForm}
                        placeholder={t.emailPlaceholder}
                        required
                      />
                    </div>

                    <label>{t.password}</label>
                    <div className="auth-input-wrap">
                      <Lock size={18} />
                      <input
                        type={showPassword ? "text" : "password"}
                        name="password"
                        value={form.password}
                        onChange={updateForm}
                        placeholder={t.passwordPlaceholder}
                        required
                      />
                      <button
                        type="button"
                        className="auth-eye-btn"
                        onClick={() => setShowPassword(!showPassword)}
                      >
                        {showPassword ? (
                          <EyeOff size={18} />
                        ) : (
                          <Eye size={18} />
                        )}
                      </button>
                    </div>

                    <div className="auth-forgot-row">
                      <button
                        type="button"
                        onClick={openForgotPassword}
                        className="auth-text-btn"
                      >
                        {t.forgot}
                      </button>
                    </div>

                    {error && <p className="auth-message auth-error">{error}</p>}

                    <button type="submit" className="auth-submit-btn">
                      {t.loginButton}
                      <ArrowRight size={18} />
                    </button>
                  </form>

                  <div className="auth-switch-text">
                    {t.noAccount}
                    <button type="button" onClick={() => switchMode(false)}>
                      {t.createAccount}
                    </button>
                  </div>

                  <div className="auth-security">
                    <ShieldCheck size={15} />
                    {t.secure}
                  </div>
                </div>
              </section>

              {/* SIGN UP SIDE */}
              <section className="auth-face auth-back">
                <div className="auth-glass-panel">
                  <div className="auth-glass-content">
                    <div className="auth-brand-mark">
                      <HeartPulse size={28} />
                    </div>
                    <span className="auth-brand-name">MEDORA</span>
                    <h2>{t.welcome}</h2>
                    <p>{t.signupHint}</p>

                    <div className="auth-glass-feature">
                      <span><HeartPulse size={17} /></span>
                      <div>
                        <strong>Better care starts here</strong>
                        <small>Keep your health journey organized.</small>
                      </div>
                    </div>

                    <div className="auth-glass-bottom">
                      <Sparkles size={18} />
                      <span>{t.tagline}</span>
                    </div>
                  </div>
                </div>

                <div className="auth-form-panel auth-signup-panel">
                  <div className="auth-form-heading">
                    <span className="auth-eyebrow">LET'S GET STARTED</span>
                    <h1>{t.signupTitle}</h1>
                    <p>{t.signupSubtitle}</p>
                  </div>

                  <form onSubmit={handleSubmit} className="auth-form">
                    <label>{t.name}</label>
                    <div className="auth-input-wrap">
                      <UserRound size={18} />
                      <input
                        type="text"
                        name="name"
                        value={form.name}
                        onChange={updateForm}
                        placeholder={t.namePlaceholder}
                        required
                      />
                    </div>

                    <div className="auth-two-fields">
                      <div>
                        <label>{t.age}</label>
                        <div className="auth-input-wrap">
                          <CalendarDays size={18} />
                          <input
                            type="number"
                            name="age"
                            min="1"
                            max="120"
                            value={form.age}
                            onChange={updateForm}
                            placeholder={t.agePlaceholder}
                            required
                          />
                        </div>
                      </div>
                      <div>
                        <label>{t.email}</label>
                        <div className="auth-input-wrap">
                          <Mail size={18} />
                          <input
                            type="email"
                            name="email"
                            value={form.email}
                            onChange={updateForm}
                            placeholder="Email"
                            required
                          />
                        </div>
                      </div>
                    </div>

                    <label>{t.password}</label>
                    <div className="auth-input-wrap">
                      <Lock size={18} />
                      <input
                        type={showPassword ? "text" : "password"}
                        name="password"
                        value={form.password}
                        onChange={updateForm}
                        placeholder={t.passwordPlaceholder}
                        required
                      />
                      <button
                        type="button"
                        className="auth-eye-btn"
                        onClick={() => setShowPassword(!showPassword)}
                      >
                        {showPassword ? (
                          <EyeOff size={18} />
                        ) : (
                          <Eye size={18} />
                        )}
                      </button>
                    </div>

                    <label>{t.confirmPassword}</label>
                    <div className="auth-input-wrap">
                      <Lock size={18} />
                      <input
                        type={showConfirmPassword ? "text" : "password"}
                        name="confirmPassword"
                        value={form.confirmPassword}
                        onChange={updateForm}
                        placeholder={t.confirmPlaceholder}
                        required
                      />
                      <button
                        type="button"
                        className="auth-eye-btn"
                        onClick={() =>
                          setShowConfirmPassword(!showConfirmPassword)
                        }
                      >
                        {showConfirmPassword ? (
                          <EyeOff size={18} />
                        ) : (
                          <Eye size={18} />
                        )}
                      </button>
                    </div>

                    {error && <p className="auth-message auth-error">{error}</p>}

                    <button type="submit" className="auth-submit-btn">
                      {t.signupButton}
                      <ArrowRight size={18} />
                    </button>
                  </form>

                  <div className="auth-switch-text">
                    {t.haveAccount}
                    <button type="button" onClick={() => switchMode(true)}>
                      {t.signIn}
                    </button>
                  </div>

                  <div className="auth-security">
                    <ShieldCheck size={15} />
                    {t.secure}
                  </div>
                </div>
              </section>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default AuthPage;
