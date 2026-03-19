import { useState } from "react";
import { Copy, Check } from "lucide-react";

function formatReportLine(line, i) {
  // Section headers (ALL CAPS or ends with colon and short)
  if (/^[A-Z][A-Z\s&\/\-]+[A-Z:]$/.test(line.trim()) || (line.trim().endsWith(":") && line.trim().length < 50 && line.trim() === line.trim().toUpperCase())) {
    return (
      <div key={i} className="mt-5 mb-1 first:mt-0">
        <span className="text-blue-400 font-semibold text-xs tracking-widest uppercase">
          {line.trim().replace(/:$/, "")}
        </span>
        <div className="h-px bg-navy-600 mt-1" />
      </div>
    );
  }
  // Numbered items
  if (/^\d+\./.test(line.trim())) {
    return (
      <div key={i} className="flex gap-2 text-sm text-slate-300 leading-relaxed mb-1">
        <span className="text-blue-500 shrink-0 font-medium">{line.trim().match(/^\d+\./)[0]}</span>
        <span>{line.trim().replace(/^\d+\.\s*/, "")}</span>
      </div>
    );
  }
  // Bullet points
  if (/^[-•*]/.test(line.trim())) {
    return (
      <div key={i} className="flex gap-2 text-sm text-slate-300 leading-relaxed mb-1 ml-2">
        <span className="text-slate-500 shrink-0">•</span>
        <span>{line.trim().replace(/^[-•*]\s*/, "")}</span>
      </div>
    );
  }
  // Change indicators (previously X, now Y)
  if (/previously|now|changed|increased|decreased|stable|new|resolved/i.test(line)) {
    return (
      <p key={i} className="text-sm text-amber-300/90 leading-relaxed mb-1 bg-amber-500/5 rounded px-2 py-0.5">
        {line.trim()}
      </p>
    );
  }
  // Empty line
  if (!line.trim()) return <div key={i} className="h-2" />;
  // Regular text
  return (
    <p key={i} className="text-sm text-slate-300 leading-relaxed mb-1">
      {line.trim()}
    </p>
  );
}

export default function ReportViewer({ report }) {
  const [copied, setCopied] = useState(false);

  const copy = () => {
    navigator.clipboard.writeText(report);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const lines = report.split("\n");

  return (
    <div className="relative">
      <button
        onClick={copy}
        className="absolute top-3 right-3 text-slate-500 hover:text-slate-300 transition-colors p-1.5 rounded-lg hover:bg-navy-700"
        title="Copy report"
      >
        {copied ? <Check size={15} className="text-emerald-400" /> : <Copy size={15} />}
      </button>
      <div className="bg-navy-900 border border-navy-600 rounded-2xl p-5 max-h-[480px] overflow-y-auto">
        {lines.map((line, i) => formatReportLine(line, i))}
      </div>
    </div>
  );
}
