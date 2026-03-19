import { useState } from "react";
import {
  CheckCircle, AlertTriangle, XCircle, Minus,
  FileSearch, Download, Printer, ChevronDown, ChevronUp
} from "lucide-react";
import FileUploadField from "./FileUploadField";
import Spinner from "./Spinner";
import { useCompare } from "../hooks/useCompare";

const SEV_STYLE = {
  critical: { border: "border-red-500/50", bg: "bg-red-500/8",  badge: "bg-red-500/20 text-red-400",   icon: <XCircle size={14} className="text-red-400 shrink-0 mt-0.5" /> },
  moderate: { border: "border-yellow-500/50", bg: "bg-yellow-500/8", badge: "bg-yellow-500/20 text-yellow-400", icon: <AlertTriangle size={14} className="text-yellow-400 shrink-0 mt-0.5" /> },
  minor:    { border: "border-blue-500/40", bg: "bg-blue-500/5",  badge: "bg-blue-500/20 text-blue-400",   icon: <Minus size={14} className="text-blue-400 shrink-0 mt-0.5" /> },
};

const AGR_STYLE = {
  high:     "text-emerald-400 bg-emerald-500/15 border-emerald-500/40",
  moderate: "text-yellow-400 bg-yellow-500/15 border-yellow-500/40",
  low:      "text-red-400 bg-red-500/15 border-red-500/40",
};

function Section({ title, icon, count, color, defaultOpen = false, children }) {
  const [open, setOpen] = useState(defaultOpen);
  if (!count) return null;
  return (
    <div className="border border-navy-600 rounded-xl overflow-hidden">
      <button onClick={() => setOpen(!open)}
        className="w-full flex items-center justify-between px-4 py-3 hover:bg-navy-700/50 transition-colors text-left">
        <div className="flex items-center gap-2">
          {icon}
          <span className={`font-semibold text-sm ${color}`}>{title}</span>
          <span className="bg-navy-700 text-slate-400 text-xs px-2 py-0.5 rounded-full">{count}</span>
        </div>
        {open ? <ChevronUp size={16} className="text-slate-500" /> : <ChevronDown size={16} className="text-slate-500" />}
      </button>
      {open && <div className="border-t border-navy-700 p-4 space-y-3">{children}</div>}
    </div>
  );
}

