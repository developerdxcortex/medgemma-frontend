import { Calendar, Layers, Loader2 } from "lucide-react";

function formatDate(raw) {
  if (!raw || raw === "Unknown") return "Unknown date";
  try {
    const s = String(raw).replace(/\D/g, "");
    if (s.length >= 8) {
      const d = new Date(`${s.slice(0,4)}-${s.slice(4,6)}-${s.slice(6,8)}`);
      return d.toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });
    }
  } catch { /* ignore */ }
  return raw;
}

function modalityColor(mod) {
  const m = (mod || "").toUpperCase();
  if (m.includes("CR") || m.includes("DX")) return "bg-blue-500/20 text-blue-300";
  if (m.includes("CT"))   return "bg-orange-500/20 text-orange-300";
  if (m.includes("MR"))   return "bg-purple-500/20 text-purple-300";
  if (m.includes("US"))   return "bg-teal-500/20 text-teal-300";
  if (m.includes("PT"))   return "bg-pink-500/20 text-pink-300";
  return "bg-slate-700 text-slate-300";
}

export default function StudyList({ studies, selectedStudy, onSelect, loading }) {
  if (loading) return (
    <div className="flex items-center justify-center py-12 text-slate-500">
      <Loader2 size={20} className="animate-spin mr-2" /> Loading studies...
    </div>
  );

  if (!studies?.length) return (
    <p className="text-slate-600 text-sm py-8 text-center">No studies found</p>
  );

  return (
    <div className="space-y-2">
      {studies.map((study) => (
        <button
          key={study.id}
          onClick={() => onSelect(study)}
          className={`w-full text-left rounded-xl px-4 py-3 border transition-all duration-150
            ${selectedStudy?.id === study.id
              ? "bg-blue-600/15 border-blue-500/50 shadow-sm shadow-blue-500/10"
              : "bg-navy-900 border-navy-700 hover:border-navy-600 hover:bg-navy-800"
            }`}
        >
          <div className="flex items-start justify-between gap-2 mb-1.5">
            <p className="text-slate-200 text-sm font-medium leading-tight truncate">
              {study.description || "No description"}
            </p>
            {study.modality && study.modality !== "Unknown" && (
              <span className={`tag text-xs shrink-0 ${modalityColor(study.modality)}`}>
                {study.modality}
              </span>
            )}
          </div>
          <div className="flex items-center gap-3 text-xs text-slate-500">
            <span className="flex items-center gap-1">
              <Calendar size={11} /> {formatDate(study.date)}
            </span>
            <span className="flex items-center gap-1">
              <Layers size={11} /> {study.series_count} series
            </span>
          </div>
        </button>
      ))}
    </div>
  );
}
