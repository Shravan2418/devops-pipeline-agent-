import { useState } from "react";
import Sidebar from "./components/layout/Sidebar";
import Topbar from "./components/layout/Topbar";
import FailureAnalysis from "./pages/FailureAnalysis";
import "./App.css";

export default function App() {
  const [activePage, setActivePage] = useState("Failure Analysis");

  return (
    <div className="app-shell">
      <Sidebar activePage={activePage} onNavigate={setActivePage} />
      <main className="main-area">
        <Topbar activePage={activePage} />
        {activePage === "Failure Analysis" ? (
          <FailureAnalysis />
        ) : (
          <section className="page-content">
            <div className="placeholder-panel">
              <h2>{activePage}</h2>
              <p>This page is coming soon. We are building your three assigned modules.</p>
            </div>
          </section>
        )}
      </main>
    </div>
  );
}