export default function CompareSection({ instance, study, patientName, medgemmaReport, detectedType, dicomHints, indication }) {
  const [radText, setRadText]   = useState("");
  const [radFile, setRadFile]   = useState(null);
  const { compare, downloadPdf, loading, downloading, result, error } = useCompare();

  const handleCompare = () => {
    if (!radText.trim() && !radFile) return;
    compare({
      instanceId: instance.id,
      medgemmaReport,
      detectedType,
      patientName,
      studyDate:   study?.date || "",
      indication,
      radiologistText: radText,
      radiologistFile: radFile,
    });
  };

  const handleDownload = () => {
    downloadPdf({
      instanceId:  instance.id,
      reportText:  medgemmaReport,
      comparison:  result.comparison,
      patientName,
      studyDate:   study?.date || "",
      indication,
      detectedType,
      dicomHints,
    });
  };

  const comp = result?.comparison;

  return (
    <div className="mt-6 pt-6 border-t border-orange-500/20 animate-fade-in">
      <div className="flex items-center gap-2 mb-5">
        <FileSearch size={18} className="text-orange-400" />
        <h3 className="font-bold text-orange-400 text-lg">Compare with Radiologist Report</h3>
      </div>

      {/* Input */}
      {!comp && (
        <div className="space-y-4">
          <div>
            <label className="text-slate-400 text-sm mb-2 block">Paste radiologist report text</label>
            <textarea
              className="input resize-none h-32 text-sm font-mono"
              placeholder="Paste the radiologist's report here..."
              value={radText}
              onChange={(e) => setRadText(e.target.value)}
            />
          </div>

          <div className="flex items-center gap-3">
            <div className="flex-1 h-px bg-navy-700" />
            <span className="text-slate-600 text-xs">OR</span>
            <div className="flex-1 h-px bg-navy-700" />
          </div>

          <FileUploadField
            file={radFile}
            onChange={setRadFile}
            label="Upload radiologist report (PDF or Word)"
          />

          {error && (
            <p className="text-red-400 text-sm bg-red-500/10 border border-red-500/30 rounded-xl px-4 py-2">
              {error}
            </p>
          )}

          <button
            onClick={handleCompare}
            disabled={loading || (!radText.trim() && !radFile)}
            className="btn-orange w-full"
          >
            {loading ? <><Spinner size={16} /><span>Comparing reports...</span></> : <>
              <FileSearch size={16} /> Compare Reports
            </>}
          </button>
        </div>
      )}

      {/* Results */}
      {comp && (
        <div className="space-y-4 animate-slide-up">
          {/* Header bar */}
          <div className="card p-4 flex flex-col sm:flex-row sm:items-center gap-3 justify-between">
            <div>
              <p className="text-slate-400 text-xs mb-1 uppercase tracking-wider">Overall Agreement</p>
              <span className={`tag text-sm border font-semibold ${AGR_STYLE[comp.overall_agreement] || AGR_STYLE.low}`}>
                {comp.overall_agreement?.toUpperCase() || "UNKNOWN"}
              </span>
            </div>
            <p className="text-slate-300 text-sm flex-1 sm:mx-4">{comp.summary}</p>
            <div className="flex gap-2 shrink-0">
              <button onClick={handleDownload} disabled={downloading} className="btn-success text-sm px-3 py-2">
                {downloading ? <Spinner size={14} color="#fff" /> : <Download size={14} />}
                {downloading ? "Generating..." : "Download PDF"}
              </button>
              <button onClick={() => window.print()} className="btn-secondary text-sm px-3 py-2">
                <Printer size={14} /> Print
              </button>
            </div>
          </div>

          {/* Agreements */}
          <Section
            title="Agreements"
            icon={<CheckCircle size={15} className="text-emerald-400" />}
            count={comp.agreements?.length}
            color="text-emerald-400"
            defaultOpen
          >
            {comp.agreements?.map((a, i) => (
              <div key={i} className="flex gap-3 text-sm">
                <CheckCircle size={14} className="text-emerald-400 shrink-0 mt-0.5" />
                <div>
                  <span className="text-emerald-300 font-medium">{a.finding}</span>
                  <span className="text-slate-400 ml-2">— {a.both_reports}</span>
                </div>
              </div>
            ))}
          </Section>

          {/* Discrepancies */}
          <Section
            title="Discrepancies"
            icon={<AlertTriangle size={15} className="text-red-400" />}
            count={comp.discrepancies?.length}
            color="text-red-400"
            defaultOpen
          >
            {comp.discrepancies?.map((d, i) => {
              const s = SEV_STYLE[d.severity] || SEV_STYLE.minor;
              return (
                <div key={i} className={`border ${s.border} ${s.bg} rounded-xl p-4`}>
                  <div className="flex items-start justify-between gap-2 mb-3">
                    <div className="flex gap-2 items-start">
                      {s.icon}
                      <span className="font-semibold text-sm text-slate-200">{d.finding}</span>
                    </div>
                    <span className={`tag text-xs shrink-0 ${s.badge}`}>{d.severity}</span>
                  </div>
                  <div className="space-y-2 text-xs">
                    <div className="flex gap-2">
                      <span className="text-blue-400 font-medium w-20 shrink-0">AI Report:</span>
                      <span className="text-slate-300">{d.report_a_says}</span>
                    </div>
                    <div className="flex gap-2">
                      <span className="text-orange-400 font-medium w-20 shrink-0">Radiologist:</span>
                      <span className="text-slate-300">{d.report_b_says}</span>
                    </div>
                    {d.image_evidence && (
                      <div className="flex gap-2">
                        <span className="text-slate-500 font-medium w-20 shrink-0">On image:</span>
                        <span className="text-slate-400 italic">{d.image_evidence}</span>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </Section>

          {/* Only in AI */}
          <Section
            title="Only in AI Report"
            icon={<Minus size={15} className="text-blue-400" />}
            count={comp.only_in_report_a?.length}
            color="text-blue-400"
          >
            {comp.only_in_report_a?.map((f, i) => (
              <div key={i} className="flex justify-between text-sm">
                <span className="text-slate-300">{f.finding}</span>
                <span className={`tag text-xs ${f.clinical_significance === "high" ? "bg-red-500/20 text-red-400" : f.clinical_significance === "medium" ? "bg-yellow-500/20 text-yellow-400" : "bg-slate-700 text-slate-400"}`}>
                  {f.clinical_significance}
                </span>
              </div>
            ))}
          </Section>

          {/* Only in radiologist */}
          <Section
            title="Only in Radiologist Report"
            icon={<Minus size={15} className="text-purple-400" />}
            count={comp.only_in_report_b?.length}
            color="text-purple-400"
          >
            {comp.only_in_report_b?.map((f, i) => (
              <div key={i} className="flex justify-between text-sm">
                <span className="text-slate-300">{f.finding}</span>
                <span className={`tag text-xs ${f.clinical_significance === "high" ? "bg-red-500/20 text-red-400" : f.clinical_significance === "medium" ? "bg-yellow-500/20 text-yellow-400" : "bg-slate-700 text-slate-400"}`}>
                  {f.clinical_significance}
                </span>
              </div>
            ))}
          </Section>

          {/* Impression comparison */}
          {comp.impression_comparison && (
            <div className="card p-4 space-y-3">
              <h4 className="text-slate-300 font-semibold text-sm">Impression Comparison</h4>
              <div className="grid grid-cols-2 gap-3">
                <div className="bg-navy-900 rounded-xl p-3">
                  <p className="text-blue-400 text-xs font-medium mb-1.5">AI Impression</p>
                  <p className="text-slate-300 text-xs leading-relaxed">{comp.impression_comparison.report_a_impression}</p>
                </div>
                <div className="bg-navy-900 rounded-xl p-3">
                  <p className="text-orange-400 text-xs font-medium mb-1.5">Radiologist Impression</p>
                  <p className="text-slate-300 text-xs leading-relaxed">{comp.impression_comparison.report_b_impression}</p>
                </div>
              </div>
              {comp.impression_comparison.notes && (
                <p className="text-slate-400 text-xs">
                  <span className="font-medium text-slate-300">Note: </span>
                  {comp.impression_comparison.notes}
                </p>
              )}
            </div>
          )}

          {/* Recommendation */}
          {comp.recommendation && (
            <div className="bg-orange-500/8 border border-orange-500/30 rounded-xl p-4">
              <p className="text-orange-400 font-semibold text-sm mb-1">Recommendation</p>
              <p className="text-orange-200/80 text-sm">{comp.recommendation}</p>
            </div>
          )}

          {/* Re-compare button */}
          <button onClick={() => { /* reset result to allow re-compare */ }} className="btn-secondary text-sm w-full">
            Compare with a different report
          </button>
        </div>
      )}
    </div>
  );
}
