import { useCallback, useEffect, useRef, useState } from "react";
import {
  AlertTriangle,
  ArrowRight,
  Bot,
  Brain,
  Check,
  CheckCircle2,
  ChevronDown,
  Clock3,
  Code2,
  Copy,
  Database,
  ExternalLink,
  FileText,
  GitBranch,
  GitPullRequest,
  History,
  Info,
  Layers,
  MessageCircle,
  MessageSquarePlus,
  Paperclip,
  RefreshCw,
  Search,
  Send,
  ShieldCheck,
  Sparkles,
  Terminal,
  ThumbsDown,
  ThumbsUp,
  Trash2,
  X,
} from "lucide-react";
import { useToast } from "../components/feedback/ToastProvider";
import "./AIAssistant.css";

const STORAGE_KEY = "deploysage-assistant-conversations-v2";
const ACTIVE_CHAT_KEY = "deploysage-assistant-active-chat-v2";

const suggestedQuestions = [
  {
    icon: RefreshCw,
    label: "Show recurring failures",
    prompt: "Show recurring failures in this repository.",
  },
  {
    icon: GitPullRequest,
    label: "Compare last successful run",
    prompt: "Compare the latest failed run with the last successful run.",
  },
  {
    icon: ShieldCheck,
    label: "Explain deployment risk",
    prompt: "Explain the deployment risk for the next release.",
  },
  {
    icon: Search,
    label: "Find related incidents",
    prompt: "Find incidents related to the current dependency failure.",
  },
];

const sampleLogLines = [
  { number: "01", text: "npm ERR! Found: react@18.3.1", tone: "error" },
  { number: "02", text: "npm ERR! node_modules/react", tone: "normal" },
  { number: "03", text: "npm ERR! Required: react@18.2.0", tone: "error" },
  { number: "04", text: "npm ERR! Fix the upstream dependency", tone: "normal" },
];

