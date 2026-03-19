import { useState, useEffect } from "react";
import { Power, PowerOff, Loader2, AlertCircle, CheckCircle2 } from "lucide-react";

const INSTANCE_ID = "i-0d9173e9f5419417d";

// This calls your backend which calls AWS SDK
// Backend endpoint: POST /ec2/start or /ec2/stop, GET /ec2/status
const API_BASE = import.meta.env.VITE_EC2_CONTROLLER_URL || "https://ec2ctrl.thetanap.com";

async function fetchStatus() {
  const r = await fetch(`${API_BASE}/ec2/status`);
  if (!r.ok) throw new Error("Failed to fetch EC2 status");
  return r.json();
}

async function sendAction(action) {
  const r = await fetch(`${API_BASE}/ec2/${action}`, { method: "POST" });
  if (!r.ok) throw new Error(`Failed to ${action} EC2 instance`);
  return r.json();
}

const STATE_COLORS = {
  running: "text-emerald-400",
  stopped: "text-slate-500",
  stopping: "text-amber-400",
  pending: "text-blue-400",
  "shutting-down": "text-amber-400",
};

const STATE_LABELS = {
  running: "Running",
  stopped: "Stopped",
  stopping: "Stopping…",
  pending: "Starting…",
  "shutting-down": "Shutting down…",
};

export default function EC2Control() {
  const [state, setState]   = useState(null);   // e.g. "running", "stopped"
  const [loading, setLoad]  = useState(true);
  const [acting, setAct]    = useState(false);
  const [msg, setMsg]       = useState(null);   // { type: "ok" | "err", text }

  const refresh = async () => {
    try {
      const data = await fetchStatus();
      setState(data.state);
    } catch (e) {
      setState("unknown");
    } finally {
      setLoad(false);
    }
  };

  useEffect(() => {
    refresh();
    // Poll every 15 s while transitioning
    const id = setInterval(refresh, 15000);
    return () => clearInterval(id);
  }, []);

  const handleAction = async (action) => {
    setAct(true);
    setMsg(null);
    try {
      await sendAction(action);
      setMsg({ type: "ok", text: action === "start" ? "Instance is starting…" : "Instance is stopping…" });
      // Give AWS a moment then refresh
      setTimeout(refresh, 3000);
    } catch (e) {
      setMsg({ type: "err", text: e.message });
    } finally {
      setAct(false);
    }
  };

  const isRunning   = state === "running";
  const isStopped   = state === "stopped";
  const isTransient = state && !isRunning && !isStopped && state !== "unknown";

  return (
    <div className="flex items-center gap-3">
      {/* Status indicator */}
      <div className="flex items-center gap-2 text-xs">
        <span className="text-slate-600">EC2 Server</span>
        {loading ? (
          <Loader2 size={12} className="animate-spin text-slate-500" />
        ) : (
          <span className={`font-medium ${STATE_COLORS[state] || "text-slate-500"}`}>
            {STATE_LABELS[state] || state || "Unknown"}
          </span>
        )}
      </div>

      {/* Action buttons */}
      {!loading && (
        <>
          {(isStopped || state === "unknown") && (
            <button
              onClick={() => handleAction("start")}
              disabled={acting}
              title="Start EC2 instance"
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-600/20 border border-emerald-500/30
                         text-emerald-400 text-xs font-medium hover:bg-emerald-600/30 transition-colors disabled:opacity-50"
            >
              {acting ? <Loader2 size={12} className="animate-spin" /> : <Power size={12} />}
              Start
            </button>
          )}
          {(isRunning || isTransient) && (
            <button
              onClick={() => handleAction("stop")}
              disabled={acting || isTransient}
              title="Stop EC2 instance"
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-red-600/20 border border-red-500/30
                         text-red-400 text-xs font-medium hover:bg-red-600/30 transition-colors disabled:opacity-50"
            >
              {acting ? <Loader2 size={12} className="animate-spin" /> : <PowerOff size={12} />}
              {isTransient ? STATE_LABELS[state] : "Stop"}
            </button>
          )}
        </>
      )}

      {/* Toast message */}
      {msg && (
        <div className={`flex items-center gap-1.5 text-xs ${msg.type === "ok" ? "text-emerald-400" : "text-red-400"}`}>
          {msg.type === "ok"
            ? <CheckCircle2 size={12} />
            : <AlertCircle size={12} />}
          {msg.text}
        </div>
      )}
    </div>
  );
}
