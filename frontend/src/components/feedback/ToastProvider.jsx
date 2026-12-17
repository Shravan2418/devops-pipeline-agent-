import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import {
  AlertTriangle,
  CheckCircle2,
  Info,
  X,
  XCircle,
} from "lucide-react";
import "./ToastProvider.css";

const ToastContext = createContext(null);

const TOAST_CONFIG = {
  success: { label: "Success", icon: CheckCircle2, duration: 3000 },
  info: { label: "Information", icon: Info, duration: 4000 },
  warning: { label: "Warning", icon: AlertTriangle, duration: 6000 },
  error: { label: "Error", icon: XCircle, duration: 8000 },
};

const MAX_VISIBLE_TOASTS = 3;

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);
  const timersRef = useRef(new Map());
  const sequenceRef = useRef(0);

  const dismissToast = useCallback((id) => {
    const timer = timersRef.current.get(id);
    if (timer) window.clearTimeout(timer);
    timersRef.current.delete(id);
    setToasts((current) => current.filter((toast) => toast.id !== id));
  }, []);

  const showToast = useCallback((message, options = {}) => {
    const normalizedOptions = typeof options === "string"
      ? { type: options }
      : options;
    const type = Object.hasOwn(TOAST_CONFIG, normalizedOptions.type)
      ? normalizedOptions.type
      : "success";
    const config = TOAST_CONFIG[type];
    const duration = Number.isFinite(normalizedOptions.duration)
      ? Math.max(0, normalizedOptions.duration)
      : config.duration;
    const id = `toast-${Date.now()}-${sequenceRef.current++}`;

    const toast = {
      id,
      type,
      title: normalizedOptions.title || config.label,
      message: String(message ?? ""),
      duration,
    };

    setToasts((current) => [...current, toast].slice(-MAX_VISIBLE_TOASTS));

    // duration: 0 keeps the notification visible until the user closes it.
    if (duration > 0) {
      const timer = window.setTimeout(() => dismissToast(id), duration);
      timersRef.current.set(id, timer);
    }

    return id;
  }, [dismissToast]);

  useEffect(() => () => {
    timersRef.current.forEach((timer) => window.clearTimeout(timer));
    timersRef.current.clear();
  }, []);

  const contextValue = useMemo(
    () => ({ showToast, dismissToast }),
    [showToast, dismissToast]
  );

  return (
    <ToastContext.Provider value={contextValue}>
      {children}
      <div className="ds-toast-viewport" aria-label="Notifications" aria-live="polite">
        {toasts.map((toast) => {
          const config = TOAST_CONFIG[toast.type];
          const Icon = config.icon;
          const role = toast.type === "error" || toast.type === "warning"
            ? "alert"
            : "status";

          return (
            <section
              className={`ds-toast ds-toast-${toast.type}`}
              key={toast.id}
              role={role}
              aria-atomic="true"
              style={{ "--ds-toast-duration": `${toast.duration}ms` }}
            >
              <span className="ds-toast-icon"><Icon size={19} strokeWidth={2.2} /></span>
              <div className="ds-toast-copy">
                <strong>{toast.title}</strong>
                <p>{toast.message}</p>
              </div>
              <button
                className="ds-toast-close"
                type="button"
                onClick={() => dismissToast(toast.id)}
                aria-label="Dismiss notification"
              >
                <X size={17} />
              </button>
              {toast.duration > 0 && <span className="ds-toast-progress" aria-hidden="true" />}
            </section>
          );
        })}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const context = useContext(ToastContext);
  if (!context) {
    throw new Error("useToast must be used inside ToastProvider.");
  }
  return context;
}
