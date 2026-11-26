
import { useState } from "react";
import LandingPage from "./components/LandingPage";
import AuthPage from "./components/AuthPage";
import Dashboard from "./pages/Dashboard";

function App() {
  const [language, setLanguage] = useState("English");

  const [user, setUser] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("medoraCurrentUser")) || null;
    } catch {
      return null;
    }
  });

  const [showAuth, setShowAuth] = useState(false);

  const handleAuthSuccess = (loggedInUser) => {
    setUser(loggedInUser);
    setShowAuth(false);
  };

  const handleLogout = () => {
    localStorage.removeItem("medoraCurrentUser");
    setUser(null);
    setShowAuth(false);
  };

  if (user) {
    return (
      <Dashboard
        user={user}
        language={language}
        onLanguageChange={setLanguage}
        currentPage="dashboard"
        onNavigate={() => {}}
        onLogout={handleLogout}
      />
    );
  }

  return (
    <>
      <LandingPage onGetStarted={() => setShowAuth(true)} />

      {showAuth && (
        <AuthPage
          language={language}
          setLanguage={setLanguage}
          onAuthSuccess={handleAuthSuccess}
          onClose={() => setShowAuth(false)}
        />
      )}
    </>
  );
}

export default App;
