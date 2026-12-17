import { useEffect, useMemo, useState } from "react";
import {
  UserRound, Pencil, Check, X, GitBranch, CheckCircle2,
  Sparkles, Brain, Database, Search, RefreshCw, Bell, ShieldCheck,
  LockKeyhole, Webhook, Palette, Moon, Sun, Monitor, SlidersHorizontal,
  Save, RotateCcw, Settings as SettingsIcon, ChevronRight, Clock3,
  CalendarDays, Eye, CircleHelp,
} from "lucide-react";
import "./Settings.css";

const DEFAULT_SETTINGS = {
  profile: { name: "Shravan", email: "shravan@example.com" },
  github: {
    connected: true,
    username: "shravan2418",
    webhookActive: true,
    repositories: ["platform-api", "frontend-dashboard", "auth-service"],
    availableRepositories: ["platform-api", "frontend-dashboard", "auth-service", "payments-service", "infrastructure-config"],
  },
  ai: { model: "Qwen3-32B", temperature: 0.7, responseMode: "Evidence-based" },
  memory: { enabled: true, retain: true, recall: true, reflect: true, bank: "platform-api", retention: "Keep memories indefinitely" },
  notifications: { pipelineFailures: true, riskAlerts: true, approvalRequests: true, weeklySummaries: true },
  security: { encryptedTokens: true, webhookVerification: true, sessionTimeout: "30 minutes" },
  appearance: { theme: "Midnight Blue", density: "Compact" },
};

const STORAGE_KEY = "deploysage-settings-v1";
const THEME_CLASS = {
  "Midnight Blue": "theme-midnight",
  "Dark Purple": "theme-dark-purple",
  Light: "theme-light",
};

function readSavedSettings() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (!saved) return DEFAULT_SETTINGS;
    const parsed = JSON.parse(saved);
    return {
      ...DEFAULT_SETTINGS,
      ...parsed,
      profile: { ...DEFAULT_SETTINGS.profile, ...parsed.profile },
      github: { ...DEFAULT_SETTINGS.github, ...parsed.github },
      ai: { ...DEFAULT_SETTINGS.ai, ...parsed.ai },
      memory: { ...DEFAULT_SETTINGS.memory, ...parsed.memory },
      notifications: { ...DEFAULT_SETTINGS.notifications, ...parsed.notifications },
      security: { ...DEFAULT_SETTINGS.security, ...parsed.security },
      appearance: { ...DEFAULT_SETTINGS.appearance, ...parsed.appearance },
    };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

function Toggle({ checked, onChange, label, description, disabled = false }) {
  return (
    <label className={`settings-toggle-row ${disabled ? "is-disabled" : ""}`}>
      <span className="settings-toggle-copy">
        <strong>{label}</strong>
        {description && <small>{description}</small>}
      </span>
      <input
        type="checkbox"
        checked={checked}
        disabled={disabled}
        onChange={(event) => onChange(event.target.checked)}
      />
      <span className="settings-switch" aria-hidden="true"><span /></span>
    </label>
  );
}

function StatusPill({ children, tone = "green" }) {
  return <span className={`settings-status-pill ${tone}`}><span />{children}</span>;
}

function Modal({ title, subtitle, onClose, children, footer }) {
  return (
    <div className="settings-modal-backdrop" onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
      <section className="settings-modal" role="dialog" aria-modal="true" aria-label={title}>
        <div className="settings-modal-heading">
          <div><h3>{title}</h3>{subtitle && <p>{subtitle}</p>}</div>
          <button className="settings-icon-btn" onClick={onClose} aria-label="Close dialog"><X size={18} /></button>
        </div>
        <div className="settings-modal-body">{children}</div>
        {footer && <div className="settings-modal-footer">{footer}</div>}
      </section>
    </div>
  );
}

