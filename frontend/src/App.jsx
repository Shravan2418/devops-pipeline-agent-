import { useState } from "react";

import Sidebar from "./components/layout/Sidebar";
import Topbar from "./components/layout/Topbar";
import Infrastructure from "./pages/Infrastructure";
import FailureAnalysis from "./pages/FailureAnalysis";
import RiskPredictions from "./pages/RiskPredictions";
import ApprovalsActions from "./pages/ApprovalsActions";
import AIAssistant from "./pages/AIAssistant";
import HindsightMemory from "./pages/HindsightMemory";
import Settings from "./pages/Settings";

import "./App.css";

function getInitialTheme() {
  try {
    return localStorage.getItem("deploysage-theme-class") || "theme-midnight";
  } catch {
    return "theme-midnight";
  }
}

export default function App() {
  const [activePage, setActivePage] = useState("Failure Analysis");
  const [appTheme, setAppTheme] = useState(getInitialTheme);

  const handleThemeChange = (themeClass) => {
    setAppTheme(themeClass);

    try {
      localStorage.setItem("deploysage-theme-class", themeClass);
    } catch {
      // Theme remains active for the current session.
    }
  };

  const renderPage = () => {
    switch (activePage) {
      case "Failure Analysis":
        return <FailureAnalysis />;

      case "Risk Predictions":
        return <RiskPredictions />;

      case "Infrastructure":
        return <Infrastructure onNavigate={setActivePage} />;

      case "Approvals & Actions":
        return <ApprovalsActions />;

      case "Hindsight Memory":
        return <HindsightMemory />;

      case "AI Assistant":
        return <AIAssistant />;

      case "Settings":
        return <Settings onThemeChange={handleThemeChange} />;

      default:
        return (
          <section className="page-content">
            <div className="placeholder-panel">
              <h2>{activePage}</h2>
              <p>
                This page is coming soon. We are building your assigned modules.
              </p>
            </div>
          </section>
        );
    }
  };

  return (
    <div className={`app-shell ${appTheme}`}>
      <Sidebar
        activePage={activePage}
        onNavigate={setActivePage}
      />

      <main className="main-area">
        <Topbar activePage={activePage} />
        {renderPage()}
      </main>
    </div>
  );
}