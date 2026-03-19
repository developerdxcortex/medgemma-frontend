import api from "./client";

export const getPatients = () => api.get("/orthanc/patients");

export const getPatient = (id) => api.get(`/orthanc/patients/${id}`);

export const getPatientStudies = (patientId) =>
  api.get(`/orthanc/patients/${patientId}/studies`);

export const getStudyInstances = (studyId) =>
  api.get(`/orthanc/studies/${studyId}/instances`);

export const getInstanceInfo = (instanceId) =>
  api.get(`/orthanc/instances/${instanceId}/info`);

// Thumbnail (256px) — fast, used in the image grid
export const getInstanceThumbUrl = (instanceId) =>
  `${api.defaults.baseURL}/orthanc/instances/${instanceId}/image?size=256`;

// Full resolution (1024px) — used in the report modal
export const getInstanceImageUrl = (instanceId) =>
  `${api.defaults.baseURL}/orthanc/instances/${instanceId}/image?size=1024`;

// Prefetch a list of instance thumbnails in background
export const prefetchThumbnails = (instanceIds) => {
  instanceIds.forEach((id) => {
    const img = new Image();
    img.src = getInstanceThumbUrl(id);
  });
};
