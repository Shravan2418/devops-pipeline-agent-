import { useState } from "react";
import {
  AlertTriangle,
  ArrowRight,
  Bot,
  Brain,
  CheckCircle2,
  ChevronDown,
  Code2,
  Copy,
  Database,
  ExternalLink,
  FileText,
  GitBranch,
  GitPullRequest,
  Info,
  Layers,
  MessageCircle,
  Paperclip,
  RefreshCw,
  Search,
  Send,
  ShieldCheck,
  Sparkles,
  Terminal,
  TrendingUp,
  X,
} from "lucide-react";
import "./AIAssistant.css";

const suggestedQuestions = [
  { icon: RefreshCw, label: "Show recurring failures", prompt: "Show recurring failures in this repository." },
  { icon: TrendingUp, label: "Compare last successful run", prompt: "Compare the latest failed run with the last successful run." },
  { icon: ShieldCheck, label: "Explain deployment risk", prompt: "Explain the deployment risk for the next release." },
  { icon: Search, label: "Find related incidents", prompt: "Find incidents related to the current dependency failure." },
];


const sampleLogLines = [
  { number: "01", text: "npm ERR! Found: react@18.3.1", tone: "error" },
  { number: "02", text: "npm ERR! node_modules/react", tone: "normal" },
  { number: "03", text: "npm ERR! Required: react@18.2.0", tone: "error" },
  { number: "04", text: "npm ERR! Fix the upstream dependency", tone: "normal" },
];

