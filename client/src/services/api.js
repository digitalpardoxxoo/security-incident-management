import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:5000/api",
});

export const incidentApi = {
  dashboard: () => api.get("/incidents/dashboard"),
  list: (params) => api.get("/incidents", { params }),
  get: (id) => api.get(`/incidents/${id}`),
  create: (payload) => api.post("/incidents", payload),
  update: (id, payload) => api.patch(`/incidents/${id}`, payload),
  addNote: (id, payload) => api.post(`/incidents/${id}/notes`, payload),
  delete: (id) => api.delete(`/incidents/${id}`),
};

export default api;
