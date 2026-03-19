import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { ArrowLeft, User, Activity, Loader2, AlertCircle } from "lucide-react";
import { getPatient, getPatientStudies } from "../api/orthanc";
import StudyList from "../components/StudyList";
import InstanceGrid from "../components/InstanceGrid";

function sexLabel(s) {
  const u = (s || "").toUpperCase();
  if (u === "M") return "Male";
  if (u === "F") return "Female";
  return s || "Unknown";
}

function formatDob(raw) {
  if (!raw) return "N/A";
  try {
    const s = String(raw).replace(/\D/g, "");
    if (s.length >= 8)
      return new Date(`${s.slice(0,4)}-${s.slice(4,6)}-${s.slice(6,8)}`)
        .toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });
  } catch { /**/ }
  return raw;
}

export default function PatientDetailPage() {
  const { patientId } = useParams();
  const navigate      = useNavigate();

  const [patient, setPatient]           = useState(null);
  const [studies, setStudies]           = useState([]);
  const [selectedStudy, setSelectedStudy] = useState(null);
  const [loadingPatient, setLoadingP]   = useState(true);
  const [loadingStudies, setLoadingS]   = useState(true);
  const [error, setError]               = useState(null);

  useEffect(() => {
    setLoadingP(true);
    getPatient(patientId)
      .then((r) => setPatient(r.data))
      .catch((e) => setError(e.message))
      .finally(() => setLoadingP(false));

    setLoadingS(true);
    getPatientStudies(patientId)
      .then((r) => {
        const s = r.data.studies || [];
        setStudies(s);
        if (s.length) setSelectedStudy(s[0]);
      })
      .catch((e) => setError(e.message))
      .finally(() => setLoadingS(false));
  }, [patientId]);

  if (error) return (
    <div className="min-h-screen bg-navy-950 flex items-center justify-center">
      <div className="card p-8 text-center max-w-sm">
        <AlertCircle size={32} className="text-red-400 mx-auto mb-3" />
        <p className="text-slate-300 mb-4">{error}</p>
        <button onClick={() => navigate("/")} className="btn-secondary mx-auto">Back to Patients</button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-navy-950 flex flex-col">
      {/* Header */}
      <header className="border-b border-navy-800 bg-navy-950/80 backdrop-blur-sm sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center gap-4">
          <button onClick={() => navigate("/")} className="text-slate-400 hover:text-white transition-colors flex items-center gap-2 text-sm">
            <ArrowLeft size={16} /> Patients
          </button>
          <div className="h-4 w-px bg-navy-700" />
          <div className="flex items-center gap-2">
            <Activity size={16} className="text-blue-400" />
            <span className="font-semibold text-white">MedGemma Radiology</span>
          </div>
        </div>
      </header>

      <div className="flex-1 max-w-7xl mx-auto w-full px-6 py-8 flex flex-col gap-6">
        {/* Patient info card */}
        {loadingPatient ? (
          <div className="card p-5 flex items-center gap-3 text-slate-500">
            <Loader2 size={18} className="animate-spin" /> Loading patient...
          </div>
        ) : patient && (
          <div className="card p-5">
            <div className="flex items-center gap-5">
              <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-blue-600 to-blue-800 flex items-center justify-center text-white font-bold text-xl shadow-lg">
                {patient.name?.[0]?.toUpperCase() || "?"}
              </div>
              <div className="flex-1">
                <h1 className="text-xl font-bold text-white">{patient.name || "Unknown"}</h1>
                <p className="text-slate-500 text-sm mt-0.5">Patient ID: {patient.patient_id || patientId.slice(0, 8)}</p>
              </div>
              <div className="hidden sm:flex items-center gap-6 text-sm">
                {[
                  ["Date of Birth", formatDob(patient.birth_date)],
                  ["Sex", sexLabel(patient.sex)],
                  ["Studies", studies.length],
                ].map(([label, val]) => (
                  <div key={label} className="text-center">
                    <p className="text-slate-600 text-xs uppercase tracking-wider mb-0.5">{label}</p>
                    <p className="text-slate-200 font-medium">{val}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Main layout: studies sidebar + images grid */}
        <div className="flex-1 grid grid-cols-4 gap-6 min-h-0">
          {/* Studies sidebar */}
          <div className="col-span-1">
            <div className="card p-4 h-full overflow-y-auto">
              <div className="flex items-center gap-2 mb-4">
                <User size={14} className="text-slate-500" />
                <h2 className="text-slate-400 text-xs uppercase tracking-wider font-medium">Studies</h2>
              </div>
              <StudyList
                studies={studies}
                selectedStudy={selectedStudy}
                onSelect={setSelectedStudy}
                loading={loadingStudies}
              />
            </div>
          </div>

          {/* Images panel */}
          <div className="col-span-3">
            <div className="card p-5 h-full overflow-y-auto">
              {selectedStudy && (
                <div className="flex items-center justify-between mb-5">
                  <div>
                    <h2 className="font-semibold text-slate-200">
                      {selectedStudy.description || "Study Images"}
                    </h2>
                    <p className="text-slate-500 text-xs mt-0.5">
                      Click any image to generate a report
                    </p>
                  </div>
                  <span className="tag bg-navy-700 text-slate-400 text-xs">
                    {selectedStudy.date
                      ? new Date(
                          selectedStudy.date.replace(/(\d{4})(\d{2})(\d{2})/, "$1-$2-$3")
                        ).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" })
                      : ""}
                  </span>
                </div>
              )}
              <InstanceGrid study={selectedStudy} patient={patient} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
