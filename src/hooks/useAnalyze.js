import { useState } from "react";
import { analyzeInstance, analyzeStudy, downloadReportPdf, triggerDownload } from "../api/reports";

export function useAnalyze() {
  const [loading, setLoading]   = useState(false);
  const [result, setResult]     = useState(null);
  const [error, setError]       = useState(null);
  const [downloading, setDl]    = useState(false);

  const analyze = async ({
    instanceId, indication, patientName, studyDate,
    previousText, previousFile,
  }) => {
    setLoading(true);
    setError(null);
    setResult(null);

    const fd = new FormData();
    fd.append("instance_id", instanceId);
    fd.append("patient_indication", indication || "Routine study");
    fd.append("patient_name", patientName || "Unknown");
    fd.append("study_date", studyDate || "");
    fd.append("previous_report_text", previousText || "");
    if (previousFile) fd.append("previous_report_file", previousFile);

    try {
      const r = await analyzeInstance(fd);
      setResult(r.data);
      return r.data;
    } catch (e) {
      setError(e.message);
      return null;
    } finally {
      setLoading(false);
    }
  };

  const analyzeAllInstances = async ({
    instanceIds, indication, patientName, studyDate,
    previousText, previousFile,
  }) => {
    setLoading(true);
    setError(null);
    setResult(null);

    const fd = new FormData();
    fd.append("instance_ids", JSON.stringify(instanceIds));
    fd.append("patient_indication", indication || "Routine study");
    fd.append("patient_name", patientName || "Unknown");
    fd.append("study_date", studyDate || "");
    fd.append("previous_report_text", previousText || "");
    if (previousFile) fd.append("previous_report_file", previousFile);

    try {
      let r;
      try {
        r = await analyzeStudy(fd);
      } catch {
        // Fallback to single
        const fd2 = new FormData();
        fd2.append("instance_id", instanceIds[0]);
        fd2.append("patient_indication", indication || "Routine study");
        fd2.append("patient_name", patientName || "Unknown");
        fd2.append("study_date", studyDate || "");
        fd2.append("previous_report_text", previousText || "");
        if (previousFile) fd2.append("previous_report_file", previousFile);
        r = await analyzeInstance(fd2);
      }
      setResult(r.data);
      return r.data;
    } catch (e) {
      setError(e.message);
      return null;
    } finally {
      setLoading(false);
    }
  };

  // instances = array of {id, description} objects
  const downloadPdf = async ({ instanceId, allInstances = [], result, patientName, studyDate, indication }) => {
    setDl(true);

    // Collect all IDs — from result.instance_ids if available, else from allInstances prop
    const allIds = result?.instance_ids?.length > 0
      ? result.instance_ids
      : allInstances.length > 0
        ? allInstances.map(i => i.id)
        : [instanceId];

    // Labels for each image
    const labels = allInstances.length > 0
      ? allInstances.map((inst, idx) => inst.description || `View ${idx + 1}`)
      : allIds.map((_, idx) => `View ${idx + 1}`);

    const fd = new FormData();
    fd.append("instance_id", instanceId);
    fd.append("instance_ids", JSON.stringify(allIds));
    fd.append("image_labels_json", JSON.stringify(labels));
    fd.append("report_text", result.report);
    fd.append("patient_name", patientName || "Unknown");
    fd.append("study_date", studyDate || "");
    fd.append("patient_indication", indication || "Routine");
    fd.append("detected_type_json", JSON.stringify(result.detected_type || {}));
    fd.append("dicom_hints_json", JSON.stringify(result.dicom_hints || {}));

    try {
      const r = await downloadReportPdf(fd);
      triggerDownload(r.data, `report_${patientName || "patient"}_${studyDate || "undated"}.pdf`);
    } catch (e) {
      setError(e.message);
    } finally {
      setDl(false);
    }
  };

  return { analyze, analyzeAllInstances, downloadPdf, loading, downloading, result, error, setResult };
}
