import { useState, useEffect, useRef } from "react";
import { ImageIcon, FileText, Layers } from "lucide-react";
import { getStudyInstances, getInstanceThumbUrl, getInstanceImageUrl, prefetchThumbnails } from "../api/orthanc";
import ReportModal from "./ReportModal";

function ImageCard({ instance, selected, onClick }) {
  const [status, setStatus] = useState("loading"); // loading | ok | error
  const imgRef = useRef(null);

  // If the browser already cached it (from prefetch), it loads instantly
  useEffect(() => {
    const img = imgRef.current;
    if (!img) return;
    if (img.complete && img.naturalWidth > 0) {
      setStatus("ok");
    }
  }, []);

  return (
    <div
      onClick={onClick}
      className={`group relative rounded-xl overflow-hidden border-2 cursor-pointer transition-all duration-200
        ${selected ? "border-blue-500 shadow-lg shadow-blue-500/20" : "border-navy-600 hover:border-blue-500/60"}`}
    >
      <div className="aspect-square bg-navy-900 relative">
        {/* Shimmer shown while loading */}
        {status === "loading" && (
          <div className="absolute inset-0 shimmer rounded-xl" />
        )}

        <img
          ref={imgRef}
          src={getInstanceThumbUrl(instance.id)}
          alt={instance.description || "DICOM"}
          className={`w-full h-full object-contain transition-opacity duration-300
            ${status === "ok" ? "opacity-100" : "opacity-0"}`}
          onLoad={() => setStatus("ok")}
          onError={() => setStatus("error")}
          loading="eager"
          decoding="async"
        />

        {status === "error" && (
          <div className="absolute inset-0 flex items-center justify-center">
            <ImageIcon size={32} className="text-navy-600" />
          </div>
        )}

        {selected && (
          <div className="absolute inset-0 border-2 border-blue-500 rounded-xl pointer-events-none" />
        )}

        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent
                        opacity-0 group-hover:opacity-100 transition-opacity flex items-end p-2">
          <span className="text-white text-xs font-medium flex items-center gap-1">
            <FileText size={12} /> View Report
          </span>
        </div>
      </div>

      <div className="bg-navy-900 px-2 py-1.5">
        <p className="text-slate-300 text-xs truncate">
          {instance.description || instance.modality || `#${instance.number || "?"}`}
        </p>
      </div>
    </div>
  );
}

export default function InstanceGrid({ study, patient }) {
  const [instances, setInstances]   = useState([]);
  const [loading, setLoading]       = useState(false);
  const [selected, setSelected]     = useState(null);
  const [showModal, setShowModal]   = useState(false);
  const [analyzeAll, setAnalyzeAll] = useState(false);

  useEffect(() => {
    if (!study?.id) return;
    setLoading(true);
    setInstances([]);
    setSelected(null);

    getStudyInstances(study.id)
      .then((r) => {
        const insts = r.data.instances || [];
        setInstances(insts);
        if (insts.length) setSelected(insts[0]);

        // Kick off background prefetch for all thumbnails immediately
        prefetchThumbnails(insts.map((i) => i.id));
      })
      .finally(() => setLoading(false));
  }, [study?.id]);

  if (!study) return (
    <div className="h-full flex items-center justify-center text-slate-600">
      <p className="text-sm">Select a study to view images</p>
    </div>
  );

  if (loading) return (
    <div className="grid grid-cols-3 gap-3">
      {Array.from({ length: 6 }).map((_, i) => (
        <div key={i} className="aspect-square rounded-xl shimmer" />
      ))}
    </div>
  );

  if (!instances.length) return (
    <div className="flex items-center justify-center h-40 text-slate-600">
      <p className="text-sm">No instances found for this study</p>
    </div>
  );

  return (
    <>
      {instances.length > 1 && (
        <div className="mb-4">
          <button
            onClick={() => { setAnalyzeAll(true); setShowModal(true); }}
            className="btn-primary w-full flex items-center justify-center gap-2"
          >
            <Layers size={16} />
            Analyze All {instances.length} Images Together
          </button>
          <p className="text-slate-600 text-xs text-center mt-2">
            Or click individual images below to analyze one at a time
          </p>
        </div>
      )}

      <div className="grid grid-cols-3 gap-3">
        {instances.map((inst) => (
          <ImageCard
            key={inst.id}
            instance={inst}
            selected={selected?.id === inst.id}
            onClick={() => { setSelected(inst); setAnalyzeAll(false); setShowModal(true); }}
          />
        ))}
      </div>

      {showModal && selected && (
        <ReportModal
          instance={selected}
          allInstances={analyzeAll ? instances : [selected]}
          study={study}
          patient={patient}
          onClose={() => { setShowModal(false); setAnalyzeAll(false); }}
        />
      )}
    </>
  );
}
