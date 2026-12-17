import { useEffect, useState } from "react";

import Sidebar from "./components/layout/Sidebar";
import Topbar from "./components/layout/Topbar";

import Dashboard from "./pages/Dashboard";
import Repositories from "./pages/Repositories";
import FailureAnalysis from "./pages/FailureAnalysis";
import RiskPredictions from "./pages/RiskPredictions";
import HindsightMemory from "./pages/HindsightMemory";
import Infrastructure from "./pages/Infrastructure";
import ApprovalsActions from "./pages/ApprovalsActions";
import AIAssistant from "./pages/AIAssistant";
import Settings from "./pages/Settings";

import "./App.css";

export default function App() {

  const [activePage, setActivePage] = useState("Dashboard");
  const [isSignedOut, setIsSignedOut] = useState(false);

  const handleNavigation = (page) => {
    setActivePage(page);
  };

  useEffect(() => {

    const handleCustomNavigation = (event) => {
      if (event.detail) {
        setActivePage(event.detail);
      }
    };

    window.addEventListener(
      "deploysage:navigate",
      handleCustomNavigation
    );

    return () => {
      window.removeEventListener(
        "deploysage:navigate",
        handleCustomNavigation
      );
    };

  }, []);

  const handleSignOut = () => {
    setIsSignedOut(true);
  };

  const handleReturn = () => {
    setIsSignedOut(false);
    setActivePage("Dashboard");
  };

  const renderPage = () => {

    switch (activePage) {

      case "Dashboard":
        return (
          <Dashboard
            onNavigate={handleNavigation}
            onSignOut={handleSignOut}
          />
        );

      case "Repositories":
        return <Repositories />;

      case "Pipelines":
        return (
          <section className="page-content">
            <div className="placeholder-panel">
              <h2>Pipelines</h2>
              <p>
                Pipeline executions and workflow history will appear here.
              </p>
            </div>
          </section>
        );

      case "Failure Analysis":
        return <FailureAnalysis />;

      case "Risk Predictions":
        return <RiskPredictions />;

      case "Hindsight Memory":
        return <HindsightMemory />;

      case "Infrastructure":
        return <Infrastructure />;

      case "Approvals & Actions":
        return <ApprovalsActions />;

      case "AI Assistant":
        return <AIAssistant />;

      case "Settings":
        return <Settings />;

      default:
        return (
          <section className="page-content">
            <div className="placeholder-panel">
              <h2>{activePage}</h2>
              <p>This page is currently unavailable.</p>
            </div>
          </section>
        );
    }
  };

  if (isSignedOut) {

    return (
      <div className="app-shell signed-out-shell">

        <main className="signed-out-content">

          <div className="placeholder-panel">

            <div className="placeholder-icon">✓</div>

            <h2>You have signed out</h2>

            <p>
              You have exited the DeploySage AI demonstration.
            </p>

            <button
              className="topbar-primary-button"
              onClick={handleReturn}
            >
              Return to Dashboard
            </button>

          </div>

        </main>

      </div>
    );
  }

  return (

    <div className="app-shell">

      <Sidebar
        activePage={activePage}
        onNavigate={handleNavigation}
      />

      <main className="main-area">

        <Topbar
          activePage={activePage}
          onNavigate={handleNavigation}
          onSignOut={handleSignOut}
        />

        {renderPage()}

      </main>

    </div>
  );
}