export default function AIAssistant({ onNavigate }) {
  const [prompt, setPrompt] = useState("");
  const [messages, setMessages] = useState([]);
  const [notice, setNotice] = useState("");
  const [showPlan, setShowPlan] = useState(false);
  const [repository, setRepository] = useState("acme/platform-api");

  const submitPrompt = (value = prompt) => {
    const text = value.trim();
    if (!text) return;
    setMessages((current) => [
      ...current,
      { id: `${Date.now()}-user`, role: "user", text },
      {
        id: `${Date.now()}-assistant`,
        role: "assistant",
        text: "Your question has been added to the conversation. This frontend is currently in demo mode; connect POST /api/assistant/chat to generate live repository-grounded answers and retrieve Hindsight memories.",
      },
    ]);
    setPrompt("");
  };

  const copyLogs = async () => {
    try {
      await navigator.clipboard.writeText(sampleLogLines.map((line) => line.text).join("\n"));
      setNotice("Log excerpt copied.");
    } catch {
      setNotice("Clipboard access is unavailable in this browser.");
    }
  };

  return (
    <div className="assistant-page">
      <div className="as-workspace-bar">
        <div className="as-workspace-title">
          <div className="as-eyebrow">DEVOPS COPILOT WORKSPACE</div>
          <p>Investigate incidents with repository context and deployment memory.</p>
        </div>
        <div className="as-workspace-controls">
          <label className="as-repo-picker"><GitBranch size={16} /><select value={repository} onChange={(event) => setRepository(event.target.value)} aria-label="Select repository"><option>acme/platform-api</option><option>acme/frontend-dashboard</option><option>acme/auth-service</option></select><ChevronDown size={14} /></label>
          <span className="as-connected"><i /> GitHub Connected</span>
        </div>
      </div>

      {notice && <div className="as-notice" role="status"><CheckCircle2 size={15} />{notice}<button onClick={() => setNotice("")} aria-label="Dismiss"><X size={14} /></button></div>}

      <div className="as-layout">
        <section className="as-chat-panel">
          <div className="as-chat-topline"><span><Bot size={18} /> DeploySage AI</span><span className="as-demo-indicator"><i /> Demo conversation</span></div>
          <div className="as-conversation">
            <div className="as-date-divider"><span>Today</span></div>

            <div className="as-message as-user-message">
              <div className="as-avatar as-user-avatar">S</div>
              <div className="as-message-body"><div className="as-message-meta"><strong>You</strong><span>10:24 AM</span></div><div className="as-user-bubble">Why did the latest API Integration pipeline fail, and have we seen this before?</div></div>
            </div>

            <div className="as-message as-agent-message">
              <div className="as-avatar as-agent-avatar"><Bot size={20} /></div>
              <div className="as-message-body">
                <div className="as-message-meta"><strong>DeploySage AI</strong><span>10:24 AM</span><span className="as-memory-tag"><Brain size={12} /> Memory assisted</span></div>
                <p className="as-answer-text">The <strong className="as-inline-alert">Unit Tests</strong> stage failed because the project expects <code>react@18.2.0</code>, but the installed dependency is <code>react@18.3.1</code>.</p>
                <div className="as-incident-banner"><AlertTriangle size={18} /><strong>Run #2486 · Failed · Unit Tests</strong><span>Severity: High</span></div>
                <div className="as-log-card">
                  <div className="as-card-heading"><span><Terminal size={17} /> Evidence (Log Excerpt)</span><button onClick={copyLogs}><Copy size={14} /> Copy</button></div>
                  <div className="as-log-lines">{sampleLogLines.map((line) => <p key={line.number}><span>{line.number}</span><code className={line.tone}>{line.text}</code></p>)}</div>
                </div>
                <div className="as-memory-card">
                  <div className="as-memory-card-head"><span><Brain size={20} /> Hindsight Memory</span><strong><Layers size={13} /> 2 related incidents recalled</strong><em><CheckCircle2 size={13} /> Pattern matched</em></div>
                  <p>A similar dependency conflict occurred in Run #2319 (May 19, 2024) and was resolved by pinning the compatible version <code>react@18.2.0</code> in <code>package.json</code>. This appears to be a recurring React version mismatch.</p>
                  <div className="as-memory-links"><button onClick={() => onNavigate?.("Pipelines")}><GitPullRequest size={14} /> Run #2319 <span>(Similar incident)</span><ExternalLink size={13} /></button><button onClick={() => onNavigate?.("Hindsight Memory")}><Database size={14} /> MEM-104 <span>(Dependency conflict)</span><ExternalLink size={13} /></button></div>
                </div>
                <div className="as-next-step-card">
                  <div className="as-next-step-heading"><Sparkles size={19} /><strong>Recommended Next Step</strong></div>
                  <div className="as-next-step-content"><ol><li>Review <code>package.json</code> and pin React to <code>react@18.2.0</code>.</li><li>Run the unit tests locally or in a new pipeline run to verify the fix.</li></ol><div className="as-approval-note"><Info size={16} /> I can propose remediation steps, but I will not execute any action without your approval.</div></div>
                  <div className="as-next-step-actions"><button className="as-plan-button" onClick={() => setShowPlan((value) => !value)}><CheckCircle2 size={15} /> {showPlan ? "Hide remediation plan" : "Create Remediation Plan"}</button><button className="as-secondary-button" onClick={() => onNavigate?.("Failure Analysis")}><FileText size={15} /> View Full Analysis</button><button className="as-secondary-button" onClick={() => onNavigate?.("Hindsight Memory")}><Layers size={15} /> View Memory Details</button></div>
                  {showPlan && <div className="as-plan-detail"><strong>Proposed plan — pending review</strong><p>1. Align the React dependency version. 2. Regenerate the lockfile. 3. Run tests. 4. Submit a separate approval request before any automated workflow action.</p><button onClick={() => onNavigate?.("Approvals & Actions")}>Open Approvals &amp; Actions <ArrowRight size={14} /></button></div>}
                </div>
              </div>
            </div>

            {messages.map((message) => (
              <div className={`as-message ${message.role === "user" ? "as-user-message" : "as-agent-message"}`} key={message.id}>
                <div className={`as-avatar ${message.role === "user" ? "as-user-avatar" : "as-agent-avatar"}`}>{message.role === "user" ? "S" : <Bot size={20} />}</div>
                <div className="as-message-body"><div className="as-message-meta"><strong>{message.role === "user" ? "You" : "DeploySage AI"}</strong><span>Just now</span>{message.role === "assistant" && <span className="as-demo-indicator">Demo response</span>}</div><div className={message.role === "user" ? "as-user-bubble" : "as-followup-response"}>{message.text}</div></div>
              </div>
            ))}
          </div>

          <form className="as-composer" onSubmit={(event) => { event.preventDefault(); submitPrompt(); }}>
            <button type="button" className="as-attach-button" aria-label="Attach context" onClick={() => setNotice("File attachments will be supported when the assistant API is connected.")}><Paperclip size={19} /></button>
            <input value={prompt} onChange={(event) => setPrompt(event.target.value)} placeholder="Ask DeploySage about pipelines, incidents, risks, or deployment history..." aria-label="Ask DeploySage" />
            <button className="as-send-button" type="submit" disabled={!prompt.trim()} aria-label="Send message"><Send size={18} /></button>
          </form>
          <p className="as-privacy-note"><ShieldCheck size={13} /> Responses should use repository history and Hindsight memories; verify recommendations before approval.</p>
        </section>

        <aside className="as-context-column">
          <section className="as-side-panel as-context-panel">
            <div className="as-side-heading"><Layers size={19} /><h2>Context &amp; Memory</h2></div>
            <div className="as-context-rows">
              <div><span><GitBranch size={15} /> Repository</span><strong>{repository}</strong></div>
              <div><span><GitPullRequest size={15} /> Branch</span><strong className="as-branch-pill">develop</strong></div>
              <div><span><Code2 size={15} /> Latest Run</span><strong className="as-failed-pill">#2486 (Failed)</strong></div>
              <div><span><AlertTriangle size={15} /> Incident Severity</span><strong className="as-high-pill">High</strong></div>
              <div><span><Brain size={15} /> Memory Status</span><strong className="as-memory-pill">2 memories recalled</strong></div>
            </div>
          </section>

          <section className="as-side-panel as-related-panel">
            <div className="as-side-heading"><Database size={18} /><h2>Relevant Memories (2)</h2><ChevronDown size={16} /></div>
            <article className="as-memory-item"><div className="as-memory-item-icon"><Database size={17} /></div><div><strong>MEM-104: React dependency conflict</strong><p>Resolved by pinning react@18.2.0 in package.json.</p><small>Run #2319 · May 19, 2024</small></div><button onClick={() => onNavigate?.("Hindsight Memory")} aria-label="Open memory"><ExternalLink size={14} /></button></article>
            <article className="as-memory-item"><div className="as-memory-item-icon"><Database size={17} /></div><div><strong>MEM-087: Test failures after version bump</strong><p>Similar test failures caused by an incompatible library version.</p><small>Run #2081 · Apr 24, 2024</small></div><button onClick={() => onNavigate?.("Hindsight Memory")} aria-label="Open memory"><ExternalLink size={14} /></button></article>
          </section>

          <section className="as-side-panel as-suggestions-panel">
            <div className="as-side-heading"><MessageCircle size={18} /><h2>Suggested Questions</h2></div>
            <div className="as-suggestions-list">{suggestedQuestions.map(({ icon: Icon, label, prompt: question }) => <button key={label} onClick={() => submitPrompt(question)}><Icon size={16} /><span>{label}</span><ArrowRight size={15} /></button>)}</div>
          </section>

          <div className="as-context-footnote"><Info size={14} /> This is a UI demo. Live answers require the backend assistant endpoint and authenticated repository context.</div>
        </aside>
      </div>
    </div>
  );
}
