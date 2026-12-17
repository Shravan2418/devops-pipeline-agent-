import { useEffect, useRef, useState } from "react";
import {
  Bell,
  Search,
  UserCircle,
  ChevronDown,
  User,
  Settings,
  LogOut,
  X,
} from "lucide-react";

export default function Topbar({
  activePage,
  onNavigate = () => {},
  onSignOut = () => {},
}) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [showProfile, setShowProfile] = useState(false);
  const [showSignOut, setShowSignOut] = useState(false);

  const menuRef = useRef(null);

  useEffect(() => {
    const handleOutsideClick = (event) => {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setMenuOpen(false);
      }
    };

    const handleEscape = (event) => {
      if (event.key === "Escape") {
        setMenuOpen(false);
        setShowProfile(false);
        setShowSignOut(false);
      }
    };

    document.addEventListener("mousedown", handleOutsideClick);
    document.addEventListener("keydown", handleEscape);

    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
      document.removeEventListener("keydown", handleEscape);
    };
  }, []);

  const handleSignOut = () => {
    setShowSignOut(false);
    setMenuOpen(false);
    onSignOut();
  };

  return (
    <>
      <header className="topbar">
        <div className="topbar-heading">
          <h2>{activePage}</h2>
          <p>Monitor, analyse and improve your DevOps workflows.</p>
        </div>

        <div className="topbar-actions">
          <div className="search-box">
            <Search size={17} />
            <input
              type="text"
              placeholder="Search anything..."
              aria-label="Search"
            />
            <span>Ctrl K</span>
          </div>

          <button
            type="button"
            className="icon-button"
            aria-label="Notifications"
            onClick={() => alert("Notifications will appear here.")}
          >
            <Bell size={19} />
            <span className="notification-dot" />
          </button>

          <div className="profile-menu-container" ref={menuRef}>
            <button
              type="button"
              className={`profile-menu ${
                menuOpen ? "profile-menu-active" : ""
              }`}
              onClick={() => setMenuOpen((previous) => !previous)}
              aria-expanded={menuOpen}
              aria-haspopup="true"
              aria-label="Open admin menu"
            >
              <UserCircle size={30} />

              <span className="profile-menu-details">
                <strong>Admin</strong>
                <small>Project Lead</small>
              </span>

              <ChevronDown
                size={16}
                className={`profile-chevron ${
                  menuOpen ? "rotate-chevron" : ""
                }`}
              />
            </button>

            {menuOpen && (
              <div className="topbar-dropdown">
                <div className="topbar-dropdown-header">
                  <div className="dropdown-avatar">A</div>

                  <div>
                    <strong>Admin</strong>
                    <small>Project Lead</small>
                  </div>
                </div>

                <div className="topbar-dropdown-divider" />

                <button
                  type="button"
                  className="topbar-dropdown-item"
                  onClick={() => {
                    setMenuOpen(false);
                    setShowProfile(true);
                  }}
                >
                  <User size={17} />
                  <span>My Profile</span>
                </button>

                <button
                  type="button"
                  className="topbar-dropdown-item"
                  onClick={() => {
                    setMenuOpen(false);
                    onNavigate("Settings");
                  }}
                >
                  <Settings size={17} />
                  <span>Account Settings</span>
                </button>

                <div className="topbar-dropdown-divider" />

                <button
                  type="button"
                  className="topbar-dropdown-item signout-item"
                  onClick={() => {
                    setMenuOpen(false);
                    setShowSignOut(true);
                  }}
                >
                  <LogOut size={17} />
                  <span>Sign Out</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </header>

      {showProfile && (
        <div
          className="topbar-modal-backdrop"
          onClick={() => setShowProfile(false)}
        >
          <div
            className="topbar-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="profile-modal-title"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="topbar-modal-heading">
              <h3 id="profile-modal-title">Admin Profile</h3>

              <button
                type="button"
                aria-label="Close profile"
                onClick={() => setShowProfile(false)}
              >
                <X size={19} />
              </button>
            </div>

            <div className="profile-information">
              <div className="large-dropdown-avatar">A</div>
              <h3>Admin</h3>
              <p>Project Lead</p>
            </div>

            <div className="profile-info-row">
              <span>Role</span>
              <strong>Administrator</strong>
            </div>

            <div className="profile-info-row">
              <span>Platform</span>
              <strong>DeploySage AI</strong>
            </div>

            <button
              type="button"
              className="topbar-primary-button"
              onClick={() => {
                setShowProfile(false);
                onNavigate("Settings");
              }}
            >
              Open Account Settings
            </button>
          </div>
        </div>
      )}

      {showSignOut && (
        <div
          className="topbar-modal-backdrop"
          onClick={() => setShowSignOut(false)}
        >
          <div
            className="topbar-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="signout-modal-title"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="topbar-modal-heading">
              <h3 id="signout-modal-title">Sign Out</h3>

              <button
                type="button"
                aria-label="Close sign out dialog"
                onClick={() => setShowSignOut(false)}
              >
                <X size={19} />
              </button>
            </div>

            <div className="signout-message">
              <LogOut size={30} />
              <h3>Are you sure?</h3>
              <p>
                Do you really want to sign out of DeploySage AI?
              </p>
            </div>

            <div className="topbar-modal-actions">
              <button
                type="button"
                className="topbar-cancel-button"
                onClick={() => setShowSignOut(false)}
              >
                Cancel
              </button>

              <button
                type="button"
                className="topbar-signout-button"
                onClick={handleSignOut}
              >
                Yes, Sign Out
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}