export default function Settings({ onThemeChange }) {
  const [settings, setSettings] = useState(readSavedSettings);
  const [savedSettings, setSavedSettings] = useState(readSavedSettings);
  const [editingProfile, setEditingProfile] = useState(false);
  const [activeTab, setActiveTab] = useState("Profile");
  const [modal, setModal] = useState(null);
  const [toast, setToast] = useState("");
  const [showEmail, setShowEmail] = useState(true);

  const tabs = useMemo(() => [
    { name: "Profile", icon: UserRound, target: "settings-profile" },
    { name: "GitHub Integration", icon: GitBranch, target: "settings-github" },
    { name: "AI & Model", icon: Sparkles, target: "settings-ai" },
    { name: "Hindsight Memory", icon: Brain, target: "settings-memory" },
    { name: "Notifications", icon: Bell, target: "settings-notifications" },
    { name: "Security", icon: ShieldCheck, target: "settings-security" },
    { name: "Appearance", icon: Palette, target: "settings-appearance" },
  ], []);

  useEffect(() => {
    onThemeChange?.(THEME_CLASS[settings.appearance.theme] || "theme-midnight");
  }, [settings.appearance.theme, onThemeChange]);

  useEffect(() => {
    if (!toast) return undefined;
    const timer = window.setTimeout(() => setToast(""), 3000);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const updateSection = (section, key, value) => {
    setSettings((current) => ({
      ...current,
      [section]: { ...current[section], [key]: value },
    }));
  };

  const navigateToTab = (tab) => {
    setActiveTab(tab.name);
    document.getElementById(tab.target)?.scrollIntoView({ behavior: "smooth", block: "center" });
  };

  const saveSettings = () => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
      setSavedSettings(settings);
      onThemeChange?.(THEME_CLASS[settings.appearance.theme] || "theme-midnight");
      setToast("Settings saved on this device.");
    } catch {
      setToast("Unable to save settings in this browser.");
    }
  };

  const resetSettings = () => {
    setSettings(DEFAULT_SETTINGS);
    setSavedSettings(DEFAULT_SETTINGS);
    setEditingProfile(false);
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(DEFAULT_SETTINGS)); } catch { /* storage may be unavailable */ }
    onThemeChange?.("theme-midnight");
    setToast("Settings restored to defaults.");
  };

  const toggleRepository = (repo, checked) => {
    setSettings((current) => ({
      ...current,
      github: {
        ...current.github,
        repositories: checked
          ? [...current.github.repositories, repo]
          : current.github.repositories.filter((item) => item !== repo),
      },
    }));
  };

  const memoryItems = [
    { key: "retain", title: "Retain", description: "Store deployment experiences and outcomes", icon: Database },
    { key: "recall", title: "Recall", description: "Retrieve similar past incidents", icon: Search },
    { key: "reflect", title: "Reflect", description: "Learn patterns and improve future recommendations", icon: RefreshCw },
  ];

  return (
    <div className="settings-page" data-theme={settings.appearance.theme} data-density={settings.appearance.density.toLowerCase()}>
      <div className="settings-context-row">
        <div className="settings-page-intro">
          <span className="settings-eyebrow">WORKSPACE CONFIGURATION</span>
          <p>Manage your account, integrations, agent behavior, and security.</p>
        </div>
        <div className="settings-context-actions">
          <button className="settings-repo-select" onClick={() => setModal("github")}><GitBranch size={15} /> acme/platform-api <ChevronRight size={14} /></button>
          <StatusPill>GitHub Connected</StatusPill>
        </div>
      </div>

      <nav className="settings-tabs" aria-label="Settings sections">
        {tabs.map(({ name, icon: Icon, ...tab }) => (
          <button key={name} className={`settings-tab ${activeTab === name ? "active" : ""}`} onClick={() => navigateToTab({ name, ...tab })}>
            <Icon size={18} /><span>{name}</span>
          </button>
        ))}
      </nav>

      <div className="settings-grid">
        <section className="settings-card profile-card" id="settings-profile">
          <div className="settings-card-heading">
            <div className="settings-heading-icon cyan"><UserRound size={21} /></div>
            <div><h2>Profile</h2><p>Your account information and preferences.</p></div>
            <button className="settings-outline-btn compact" onClick={() => setEditingProfile((value) => !value)}>
              {editingProfile ? <><X size={15} /> Cancel</> : <><Pencil size={15} /> Edit Profile</>}
            </button>
          </div>
          <div className="profile-content">
            <div className="profile-avatar"><UserRound size={48} /><span className="avatar-edit"><Pencil size={13} /></span></div>
            <div className="profile-fields">
              <label>Display Name<input value={settings.profile.name} disabled={!editingProfile} onChange={(e) => updateSection("profile", "name", e.target.value)} /></label>
              <label>Email Address<div className="settings-input-with-action"><input type={showEmail ? "email" : "password"} value={settings.profile.email} disabled={!editingProfile} onChange={(e) => updateSection("profile", "email", e.target.value)} /><button type="button" aria-label="Toggle email visibility" onClick={() => setShowEmail((value) => !value)}><Eye size={15} /></button></div></label>
              {editingProfile && <button className="settings-small-primary profile-save" onClick={() => { setEditingProfile(false); setToast("Profile changes are ready to save."); }}><Check size={14} /> Done editing</button>}
            </div>
          </div>
        </section>

        <section className="settings-card github-card" id="settings-github">
          <div className="settings-card-heading">
            <div className="settings-heading-icon github"><GitBranch size={22} /></div>
            <div><h2>GitHub Integration</h2><p>Connect and manage your GitHub account and repository access.</p></div>
            <StatusPill tone={settings.github.connected ? "green" : "red"}>{settings.github.connected ? "Connected" : "Disconnected"}</StatusPill>
          </div>
          <div className="github-content">
            <div className="github-account"><div className="github-mark"><GitBranch size={31} /></div><strong>GitHub Account</strong><span>{settings.github.username}</span><small>Repository integration</small></div>
            <div className="github-meta">
              <div><CalendarDays size={17} /><span>Repository Access</span><strong>{settings.github.repositories.length} selected</strong></div>
              <div><Webhook size={17} /><span>Webhook Status</span><StatusPill tone={settings.github.webhookActive ? "green" : "amber"}>{settings.github.webhookActive ? "Active" : "Paused"}</StatusPill></div>
              <div><Clock3 size={17} /><span>Last Sync</span><strong>Today · local demo</strong></div>
              <button className="settings-outline-btn" onClick={() => setModal("github")}><SettingsIcon size={15} /> Manage Connection</button>
            </div>
          </div>
        </section>

        <section className="settings-card ai-card" id="settings-ai">
          <div className="settings-card-heading">
            <div className="settings-heading-icon purple"><Sparkles size={21} /></div>
            <div><h2>AI Configuration</h2><p>Configure the model and response behavior for DeploySage.</p></div>
          </div>
          <div className="settings-form-row"><label htmlFor="settings-model">Model</label><select id="settings-model" value={settings.ai.model} onChange={(e) => updateSection("ai", "model", e.target.value)}><option>Qwen3-32B</option><option>GPT-OSS-120B</option><option>Local Ollama Model</option></select></div>
          <div className="settings-form-row temperature-row"><label htmlFor="settings-temperature">Temperature <span title="Controls response variability"><CircleHelp size={13} /></span></label><input id="settings-temperature" type="range" min="0" max="1.5" step="0.1" value={settings.ai.temperature} onChange={(e) => updateSection("ai", "temperature", Number(e.target.value))} /><output>{settings.ai.temperature.toFixed(1)}</output></div>
          <div className="settings-form-row"><label htmlFor="settings-response-mode">Response Mode</label><select id="settings-response-mode" value={settings.ai.responseMode} onChange={(e) => updateSection("ai", "responseMode", e.target.value)}><option>Evidence-based</option><option>Balanced</option><option>Concise</option><option>Detailed</option></select></div>
          <div className="settings-info-note"><Sparkles size={14} /> These preferences are saved locally; connect the model service to apply them to live AI requests.</div>
        </section>

        <section className="settings-card memory-card" id="settings-memory">
          <div className="settings-card-heading">
            <div className="settings-heading-icon purple"><Brain size={22} /></div>
            <div><h2>Hindsight Memory</h2><p>Manage deployment experience memory (retain, recall, reflect).</p></div>
            <label className="settings-master-toggle"><span>{settings.memory.enabled ? "Memory Enabled" : "Memory Disabled"}</span><input type="checkbox" checked={settings.memory.enabled} onChange={(e) => updateSection("memory", "enabled", e.target.checked)} /><span className="settings-switch"><span /></span></label>
          </div>
          <div className="memory-content">
            <div className="memory-bank-tile"><Database size={30} /><strong>Memory Bank</strong><span>{settings.memory.bank}</span></div>
            <div className="memory-operations">
              {memoryItems.map(({ key, title, description, icon: Icon }) => (
                <div className="memory-operation" key={key}><Icon size={17} /><div><strong>{title}</strong><small>{description}</small></div><input aria-label={`${title} memory operation`} type="checkbox" checked={settings.memory[key]} disabled={!settings.memory.enabled} onChange={(e) => updateSection("memory", key, e.target.checked)} /></div>
              ))}
            </div>
            <button className="settings-outline-btn memory-manage" onClick={() => setModal("memory")}><SettingsIcon size={15} /> Manage Memory</button>
          </div>
        </section>

        <section className="settings-card notifications-card" id="settings-notifications">
          <div className="settings-card-heading"><div className="settings-heading-icon purple"><Bell size={21} /></div><div><h2>Notification Preferences</h2><p>Choose what updates you want to receive.</p></div></div>
          <div className="settings-toggle-list">
            <Toggle checked={settings.notifications.pipelineFailures} onChange={(v) => updateSection("notifications", "pipelineFailures", v)} label="Pipeline Failures" description="Get notified when a pipeline run fails." />
            <Toggle checked={settings.notifications.riskAlerts} onChange={(v) => updateSection("notifications", "riskAlerts", v)} label="Risk Alerts" description="Receive alerts for predicted deployment risks." />
            <Toggle checked={settings.notifications.approvalRequests} onChange={(v) => updateSection("notifications", "approvalRequests", v)} label="Approval Requests" description="Know when a remediation needs your approval." />
            <Toggle checked={settings.notifications.weeklySummaries} onChange={(v) => updateSection("notifications", "weeklySummaries", v)} label="Weekly Summaries" description="A weekly summary of deployments and incidents." />
          </div>
        </section>

        <section className="settings-card security-card" id="settings-security">
          <div className="settings-card-heading"><div className="settings-heading-icon purple"><ShieldCheck size={22} /></div><div><h2>Security</h2><p>Security and access control settings.</p></div></div>
          <div className="security-toggles">
            <Toggle checked={settings.security.encryptedTokens} onChange={(v) => updateSection("security", "encryptedTokens", v)} label="Encrypted Token Storage" description="Securely store integration tokens (GitHub, etc.)." />
            <Toggle checked={settings.security.webhookVerification} onChange={(v) => updateSection("security", "webhookVerification", v)} label="Webhook Signature Verification" description="Verify GitHub webhook signatures for security." />
          </div>
          <div className="settings-session-row"><Clock3 size={18} /><div><strong>Session Timeout</strong><small>Automatically sign out after inactivity.</small></div><select value={settings.security.sessionTimeout} onChange={(e) => updateSection("security", "sessionTimeout", e.target.value)}><option>15 minutes</option><option>30 minutes</option><option>1 hour</option><option>4 hours</option><option>Never</option></select></div>
          <p className="settings-info-note"><LockKeyhole size={14} /> Security switches are preferences only until enforced by the backend.</p>
        </section>

        <section className="settings-card appearance-card" id="settings-appearance">
          <div className="settings-card-heading"><div className="settings-heading-icon purple"><Palette size={21} /></div><div><h2>Appearance</h2><p>Customize the look and feel of DeploySage AI.</p></div></div>
          <div className="appearance-label"><Monitor size={17} /><strong>Theme</strong></div>
          <div className="theme-options">
            {[{ name: "Midnight Blue", icon: Moon, cls: "midnight" }, { name: "Dark Purple", icon: Moon, cls: "purple" }, { name: "Light", icon: Sun, cls: "light" }].map(({ name, icon: Icon, cls }) => (
              <button key={name} className={`theme-option ${cls} ${settings.appearance.theme === name ? "selected" : ""}`} onClick={() => updateSection("appearance", "theme", name)} aria-pressed={settings.appearance.theme === name}>
                <Icon size={22} /><span>{name}</span>{settings.appearance.theme === name && <CheckCircle2 className="theme-check" size={15} />}
              </button>
            ))}
          </div>
          <div className="settings-session-row density-row"><SlidersHorizontal size={18} /><div><strong>Density</strong><small>Adjust spacing and content density.</small></div><select value={settings.appearance.density} onChange={(e) => updateSection("appearance", "density", e.target.value)}><option>Compact</option><option>Comfortable</option></select></div>
        </section>
      </div>

      <div className="settings-savebar">
        <span className="settings-unsaved-indicator">{JSON.stringify(settings) !== JSON.stringify(savedSettings) ? "You have unsaved changes" : "All changes saved on this device"}</span>
        <div><button className="settings-reset-btn" onClick={resetSettings}><RotateCcw size={15} /> Reset to Defaults</button><button className="settings-save-btn" onClick={saveSettings}><Save size={16} /> Save Changes</button></div>
      </div>

      {toast && <div className="settings-toast"><CheckCircle2 size={17} />{toast}</div>}

      {modal === "github" && (
        <Modal title="GitHub Connection" subtitle="Manage repository access for this DeploySage workspace." onClose={() => setModal(null)} footer={<><button className="settings-reset-btn" onClick={() => setModal(null)}>Cancel</button><button className="settings-save-btn" onClick={() => { setModal(null); setToast("GitHub preferences updated locally."); }}>Save Access</button></>}>
          <div className="settings-modal-status"><GitBranch size={24} /><div><strong>{settings.github.username}</strong><small>{settings.github.connected ? "Account connected (demo state)" : "Account disconnected"}</small></div><StatusPill tone={settings.github.connected ? "green" : "red"}>{settings.github.connected ? "Connected" : "Disconnected"}</StatusPill></div>
          <div className="settings-modal-section-title">Repository access</div>
          <p className="settings-modal-help">Choose which repositories this workspace should display. Live OAuth and permission changes require backend integration.</p>
          {settings.github.availableRepositories.map((repo) => <label className="settings-repo-check" key={repo}><span><GitBranch size={16} />{repo}</span><input type="checkbox" checked={settings.github.repositories.includes(repo)} onChange={(e) => toggleRepository(repo, e.target.checked)} /></label>)}
          <div className="settings-modal-inline-actions"><button className="settings-outline-btn" onClick={() => updateSection("github", "connected", !settings.github.connected)}>{settings.github.connected ? "Disconnect demo account" : "Reconnect demo account"}</button><button className="settings-outline-btn" onClick={() => updateSection("github", "webhookActive", !settings.github.webhookActive)}><Webhook size={15} /> {settings.github.webhookActive ? "Pause webhook status" : "Activate webhook status"}</button></div>
        </Modal>
      )}

      {modal === "memory" && (
        <Modal title="Manage Hindsight Memory" subtitle="Configure the memory bank and learning operations." onClose={() => setModal(null)} footer={<><button className="settings-reset-btn" onClick={() => setModal(null)}>Close</button><button className="settings-save-btn" onClick={() => { setModal(null); setToast("Memory preferences updated locally."); }}>Apply Preferences</button></>}>
          <label className="settings-modal-field">Memory bank name<input value={settings.memory.bank} onChange={(e) => updateSection("memory", "bank", e.target.value)} /></label>
          <label className="settings-modal-field">Memory retention<select value={settings.memory.retention} onChange={(e) => updateSection("memory", "retention", e.target.value)}><option>Keep memories indefinitely</option><option>Keep for 1 year</option><option>Keep for 90 days</option></select></label>
          <div className="settings-modal-section-title">Memory operations</div>
          {memoryItems.map(({ key, title, description, icon: Icon }) => <div className="settings-modal-memory-row" key={key}><Icon size={18} /><div><strong>{title}</strong><small>{description}</small></div><input type="checkbox" checked={settings.memory[key]} disabled={!settings.memory.enabled} onChange={(e) => updateSection("memory", key, e.target.checked)} /></div>)}
          <div className="settings-modal-warning"><CircleHelp size={16} /> These controls save local preferences; connect the Hindsight service to change live memory behavior.</div>
        </Modal>
      )}
    </div>
  );
}
