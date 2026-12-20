import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:5000/api",
  withCredentials: true,
});

api.interceptors.response.use(undefined, (error) => {
  const publicAuthRoutes = ["/auth/login", "/auth/register", "/auth/me"];
  if (
    error.response?.status === 401 &&
    !publicAuthRoutes.includes(error.config?.url)
  ) {
    window.dispatchEvent(new Event("sentineldesk:session-expired"));
  }
  return Promise.reject(error);
});

export const authApi = {
  register: (credentials) => api.post("/auth/register", credentials),
  login: (credentials) => api.post("/auth/login", credentials),
  logout: () => api.post("/auth/logout"),
  me: () => api.get("/auth/me"),
};

export const incidentApi = {
  dashboard: () => api.get("/incidents/dashboard"),
  list: (params) => api.get("/incidents", { params }),
  loadDemoData: () => api.post("/incidents/demo-data"),
  get: (id) => api.get(`/incidents/${id}`),
  create: (payload) => api.post("/incidents", payload),
  update: (id, payload) => api.patch(`/incidents/${id}`, payload),
  addNote: (id, payload) => api.post(`/incidents/${id}/notes`, payload),
  delete: (id) => api.delete(`/incidents/${id}`),
};

export default api;
