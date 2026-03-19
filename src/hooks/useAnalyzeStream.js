import { useState, useRef } from "react";
import { downloadReportPdf, triggerDownload } from "../api/reports";

const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:8000";

export function useAnalyzeStream() {
  const [status, setStatus]     = useState(null);
  const [report, setReport]     = useState("");
  const [detected, setDetected] = useState(null);
  const [hints, setHints]       = useState(null);
  const [loading, setLoading]   = useState(false);
  const [done, setDone]         = useState(false);
  const [error, setError]       = useState(null);
  const [downloading, setDl]    = useState(false);
  const abortRef                = useRef(null);

  // Use a ref for instanceIds so it's always current inside async closures
  const instanceIdsRef = useRef([]);

  const reset = () => {
    setStatus(null); setReport(""); setDetected(null);
    setHints(null);  setLoading(false);
    setDone(false);  setError(null);
    instanceIdsRef.current = [];
  };

  const analyze = async ({ instanceIds: ids, indication, patientName, studyDate,
                            previousText, previousFile }) => {
    reset();
    setLoading(true);
    instanceIdsRef.current = ids; // store immediately via ref, no async delay

    const fd = new FormData();
    fd.append("instance_ids", JSON.stringify(ids));
    fd.append("patient_indication", indication || "Routine study");
    fd.append("patient_name", patientName || "Unknown");
    fd.append("study_date", studyDate || "");
    fd.append("previous_report_text", previousText || "");
    if (previousFile) fd.append("previous_report_file", previousFile);

    const ctrl = new AbortController();
    abortRef.current = ctrl;

    try {
      const resp = await fetch(`${API_BASE}/analyze/stream`, {
        method: "POST",
        body: fd,
        signal: ctrl.signal,
      });

      if (!resp.ok) throw new Error(`Server error ${resp.status}`);

      const reader  = resp.body.getReader();
      const decoder = new TextDecoder();
      let buf = "";

      while (true) {
        const { done: streamDone, value } = await reader.read();
        if (streamDone) break;

        buf += decoder.decode(value, { stream: true });
        const lines = buf.split("\n");
        buf = lines.pop();

        for (const line of lines) {
          if (!line.startsWith("data: ")) continue;
          try {
            const msg = JSON.parse(line.slice(6));
            if (msg.type === "status")   setStatus(msg.text);
            if (msg.type === "detected") { setDetected(msg.detected_type); setHints(msg.dicom_hints); }
            if (msg.type === "token")    setReport(prev => prev + msg.text);
            if (msg.type === "done") {
              // Update ref with confirmed IDs from server (in case some failed)
              if (msg.instance_ids?.length) instanceIdsRef.current = msg.instance_ids;
              setDone(true);
              setLoading(false);
            }
            if (msg.type === "error")    { setError(msg.text); setLoading(false); }
          } catch { /* ignore */ }
        }
      }
    } catch (e) {
      if (e.name !== "AbortError") setError(e.message);
      setLoading(false);
    }
  };

  const cancel = () => {
    abortRef.current?.abort();
    setLoading(false);
  };

  /**
   * Download PDF with ALL images.
   * allInstances = array of {id, description} objects from the modal.
   */
  const downloadPdf = async ({ instanceId, allInstances = [], patientName, studyDate, indication }) => {
    if (!report || !detected) return;
    setDl(true);

    // Priority: ref (always current) > allInstances prop > single instanceId
    const allIds =
      instanceIdsRef.current.length > 0 ? instanceIdsRef.current :
      allInstances.length > 0           ? allInstances.map(i => i.id) :
                                          [instanceId];

    const labels = allInstances.length > 0
      ? allInstances.map((inst, idx) => inst.description || `View ${idx + 1}`)
      : allIds.map((_, idx) => `View ${idx + 1}`);

    console.log(`[PDF] Sending ${allIds.length} instance IDs:`, allIds);
    console.log(`[PDF] Labels:`, labels);

    const fd = new FormData();
    fd.append("instance_id",       instanceId);
    fd.append("instance_ids",      JSON.stringify(allIds));
    fd.append("image_labels_json", JSON.stringify(labels));
    fd.append("report_text",       report);
    fd.append("patient_name",      patientName || "Unknown");
    fd.append("study_date",        studyDate || "");
    fd.append("patient_indication", indication || "Routine");
    fd.append("detected_type_json", JSON.stringify(detected || {}));
    fd.append("dicom_hints_json",   JSON.stringify(hints || {}));

    try {
      const r = await downloadReportPdf(fd);
      triggerDownload(r.data, `report_${(patientName || "patient").replace(/\s+/g,"_")}_${studyDate || "undated"}.pdf`);
    } catch (e) {
      setError(e.message);
    } finally {
      setDl(false);
    }
  };

  return {
    analyze, cancel, downloadPdf,
    status, report, detected, hints,
    loading, done, error, downloading, reset,
    // Expose ref value as plain value for consumers that need it
    get instanceIds() { return instanceIdsRef.current; },
  };
}
