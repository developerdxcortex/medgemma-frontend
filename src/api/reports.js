import api from "./client";

const multipart = { headers: { "Content-Type": "multipart/form-data" } };

export const analyzeInstance = (formData) =>
  api.post("/analyze", formData, multipart);

// NEW: analyze multiple instances together
export const analyzeStudy = (formData) =>
  api.post("/analyze/study", formData, multipart);

export const downloadReportPdf = (formData) =>
  api.post("/analyze/download-pdf", formData, {
    ...multipart,
    responseType: "blob",
  });

export const compareReport = (formData) =>
  api.post("/compare", formData, multipart);

export const downloadComparisonPdf = (formData) =>
  api.post("/compare/download-pdf", formData, {
    ...multipart,
    responseType: "blob",
  });

// Helper: trigger browser download from blob response
export const triggerDownload = (blobData, filename) => {
  const url = URL.createObjectURL(new Blob([blobData], { type: "application/pdf" }));
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
};
