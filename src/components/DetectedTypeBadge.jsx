const CONF_COLORS = {
  high:   "bg-emerald-500/15 text-emerald-400 border-emerald-500/40",
  medium: "bg-yellow-500/15 text-yellow-400 border-yellow-500/40",
  low:    "bg-red-500/15 text-red-400 border-red-500/40",
};

export default function DetectedTypeBadge({ detectedType }) {
  if (!detectedType?.specific_type) return null;
  const conf = detectedType.confidence || "low";
  return (
    <div className="flex flex-wrap items-center gap-2">
      <span className="tag bg-blue-500/15 text-blue-300 border border-blue-500/40">
        {detectedType.specific_type}
      </span>
      <span className={`tag border ${CONF_COLORS[conf] || CONF_COLORS.low}`}>
        {conf} confidence
      </span>
      {detectedType.view && detectedType.view !== "Unknown" && (
        <span className="tag bg-slate-700/50 text-slate-400 border border-slate-600/50">
          View: {detectedType.view}
        </span>
      )}
    </div>
  );
}
