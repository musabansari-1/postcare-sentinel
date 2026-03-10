import axios from "axios";

const api = axios.create({
  baseURL: "http://localhost:5000",
  timeout: 10000,
});

export const fetchPatients = async () => {
  const { data } = await api.get("/api/patients");
  return data;
};

export const createPatient = async (payload) => {
  const { data } = await api.post("/api/patients", payload);
  return data;
};

export const fetchPatientDetails = async (patientId) => {
  const { data } = await api.get(`/api/patients/${patientId}`);
  return data;
};

export const fetchPatientRiskTimeline = async (patientId, limit = 120) => {
  const { data } = await api.get(`/api/patients/${patientId}/risk-timeline`, {
    params: { limit },
  });
  return data;
};

export const fetchPatientCarePlan = async (patientId) => {
  const { data } = await api.get(`/api/patients/${patientId}/care-plan`);
  return data;
};

export const triggerManualCall = async (patientId) => {
  const { data } = await api.post(`/api/patients/${patientId}/trigger-call`);
  return data;
};

export default api;
