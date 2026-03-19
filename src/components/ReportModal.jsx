import { useState } from "react";
import { X, Download, FileSearch, Loader2, Stethoscope, AlertCircle, Images } from "lucide-react";
import { getInstanceImageUrl, getInstanceThumbUrl } from "../api/orthanc";
import FileUploadField from "./FileUploadField";
import DetectedTypeBadge from "./DetectedTypeBadge";
import ReportViewer from "./ReportViewer";
import CompareSection from "./CompareSection";
import Spinner from "./Spinner";
import { useAnalyzeStream } from "../hooks/useAnalyzeStream";

export default function ReportModal({ instance, allInstances = [], study, patient, onClose }) {
  const [indication, setIndication]   = useState("");
  const [prevText, setPrevText]       = useState("");
  const [prevFile, setPrevFile]       = useState(null);
  const [showCompare, setShowCompare] = useState(false);

  const {
    analyze, cancel, downloadPdf,
    status, report, detected, hints,
    loading, done, error, downloading, result, reset,
  } = useAnalyzeStream();

  const instances    = allInstances.length > 0 ? allInstances : [instance];
  const hasMultiple  = instances.length > 1;

  const handleGenerate = () => {
    setShowCompare(false);
    analyze({
      instanceIds:  instances.map(i => i.id),
      indication,
      patientName:  patient?.name || "Unknown",
      studyDate:    study?.date   || "",
      previousText: prevText,
      previousFile: prevFile,
    });
  };

  const handleDownload = () => {
    downloadPdf({
      instanceId:   instance.id,
      allInstances: instances,
      patientName:  patient?.name || "Unknown",
      studyDate:    study?.date   || "",
      indication,
    });
  };

  // Status step labels
  const steps = ["Fetching images...", "Detecting image type...", "Generating report..."];
  const currentStep = steps.indexOf(status);

  return (
    <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm overflow-y-auto animate-fade-in">
      <div className="min-h-screen flex items-start justify-center p-4 py-8">
        <div className="w-full max-w-5xl bg-navy-800 border border-navy-600 rounded-3xl shadow-2xl animate-slide-up">

          {/* Header */}
          <div className="flex items-center justify-between px-7 py-5 border-b border-navy-700">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-blue-600/20 border border-blue-500/30 flex items-center justify-center">
                <Stethoscope size={18} className="text-blue-400" />
              </div>
              <div>
                <h2 className="font-bold text-white">Generate Radiology Report</h2>
                <p className="text-slate-500 text-xs">
                  {patient?.name || "Unknown patient"} · {study?.description || study?.date || "No description"}
                  {hasMultiple && <span className="ml-2 text-blue-400">· {instances.length} images</span>}
                </p>
              </div>
            </div>
            <button onClick={onClose} className="text-slate-500 hover:text-white transition-colors p-2 rounded-xl hover:bg-navy-700">
              <X size={20} />
            </button>
          </div>

          <div className="p-7">
            <div className="grid grid-cols-5 gap-7">

              {/* Left: images + form */}
              <div className="col-span-2 space-y-5">

                {/* Images preview */}
                {hasMultiple ? (
                  <div className="space-y-2">
                    <div className="flex items-center gap-2 text-slate-400 text-xs uppercase tracking-wider">
                      <Images size={12} />
                      <span>All {instances.length} views will be analyzed</span>
                    </div>
                    <div className="grid grid-cols-3 gap-1.5">
                      {instances.map((inst, idx) => (
                        <div key={inst.id} className="relative rounded-lg overflow-hidden bg-navy-900 border border-navy-700 aspect-square">
                          <img
                            src={getInstanceThumbUrl(inst.id)}
                            alt={inst.description || `View ${idx + 1}`}
                            className="w-full h-full object-contain"
                            loading="eager"
                            onError={(e) => { e.target.style.display = "none"; }}
                          />
                          <div className="absolute bottom-0 left-0 right-0 bg-black/70 px-1 py-0.5">
                            <p className="text-white text-[9px] truncate">{inst.description || `#${idx + 1}`}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                ) : (
                  <div className="relative group rounded-2xl overflow-hidden bg-black border border-navy-700">
                    <img
                      src={getInstanceImageUrl(instance.id)}
                      alt="DICOM"
                      className="w-full object-contain max-h-64"
                      onError={(e) => { e.target.style.display = "none"; }}
                    />
                    <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/80 to-transparent px-3 py-2">
                      <p className="text-white text-xs font-medium truncate">{instance.description || instance.modality || "Image"}</p>
                    </div>
                  </div>
                )}

                {/* Clinical indication */}
                <div>
                  <label className="text-slate-400 text-xs uppercase tracking-wider mb-2 block">Clinical Indication</label>
                  <input
                    className="input"
                    placeholder="e.g. Chest pain, shortness of breath..."
                    value={indication}
                    onChange={(e) => setIndication(e.target.value)}
                    disabled={loading}
                  />
                </div>

                {/* Previous report */}
                <div>
                  <label className="text-slate-400 text-xs uppercase tracking-wider mb-2 block">
                    Previous Report <span className="text-slate-600 normal-case">(optional)</span>
                  </label>
                  <textarea
                    className="input resize-none h-28 text-sm font-mono mb-3"
                    placeholder="Paste previous report text for comparison..."
                    value={prevText}
                    onChange={(e) => setPrevText(e.target.value)}
                    disabled={loading}
                  />
                  <FileUploadField file={prevFile} onChange={setPrevFile}
                    label="Or upload previous report (PDF / Word)" />
                </div>

                {/* Generate / Cancel button */}
                {loading ? (
                  <button onClick={cancel} className="btn-secondary w-full border-red-500/40 text-red-400 hover:bg-red-500/10">
                    <X size={16} /> Cancel
                  </button>
                ) : (
                  <button onClick={handleGenerate} className="btn-primary w-full">
                    <Stethoscope size={16} />
                    <span>Analyze {hasMultiple ? `All ${instances.length} Images` : "Image"}</span>
                  </button>
                )}

                {error && (
                  <div className="flex gap-2 bg-red-500/10 border border-red-500/30 rounded-xl px-4 py-3 text-red-400 text-sm">
                    <AlertCircle size={16} className="shrink-0 mt-0.5" />
                    <span>{error}</span>
                  </div>
                )}
              </div>

              {/* Right: report output */}
              <div className="col-span-3 flex flex-col">

                {/* Loading state with step indicators */}
                {loading && (
                  <div className="flex flex-col items-center justify-center gap-5 flex-1 py-8">
                    <div className="w-16 h-16 rounded-2xl bg-blue-600/10 border border-blue-500/20 flex items-center justify-center">
                      <Loader2 size={28} className="text-blue-400 animate-spin" />
                    </div>

                    {/* Step progress */}
                    <div className="w-full max-w-xs space-y-2">
                      {steps.map((step, i) => {
                        const isDone    = currentStep > i;
                        const isCurrent = currentStep === i;
                        return (
                          <div key={step} className="flex items-center gap-3">
                            <div className={`w-5 h-5 rounded-full flex items-center justify-center text-xs font-bold shrink-0
                              ${isDone    ? "bg-emerald-500 text-white"
                              : isCurrent ? "bg-blue-500 text-white animate-pulse"
                              :             "bg-navy-700 text-slate-600"}`}>
                              {isDone ? "✓" : i + 1}
                            </div>
                            <span className={`text-sm ${isCurrent ? "text-white font-medium" : isDone ? "text-slate-400" : "text-slate-600"}`}>
                              {step}
                            </span>
                          </div>
                        );
                      })}
                    </div>

                    {/* Live streaming preview — show report as it arrives */}
                    {report && (
                      <div className="w-full bg-navy-900 border border-navy-700 rounded-xl p-4 max-h-48 overflow-y-auto">
                        <p className="text-slate-400 text-xs uppercase tracking-wider mb-2">Generating...</p>
                        <p className="text-slate-300 text-xs font-mono whitespace-pre-wrap leading-relaxed">{report}<span className="animate-pulse">▌</span></p>
                      </div>
                    )}
                  </div>
                )}

                {/* Empty state */}
                {!loading && !done && (
                  <div className="h-full flex flex-col items-center justify-center gap-3 text-slate-600">
                    <div className="w-16 h-16 rounded-2xl bg-navy-900 border border-navy-700 flex items-center justify-center">
                      <FileSearch size={28} className="text-slate-700" />
                    </div>
                    <p className="text-slate-500 text-sm text-center">
                      {hasMultiple ? `Report covering all ${instances.length} views will appear here` : "Report will appear here after generation"}
                    </p>
                  </div>
                )}

                {/* Result */}
                {done && !loading && (
                  <div className="space-y-5 animate-slide-up">

                    {/* Images used */}
                    {hasMultiple && (
                      <div className="bg-navy-900/60 border border-navy-700 rounded-xl p-3">
                        <p className="text-slate-500 text-xs uppercase tracking-wider mb-2">Images analyzed</p>
                        <div className="flex gap-2 flex-wrap">
                          {instances.map((inst, idx) => (
                            <div key={inst.id} className="relative w-16 h-16 rounded-lg overflow-hidden bg-navy-900 border border-navy-600">
                              <img src={getInstanceThumbUrl(inst.id)} alt={`View ${idx+1}`}
                                className="w-full h-full object-contain"
                                onError={(e) => { e.target.style.display = "none"; }} />
                              <div className="absolute bottom-0 left-0 right-0 bg-black/70 px-1 py-0.5">
                                <p className="text-white text-[8px] truncate">{inst.description || `#${idx+1}`}</p>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Type + download */}
                    <div className="flex items-start justify-between gap-3 flex-wrap">
                      <DetectedTypeBadge detectedType={detected} />
                      <button onClick={handleDownload} disabled={downloading} className="btn-success text-sm px-4 py-2 shrink-0">
                        {downloading ? <Spinner size={14} color="#fff" /> : <Download size={14} />}
                        {downloading ? "Generating PDF..." : "Download PDF"}
                      </button>
                    </div>

                    {/* Patient metadata */}
                    <div className="grid grid-cols-3 gap-3">
                      {[
                        ["Age", hints?.patient_age],
                        ["Sex", hints?.patient_sex],
                        ["Modality", detected?.modality],
                      ].map(([label, val]) => val && val !== "Unknown" ? (
                        <div key={label} className="bg-navy-900 rounded-xl px-3 py-2">
                          <p className="text-slate-600 text-xs uppercase tracking-wider">{label}</p>
                          <p className="text-slate-200 text-sm font-medium">{val}</p>
                        </div>
                      ) : null)}
                    </div>

                    {/* Report */}
                    <ReportViewer report={report} />

                    {/* Compare */}
                    {!showCompare && (
                      <button onClick={() => setShowCompare(true)} className="btn-orange w-full">
                        <FileSearch size={16} />
                        Compare with Radiologist Report
                      </button>
                    )}
                    {showCompare && (
                      <CompareSection
                        instance={instance} study={study}
                        patientName={patient?.name || "Unknown"}
                        medgemmaReport={report}
                        detectedType={detected}
                        dicomHints={hints}
                        indication={indication}
                      />
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
