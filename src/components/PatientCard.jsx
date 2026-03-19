import { User, Calendar, Layers, ChevronRight } from "lucide-react";

function sexColor(sex) {
  const s = (sex || "").toUpperCase();
  if (s === "M" || s === "MALE")   return "bg-blue-500/20 text-blue-300";
  if (s === "F" || s === "FEMALE") return "bg-pink-500/20 text-pink-300";
  return "bg-slate-700 text-slate-400";
}

function sexLabel(sex) {
  const s = (sex || "").toUpperCase();
  if (s === "M") return "Male";
  if (s === "F") return "Female";
  return sex || "Unknown";
}

function formatDob(raw) {
  if (!raw || raw === "Unknown" || raw === "") return null;
  try {
    const s = String(raw).replace(/\D/g, "");
    if (s.length >= 8) {
      const d = new Date(`${s.slice(0,4)}-${s.slice(4,6)}-${s.slice(6,8)}`);
      return d.toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });
    }
  } catch { /* ignore */ }
  return raw;
}

function initials(name) {
  if (!name || name === "Unknown") return "?";
  return name.split(/\s+/).slice(0, 2).map((w) => w[0]?.toUpperCase()).join("");
}

const AVATAR_COLORS = [
  "from-blue-600 to-blue-800",
  "from-purple-600 to-purple-800",
  "from-teal-600 to-teal-800",
  "from-orange-600 to-orange-800",
  "from-pink-600 to-pink-800",
];

export default function PatientCard({ patient, onClick, index = 0 }) {
  const color = AVATAR_COLORS[index % AVATAR_COLORS.length];
  const dob   = formatDob(patient.birth_date);

  return (
    <button
      onClick={onClick}
      className="group w-full text-left card p-5 hover:border-blue-500/50 hover:shadow-lg
                 hover:shadow-blue-500/5 transition-all duration-200 animate-fade-in"
    >
      <div className="flex items-start gap-4">
        {/* Avatar */}
        <div className={`w-12 h-12 rounded-2xl bg-gradient-to-br ${color} flex items-center justify-center
                         text-white font-bold text-lg shrink-0 shadow-lg`}>
          {initials(patient.name)}
        </div>

        {/* Info */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between mb-1">
            <h3 className="font-semibold text-slate-100 truncate pr-2">{patient.name || "Unknown Patient"}</h3>
            <ChevronRight size={16} className="text-slate-600 group-hover:text-blue-400 transition-colors shrink-0" />
          </div>

          <p className="text-slate-500 text-xs mb-3">ID: {patient.patient_id || patient.id?.slice(0, 8) || "N/A"}</p>

          <div className="flex flex-wrap gap-2">
            {patient.sex && patient.sex !== "Unknown" && (
              <span className={`tag text-xs ${sexColor(patient.sex)}`}>
                <User size={10} /> {sexLabel(patient.sex)}
              </span>
            )}
            {dob && (
              <span className="tag text-xs bg-slate-700/50 text-slate-400">
                <Calendar size={10} /> {dob}
              </span>
            )}
            <span className="tag text-xs bg-navy-700 text-slate-400">
              <Layers size={10} /> {patient.studies_count} {patient.studies_count === 1 ? "study" : "studies"}
            </span>
          </div>
        </div>
      </div>
    </button>
  );
}
