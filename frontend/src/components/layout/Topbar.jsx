import { Bell, Search, UserCircle, ChevronDown } from "lucide-react";

export default function Topbar({ activePage }) {
  return (
    <header className="topbar">
      <div className="topbar-heading">
        <h2>{activePage}</h2>
        <p>Monitor, analyse and improve your DevOps workflows.</p>
      </div>

      <div className="topbar-actions">
        <div className="search-box">
          <Search size={17} />
          <input placeholder="Search anything..." />
          <span>Ctrl K</span>
        </div>

        <button className="icon-button" aria-label="Notifications">
          <Bell size={19} />
          <span className="notification-dot" />
        </button>

        <div className="profile-menu">
          <UserCircle size={30} />
          <div>
            <strong>Admin</strong>
            <small>Project Lead</small>
          </div>
          <ChevronDown size={15} />
        </div>
      </div>
    </header>
  );
}