function makeId() {
  return globalThis.crypto?.randomUUID?.() || `chat-${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

function formatTime(date = new Date()) {
  return date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}

function createDemoConversation() {
  const now = Date.now();
  return {
    id: "deploysage-demo-conversation",
    title: "API Integration failure",
    updatedAt: now,
    messages: [
      {
        id: "demo-user-question",
        role: "user",
        text: "Why did the latest API Integration pipeline fail, and have we seen this before?",
        time: "10:24 AM",
        attachments: [],
      },
      {
        id: "demo-incident-answer",
        role: "assistant",
        kind: "incident-analysis",
        text: "The Unit Tests stage failed because the project expects react@18.2.0, but the installed dependency is react@18.3.1.",
        time: "10:24 AM",
        feedback: null,
      },
    ],
  };
}

function loadAssistantState() {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      const conversations = JSON.parse(stored);
      if (Array.isArray(conversations) && conversations.length > 0) {
        const activeId = localStorage.getItem(ACTIVE_CHAT_KEY);
        return {
          conversations,
          activeId: conversations.some((item) => item.id === activeId)
            ? activeId
            : conversations[0].id,
        };
      }
    }
  } catch {
    // Use the starter conversation when browser storage is unavailable.
  }

  const demo = createDemoConversation();
  return { conversations: [demo], activeId: demo.id };
}

function createDemoReply(question, attachments = []) {
  const normalized = question.toLowerCase();
  let text =
    "I can help investigate this using the connected repository context. This screen is currently running in demo mode, so the response is illustrative rather than a live repository diagnosis.";

  if (normalized.includes("risk") || normalized.includes("release") || normalized.includes("production")) {
    text =
      "The current sample assessment identifies a dependency version change and a similar historical failure as the main risk signals. Review the dependency manifest, verify the compatible version, and run the test suite before requesting approval. This is a demo assessment, not a live risk calculation.";
  } else if (normalized.includes("recurr") || normalized.includes("repeat")) {
    text =
      "The sample history shows recurring dependency conflicts and test failures after version updates. A previous React mismatch was resolved by pinning react@18.2.0. Connect the assistant API and Hindsight retrieval to calculate recurring patterns from your actual repository history.";
  } else if (normalized.includes("compare") || normalized.includes("successful run")) {
    text =
      "A meaningful comparison should inspect the commit, changed files, workflow stages, dependency lockfile, and environment variables between the failed run and the last successful run. The current frontend uses sample data; live comparison requires the pipeline history API.";
  } else if (normalized.includes("incident") || normalized.includes("related")) {
    text =
      "Two illustrative memories are associated with this dependency issue: MEM-104 (React dependency conflict) and MEM-087 (test failures after a version bump). Open Hindsight Memory to inspect the sample records; live results require the Hindsight Recall integration.";
  } else if (normalized.includes("hello") || normalized.includes("hi ") || normalized === "hi") {
    text = "Hello! I'm DeploySage AI. Ask me about pipeline failures, deployment risks, infrastructure changes, or previous incidents.";
  }

  if (attachments.length > 0) {
    text += ` I can see ${attachments.length} attached file${attachments.length === 1 ? "" : "s"} in this demo conversation (${attachments.map((file) => file.name).join(", ")}); actual file analysis requires the backend upload and assistant endpoint.`;
  }

  text += "\n\nDemo response — connect POST /api/assistant/chat for live, repository-grounded answers and Hindsight memories.";
  return text;
}

function getConversationTitle(text) {
  if (!text) return "New conversation";
  return text.length > 42 ? `${text.slice(0, 42).trim()}…` : text;
}

export default function AIAssistant({ onNavigate }) {
  const initialStateRef = useRef(null);
  if (!initialStateRef.current) initialStateRef.current = loadAssistantState();

  const [conversations, setConversations] = useState(initialStateRef.current.conversations);
  const [activeConversationId, setActiveConversationId] = useState(initialStateRef.current.activeId);
  const [prompt, setPrompt] = useState("");
  const [pendingFiles, setPendingFiles] = useState([]);
  const { showToast } = useToast();
  const [isTyping, setIsTyping] = useState(false);
  const [showPlan, setShowPlan] = useState(false);
  const [repository, setRepository] = useState("acme/platform-api");
  const [memoriesExpanded, setMemoriesExpanded] = useState(true);
  const [historyOpen, setHistoryOpen] = useState(false);
  const [showJumpToLatest, setShowJumpToLatest] = useState(false);

  const conversationRef = useRef(null);
  const fileInputRef = useRef(null);
  const typingTimerRef = useRef(null);
  const forceScrollRef = useRef(true);
  const wasNearBottomRef = useRef(true);
  const storageNoticeShownRef = useRef(false);

  const activeConversation = conversations.find((item) => item.id === activeConversationId) || conversations[0];
  const messages = activeConversation?.messages || [];

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(conversations));
      localStorage.setItem(ACTIVE_CHAT_KEY, activeConversationId);
    } catch {
      if (!storageNoticeShownRef.current) {
        storageNoticeShownRef.current = true;
        showToast("Conversation storage is unavailable; chats will remain in this session only.", {
          type: "warning",
          duration: 6500,
        });
      }
    }
  }, [conversations, activeConversationId, showToast]);

  useEffect(() => () => {
    if (typingTimerRef.current) window.clearTimeout(typingTimerRef.current);
  }, []);

  const updateMessages = useCallback((updater) => {
    setConversations((current) => current.map((conversation) => {
      if (conversation.id !== activeConversationId) return conversation;
      const nextMessages = typeof updater === "function" ? updater(conversation.messages) : updater;
      const firstUserMessage = nextMessages.find((item) => item.role === "user");
      return {
        ...conversation,
        messages: nextMessages,
        title: conversation.title === "New conversation" && firstUserMessage
          ? getConversationTitle(firstUserMessage.text)
          : conversation.title,
        updatedAt: Date.now(),
      };
    }));
  }, [activeConversationId]);

  const scrollToLatest = useCallback((behavior = "smooth") => {
    const element = conversationRef.current;
    if (!element) return;
    element.scrollTo({ top: element.scrollHeight, behavior });
    setShowJumpToLatest(false);
    wasNearBottomRef.current = true;
  }, []);

  useEffect(() => {
    const element = conversationRef.current;
    if (!element) return;
    if (forceScrollRef.current || wasNearBottomRef.current) {
      requestAnimationFrame(() => scrollToLatest("smooth"));
      forceScrollRef.current = false;
    }
  }, [messages, isTyping, scrollToLatest]);

  const handleConversationScroll = () => {
    const element = conversationRef.current;
    if (!element) return;
    const distanceFromBottom = element.scrollHeight - element.scrollTop - element.clientHeight;
    const nearBottom = distanceFromBottom < 130;
    wasNearBottomRef.current = nearBottom;
    setShowJumpToLatest(!nearBottom);
  };

  const clearTypingTimer = () => {
    if (typingTimerRef.current) {
      window.clearTimeout(typingTimerRef.current);
      typingTimerRef.current = null;
    }
    setIsTyping(false);
  };

  const appendDemoReply = (question, attachments = []) => {
    setIsTyping(true);
    typingTimerRef.current = window.setTimeout(() => {
      updateMessages((current) => [
        ...current,
        {
          id: makeId(),
          role: "assistant",
          text: createDemoReply(question, attachments),
          time: formatTime(),
          feedback: null,
        },
      ]);
      setIsTyping(false);
      typingTimerRef.current = null;
    }, 850);
  };

  const submitPrompt = (value = prompt) => {
    const text = value.trim();
    if (!text && pendingFiles.length === 0) return;

    const filesForMessage = pendingFiles.map(({ name, size, type }) => ({ name, size, type }));
    const messageText = text || "Please review the attached context.";
    forceScrollRef.current = true;

    updateMessages((current) => [
      ...current,
      {
        id: makeId(),
        role: "user",
        text: messageText,
        time: formatTime(),
        attachments: filesForMessage,
      },
    ]);

    setPrompt("");
    setPendingFiles([]);
    appendDemoReply(messageText, filesForMessage);
  };

  const handleComposerKeyDown = (event) => {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      submitPrompt();
    }
  };

  const handleFileChange = (event) => {
    const selectedFiles = Array.from(event.target.files || []);
    if (!selectedFiles.length) return;
    const maxSize = 10 * 1024 * 1024;
    const accepted = selectedFiles.filter((file) => file.size <= maxSize);
    const rejected = selectedFiles.length - accepted.length;
    setPendingFiles((current) => [...current, ...accepted.map((file) => ({
      name: file.name,
      size: file.size,
      type: file.type || "application/octet-stream",
    }))]);
    if (rejected > 0) {
      showToast(`${rejected} file(s) exceeded the 10 MB limit and were not attached.`, {
        type: "warning",
      });
    } else if (accepted.length > 0) {
      showToast("Files attached to this demo message. Actual file processing requires backend upload integration.", {
        type: "info",
      });
    }
    event.target.value = "";
  };

  const copyText = async (text, successMessage = "Copied to clipboard.") => {
    try {
      await navigator.clipboard.writeText(text);
      showToast(successMessage, { type: "success" });
    } catch {
      showToast("Clipboard access is unavailable in this browser.", { type: "error" });
    }
  };

  const copyLogs = () => copyText(sampleLogLines.map((line) => line.text).join("\n"), "Log excerpt copied.");

  const handleFeedback = (messageId, value) => {
    updateMessages((current) => current.map((message) => message.id === messageId
      ? { ...message, feedback: message.feedback === value ? null : value }
      : message));
    showToast(
      value === "helpful" ? "Response marked as helpful." : "Feedback recorded.",
      { type: "success" }
    );
  };

  const regenerateResponse = (messageId) => {
    const index = messages.findIndex((message) => message.id === messageId);
    const precedingUser = [...messages.slice(0, index)].reverse().find((message) => message.role === "user");
    if (!precedingUser) return;
    clearTypingTimer();
    updateMessages((current) => current.filter((message) => message.id !== messageId));
    forceScrollRef.current = true;
    appendDemoReply(precedingUser.text, precedingUser.attachments || []);
  };

  const createNewChat = () => {
    clearTypingTimer();
    const id = makeId();
    setConversations((current) => [{
      id,
      title: "New conversation",
      updatedAt: Date.now(),
      messages: [],
    }, ...current]);
    setActiveConversationId(id);
    setPrompt("");
    setPendingFiles([]);
    setShowPlan(false);
    setHistoryOpen(false);
    showToast("New conversation started.", { type: "success" });
    forceScrollRef.current = true;
  };

  const clearConversation = () => {
    clearTypingTimer();
    updateMessages([]);
    setPrompt("");
    setPendingFiles([]);
    showToast("Conversation cleared.", { type: "info" });
    forceScrollRef.current = true;
  };

  const openConversation = (id) => {
    clearTypingTimer();
    setActiveConversationId(id);
    setHistoryOpen(false);
    setPrompt("");
    setPendingFiles([]);
    forceScrollRef.current = true;
    wasNearBottomRef.current = true;
  };

  const deleteConversation = (id) => {
    const remaining = conversations.filter((item) => item.id !== id);
    if (remaining.length === 0) {
      const fresh = { id: makeId(), title: "New conversation", updatedAt: Date.now(), messages: [] };
      setConversations([fresh]);
      setActiveConversationId(fresh.id);
    } else {
      setConversations(remaining);
      if (activeConversationId === id) setActiveConversationId(remaining[0].id);
    }
  };

  const sortedHistory = [...conversations].sort((a, b) => b.updatedAt - a.updatedAt);

  return (
    <div className="assistant-page">
      <div className="as-workspace-bar">
        <div className="as-workspace-title">
          <div className="as-eyebrow">DEVOPS COPILOT WORKSPACE</div>
          <p>Investigate incidents with repository context and deployment memory.</p>
        </div>
        <div className="as-workspace-controls">
          <label className="as-repo-picker">
            <GitBranch size={17} />
            <select value={repository} onChange={(event) => setRepository(event.target.value)} aria-label="Select repository">
              <option value="acme/platform-api">acme/platform-api</option>
              <option value="acme/frontend-dashboard">acme/frontend-dashboard</option>
              <option value="acme/auth-service">acme/auth-service</option>
            </select>
            <ChevronDown size={15} />
          </label>
          <span className="as-connected"><i /> GitHub Connected</span>
        </div>
      </div>

      <div className="as-layout">
        <section className="as-chat-panel">
          <div className="as-chat-topline">
            <div className="as-chat-brand"><span className="as-brand-icon"><Bot size={19} /></span><div><strong>DeploySage AI</strong><small>{activeConversation?.title || "New conversation"}</small></div></div>
            <div className="as-chat-tools">
              <span className="as-demo-indicator"><i /> Demo conversation</span>
              <button className="as-tool-button" onClick={createNewChat} title="Start a new chat"><MessageSquarePlus size={16} /><span>New chat</span></button>
              <button className={`as-tool-button ${historyOpen ? "selected" : ""}`} onClick={() => setHistoryOpen((value) => !value)} title="Open chat history"><History size={16} /><span>History</span></button>
              <button className="as-tool-button as-clear-button" onClick={clearConversation} title="Clear this conversation"><Trash2 size={16} /><span>Clear</span></button>
            </div>
          </div>

          <div className="as-conversation-wrap">
            <div className="as-conversation" ref={conversationRef} onScroll={handleConversationScroll} aria-label="Chat conversation" aria-live="polite">
              <div className="as-date-divider"><span>Today</span></div>

              {messages.length === 0 && (
                <div className="as-empty-chat">
                  <span className="as-empty-icon"><Bot size={27} /></span>
                  <h3>How can I help with your deployments?</h3>
                  <p>Ask about pipeline failures, deployment risks, infrastructure changes, or lessons from previous incidents.</p>
                  <div className="as-empty-prompts">
                    {suggestedQuestions.slice(0, 2).map(({ icon: Icon, label, prompt: question }) => (
                      <button key={label} onClick={() => submitPrompt(question)}><Icon size={15} />{label}</button>
                    ))}
                  </div>
                </div>
              )}

              {messages.map((message) => (
                <article className={`as-message ${message.role === "user" ? "as-user-message" : "as-agent-message"}`} key={message.id}>
                  {message.role === "user" ? (
                    <>
                      <div className="as-avatar as-user-avatar">S</div>
                      <div className="as-message-body">
                        <div className="as-message-meta as-user-meta"><strong>You</strong><span>{message.time}</span></div>
                        <div className="as-user-bubble">
                          {message.text}
                          {message.attachments?.length > 0 && (
                            <div className="as-message-attachments">
                              {message.attachments.map((file, index) => <span key={`${file.name}-${index}`}><FileText size={13} />{file.name}</span>)}
                            </div>
                          )}
                        </div>
                      </div>
                    </>
                  ) : (
                    <>
                      <div className="as-avatar as-agent-avatar"><Bot size={20} /></div>
                      <div className="as-message-body">
                        <div className="as-message-meta"><strong>DeploySage AI</strong><span>{message.time}</span><span className="as-memory-tag"><Brain size={12} /> {message.kind === "incident-analysis" ? "Memory assisted" : "Assistant"}</span></div>

                        {message.kind === "incident-analysis" ? (
                          <>
                            <div className="as-ai-bubble as-incident-response">
                              <p className="as-answer-text">The <strong className="as-inline-alert">Unit Tests</strong> stage failed because the project expects <code>react@18.2.0</code>, but the installed dependency is <code>react@18.3.1</code>.</p>
                              <div className="as-incident-banner"><AlertTriangle size={18} /><strong>Run #2486 · Failed · Unit Tests</strong><span>Severity: High</span></div>
                              <div className="as-log-card">
                                <div className="as-card-heading"><span><Terminal size={17} /> Evidence (Log Excerpt)</span><button onClick={copyLogs}><Copy size={14} /> Copy logs</button></div>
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
                                <div className="as-next-step-actions"><button className="as-plan-button" onClick={() => setShowPlan((value) => !value)}><CheckCircle2 size={15} /> {showPlan ? "Hide remediation plan" : "Create remediation plan"}</button><button className="as-secondary-button" onClick={() => onNavigate?.("Failure Analysis")}><FileText size={15} /> Full analysis</button><button className="as-secondary-button" onClick={() => onNavigate?.("Hindsight Memory")}><Layers size={15} /> Memory details</button></div>
                                {showPlan && <div className="as-plan-detail"><strong>Proposed plan — pending review</strong><p>1. Align the React dependency version. 2. Regenerate the lockfile. 3. Run tests. 4. Submit a separate approval request before any automated workflow action.</p><button onClick={() => onNavigate?.("Approvals & Actions")}>Open Approvals &amp; Actions <ArrowRight size={14} /></button></div>}
                              </div>
                            </div>
                          </>
                        ) : (
                          <div className="as-ai-bubble as-followup-response">
                            {message.text.split("\n").map((line, index) => <p key={`${message.id}-${index}`}>{line || " "}</p>)}
                            {message.attachments?.length > 0 && <div className="as-message-attachments">{message.attachments.map((file, index) => <span key={`${file.name}-${index}`}><FileText size={13} />{file.name}</span>)}</div>}
                          </div>
                        )}

                        <div className="as-message-actions" aria-label="Assistant response actions">
                          <button onClick={() => copyText(message.text, "AI response copied.")} title="Copy response"><Copy size={14} /><span>Copy</span></button>
                          <button onClick={() => regenerateResponse(message.id)} title="Regenerate response"><RefreshCw size={14} /><span>Regenerate</span></button>
                          <button className={message.feedback === "helpful" ? "feedback-active" : ""} onClick={() => handleFeedback(message.id, "helpful")} title="Mark as helpful" aria-pressed={message.feedback === "helpful"}><ThumbsUp size={14} /></button>
                          <button className={message.feedback === "not-helpful" ? "feedback-active" : ""} onClick={() => handleFeedback(message.id, "not-helpful")} title="Mark as not helpful" aria-pressed={message.feedback === "not-helpful"}><ThumbsDown size={14} /></button>
                        </div>
                      </div>
                    </>
                  )}
                </article>
              ))}

              {isTyping && (
                <div className="as-message as-agent-message as-typing-row">
                  <div className="as-avatar as-agent-avatar"><Bot size={20} /></div>
                  <div className="as-message-body"><div className="as-message-meta"><strong>DeploySage AI</strong><span>typing…</span></div><div className="as-typing-bubble"><i /><i /><i /><span>Thinking through repository context</span></div></div>
                </div>
              )}
            </div>

            {showJumpToLatest && <button className="as-jump-latest" onClick={() => scrollToLatest()}><ArrowRight size={15} /> Jump to latest</button>}
          </div>

          <div className="as-composer-area">
            {pendingFiles.length > 0 && (
              <div className="as-pending-files">
                {pendingFiles.map((file, index) => <span key={`${file.name}-${index}`}><FileText size={13} />{file.name}<button onClick={() => setPendingFiles((current) => current.filter((_, fileIndex) => fileIndex !== index))} aria-label={`Remove ${file.name}`}><X size={13} /></button></span>)}
              </div>
            )}
            <form className="as-composer" onSubmit={(event) => { event.preventDefault(); submitPrompt(); }}>
              <input ref={fileInputRef} type="file" multiple className="as-hidden-file-input" onChange={handleFileChange} accept=".txt,.log,.json,.yaml,.yml,.xml,.md,.pdf,.png,.jpg,.jpeg,.csv" />
              <button type="button" className="as-attach-button" aria-label="Attach files" title="Attach files (10 MB max each)" onClick={() => fileInputRef.current?.click()}><Paperclip size={19} /></button>
              <textarea value={prompt} onChange={(event) => setPrompt(event.target.value)} onKeyDown={handleComposerKeyDown} rows={1} placeholder="Ask DeploySage about pipelines, incidents, risks, or deployment history…" aria-label="Ask DeploySage" />
              <button className="as-send-button" type="submit" disabled={!prompt.trim() && pendingFiles.length === 0} aria-label="Send message" title="Send message"><Send size={18} /></button>
            </form>
            <p className="as-privacy-note"><ShieldCheck size={13} /> Demo mode: responses use sample content; connect the assistant API for repository-grounded answers and file processing.</p>
          </div>
        </section>

        <aside className="as-context-column">
          <section className="as-side-panel as-context-panel">
            <div className="as-side-heading"><Layers size={19} /><h2>Context &amp; Memory</h2><span className="as-context-live"><i /> Active</span></div>
            <div className="as-context-rows">
              <div><span><GitBranch size={15} /> Repository</span><strong>{repository}</strong></div>
              <div><span><GitPullRequest size={15} /> Branch</span><strong className="as-branch-pill">develop</strong></div>
              <div><span><Code2 size={15} /> Latest Run</span><strong className="as-failed-pill">#2486 (Failed)</strong></div>
              <div><span><AlertTriangle size={15} /> Incident Severity</span><strong className="as-high-pill">High</strong></div>
              <div><span><Brain size={15} /> Memory Status</span><strong className="as-memory-pill">2 memories recalled</strong></div>
            </div>
          </section>

          <section className="as-side-panel as-related-panel">
            <button className="as-side-heading as-collapse-heading" onClick={() => setMemoriesExpanded((value) => !value)} aria-expanded={memoriesExpanded}>
              <Database size={18} /><h2>Relevant Memories (2)</h2><ChevronDown className={memoriesExpanded ? "as-chevron-open" : ""} size={17} />
            </button>
            {memoriesExpanded && <div className="as-memory-list">
              <article className="as-memory-item"><div className="as-memory-item-icon"><Database size={17} /></div><div><strong>MEM-104: React dependency conflict</strong><p>Resolved by pinning react@18.2.0 in package.json.</p><small>Run #2319 · May 19, 2024</small></div><button onClick={() => onNavigate?.("Hindsight Memory")} aria-label="Open memory MEM-104"><ExternalLink size={14} /></button></article>
              <article className="as-memory-item"><div className="as-memory-item-icon"><Database size={17} /></div><div><strong>MEM-087: Test failures after version bump</strong><p>Similar test failures caused by an incompatible library version.</p><small>Run #2081 · Apr 24, 2024</small></div><button onClick={() => onNavigate?.("Hindsight Memory")} aria-label="Open memory MEM-087"><ExternalLink size={14} /></button></article>
              <button className="as-view-all-memory" onClick={() => onNavigate?.("Hindsight Memory")}>View all deployment memories <ArrowRight size={14} /></button>
            </div>}
          </section>

          <section className="as-side-panel as-suggestions-panel">
            <div className="as-side-heading"><MessageCircle size={18} /><h2>Suggested Questions</h2></div>
            <div className="as-suggestions-list">{suggestedQuestions.map(({ icon: Icon, label, prompt: question }) => <button key={label} onClick={() => submitPrompt(question)}><Icon size={16} /><span>{label}</span><ArrowRight size={15} /></button>)}</div>
          </section>

          <div className="as-context-footnote"><Info size={14} /> Recommendations are advisory. Review evidence and obtain approval before executing remediation.</div>
        </aside>
      </div>

      {historyOpen && (
        <div className="as-history-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setHistoryOpen(false); }}>
          <section className="as-history-dialog" role="dialog" aria-modal="true" aria-labelledby="as-history-title">
            <div className="as-history-header"><div><h2 id="as-history-title"><History size={19} /> Chat history</h2><p>Your conversations are saved in this browser.</p></div><button onClick={() => setHistoryOpen(false)} aria-label="Close history"><X size={18} /></button></div>
            <div className="as-history-list">
              {sortedHistory.length === 0 && <p className="as-history-empty">No saved conversations yet.</p>}
              {sortedHistory.map((conversation) => (
                <div className={`as-history-item ${conversation.id === activeConversationId ? "active" : ""}`} key={conversation.id}>
                  <button className="as-history-open" onClick={() => openConversation(conversation.id)}><MessageCircle size={17} /><span><strong>{conversation.title || "New conversation"}</strong><small>{conversation.messages.length} messages · {new Date(conversation.updatedAt).toLocaleString()}</small></span></button>
                  <button className="as-history-delete" onClick={() => deleteConversation(conversation.id)} aria-label={`Delete ${conversation.title}`} title="Delete conversation"><Trash2 size={15} /></button>
                </div>
              ))}
            </div>
            <div className="as-history-footer"><span>Stored locally in this browser</span><button onClick={createNewChat}><MessageSquarePlus size={15} /> New chat</button></div>
          </section>
        </div>
      )}
    </div>
  );
}
