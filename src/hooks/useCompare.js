import { useState } from "react";
import { compareReport, downloadComparisonPdf, triggerDownload } from "../api/reports";

export function useCompare() {
  const [loading, setLoading]     = useState(false);
  const [result, setResult]       = useState(null);
  const [error, setError]         = useState(null);
  const [downloading, setDl]      = useState(false);

  const compare = async ({
    instanceId, medgemmaReport, detectedType,
    patientName, studyDate, indication,
    radiologistText, radiologistFile,
  }) => {
    setLoading(true);
    setError(null);
    setResult(null);

    const fd = new FormData();
    fd.append("instance_id", instanceId);
    fd.append("medgemma_report", medgemmaReport);
    fd.append("detected_type_json", JSON.stringify(detectedType || {}));
    fd.append("patient_name", patientName || "Unknown");
    fd.append("study_date", studyDate || "");
    fd.append("patient_indication", indication || "Routine");
    fd.append("radiologist_text", radiologistText || "");
    if (radiologistFile) fd.append("radiologist_file", radiologistFile);

    try {
      const r = await compareReport(fd);
      setResult(r.data);
      return r.data;
    } catch (e) {
      setError(e.message);
      return null;
    } finally {
      setLoading(false);
    }
  };

  const downloadPdf = async ({
    instanceId, reportText, comparison, patientName,
    studyDate, indication, detectedType, dicomHints,
  }) => {
    setDl(true);
    const fd = new FormData();
    fd.append("instance_id", instanceId);
    fd.append("report_text", reportText);
    fd.append("comparison_json", JSON.stringify(comparison || {}));
    fd.append("patient_name", patientName || "Unknown");
    fd.append("study_date", studyDate || "");
    fd.append("patient_indication", indication || "Routine");
    fd.append("detected_type_json", JSON.stringify(detectedType || {}));
    fd.append("dicom_hints_json", JSON.stringify(dicomHints || {}));
    try {
      const r = await downloadComparisonPdf(fd);
      triggerDownload(r.data, `comparison_${patientName || "patient"}_${studyDate || "undated"}.pdf`);
    } catch (e) {
      setError(e.message);
    } finally {
      setDl(false);
    }
  };

  return { compare, downloadPdf, loading, downloading, result, error };
}
