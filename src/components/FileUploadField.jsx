import { useRef } from "react";
import { Upload, X, FileText } from "lucide-react";

export default function FileUploadField({ file, onChange, label = "Upload PDF or Word file", accept = ".pdf,.doc,.docx" }) {
  const ref = useRef();

  return (
    <div>
      <p className="text-slate-400 text-xs mb-2">{label}</p>
      {file ? (
        <div className="flex items-center gap-3 bg-navy-900 border border-navy-600 rounded-xl px-4 py-2.5">
          <FileText size={16} className="text-blue-400 shrink-0" />
          <span className="text-slate-300 text-sm truncate flex-1">{file.name}</span>
          <button onClick={() => onChange(null)} className="text-slate-500 hover:text-red-400 transition-colors">
            <X size={16} />
          </button>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => ref.current.click()}
          className="w-full flex items-center gap-3 bg-navy-900 border border-dashed border-navy-600
                     hover:border-blue-500 rounded-xl px-4 py-3 text-slate-400 hover:text-blue-400
                     transition-all text-sm"
        >
          <Upload size={16} />
          <span>Click to upload</span>
        </button>
      )}
      <input
        ref={ref}
        type="file"
        accept={accept}
        className="hidden"
        onChange={(e) => onChange(e.target.files[0] || null)}
      />
    </div>
  );
}
