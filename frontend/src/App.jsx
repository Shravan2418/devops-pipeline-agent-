import { useState } from "react";

import Sidebar from "./components/layout/Sidebar";
import Topbar from "./components/layout/Topbar";

import Dashboard from "./pages/Dashboard";
import FailureAnalysis from "./pages/FailureAnalysis";
import RiskPredictions from "./pages/RiskPredictions";
import HindsightMemory from "./pages/HindsightMemory";

import "./App.css";

export default function App() {
  const [activePage, setActivePage] = useState("Dashboard");
  const [isSignedOut, setIsSignedOut] = useState(false);

  // Handle sidebar and topbar navigation
  const handleNavigation = (page) => {
    setActivePage(page);
  };

  // Handle sign out
  const handleSignOut = () => {
    setIsSignedOut(true);
  };

  // Return to dashboard
  const handleReturn = () => {
    setIsSignedOut(false);
    setActivePage("Dashboard");
  };

  // Render the selected page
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
        return (
          <section className="page-content">
            <div className="placeholder-panel">
              <h2>Repositories</h2>
              <p>
                Connected GitHub repositories will appear here.
              </p>
            </div>
          </section>
        );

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
      case "Approvals & Actions":
      case "AI Assistant":
      case "Settings":
        return (
          <section className="page-content">
            <div className="placeholder-panel">
              <h2>{activePage}</h2>
              <p>
                This module is currently being developed.
              </p>
            </div>
          </section>
        );

      default:
        return (
          <section className="page-content">
            <div className="placeholder-panel">
              <h2>{activePage}</h2>
              <p>
                This page is currently unavailable.
              </p>
            </div>
          </section>
        );
    }
  };

  // Signed-out screen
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

  // Main application layout
  return (
    <div className="app-shell">

      {/* Sidebar Navigation */}
      <Sidebar
        activePage={activePage}
        onNavigate={handleNavigation}
      />

      {/* Main Content */}
      <main className="main-area">

        {/* Topbar and Admin Dropdown */}
        <Topbar
          activePage={activePage}
          onNavigate={handleNavigation}
          onSignOut={handleSignOut}
        />

        {/* Active Page */}
        {renderPage()}

      </main>
    </div>
  );
}