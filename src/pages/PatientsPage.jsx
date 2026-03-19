import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Search, Loader2, AlertCircle, RefreshCw, Activity } from "lucide-react";
import { usePatients } from "../hooks/usePatients";
import PatientCard from "../components/PatientCard";
import EC2Control from "../components/EC2Control";

export default function PatientsPage() {
  const { patients, loading, error } = usePatients();
  const [search, setSearch] = useState("");
  const navigate = useNavigate();

  const filtered = patients.filter((p) => {
    const q = search.toLowerCase();
    return (
      p.name?.toLowerCase().includes(q) ||
      p.patient_id?.toLowerCase().includes(q) ||
      p.id?.toLowerCase().includes(q)
    );
  });

  return (
    <div className="min-h-screen bg-navy-950">
      {/* Top nav */}
      <header className="border-b border-navy-800 bg-navy-950/80 backdrop-blur-sm sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center gap-4">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-blue-600 flex items-center justify-center">
              <Activity size={16} className="text-white" />
            </div>
            <span className="font-bold text-white text-lg">MedGemma</span>
            <span className="text-navy-600 font-light text-lg">Radiology</span>
          </div>
          <div className="flex-1" />

          {/* EC2 Start/Stop Control */}
          <EC2Control />

          <span className="text-slate-600 text-sm hidden sm:block">Powered by Google MedGemma</span>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 py-10">
        {/* Page heading */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-white mb-2">Patients</h1>
          <p className="text-slate-500">Select a patient to view studies and generate AI radiology reports</p>
        </div>

        {/* Search bar */}
        <div className="relative mb-8 max-w-md">
          <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 pointer-events-none" />
          <input
            className="input pl-11"
            placeholder="Search by name or patient ID..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        {/* Stats bar */}
        {!loading && !error && (
          <div className="flex items-center gap-4 mb-6 text-sm text-slate-500">
            <span>{filtered.length} patient{filtered.length !== 1 ? "s" : ""}</span>
            {search && <span>matching "{search}"</span>}
          </div>
        )}

        {/* States */}
        {loading && (
          <div className="flex flex-col items-center justify-center py-24 gap-4 text-slate-500">
            <Loader2 size={36} className="animate-spin text-blue-500" />
            <p>Connecting to Orthanc server...</p>
          </div>
        )}

        {error && (
          <div className="max-w-md mx-auto mt-12">
            <div className="card p-6 text-center">
              <AlertCircle size={32} className="text-red-400 mx-auto mb-3" />
              <h3 className="text-slate-200 font-semibold mb-2">Connection Error</h3>
              <p className="text-slate-500 text-sm mb-5">{error}</p>
              <button onClick={() => window.location.reload()} className="btn-secondary mx-auto">
                <RefreshCw size={14} /> Try again
              </button>
            </div>
          </div>
        )}

        {!loading && !error && filtered.length === 0 && (
          <div className="text-center py-20 text-slate-600">
            <p className="text-lg mb-2">No patients found</p>
            {search && <p className="text-sm">Try a different search term</p>}
          </div>
        )}

        {!loading && !error && filtered.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {filtered.map((p, i) => (
              <PatientCard
                key={p.id}
                patient={p}
                index={i}
                onClick={() => navigate(`/patients/${p.id}`)}
              />
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
