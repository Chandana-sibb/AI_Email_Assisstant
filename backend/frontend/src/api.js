import axios from "axios";

const API_BASE = import.meta.env.VITE_API_BASE || "http://127.0.0.1:5000";

const API = axios.create({
  baseURL: API_BASE,
  timeout: 30000,
});

// Backend endpoints
export const fetchNewEmails = () => API.get("/fetch");
export const getEmails = () => API.get("/emails");
export const getAnalytics = () => API.get("/analytics");
export const resolveEmail = (id) => API.post(`/resolve/${id}`);

// Optional endpoint (backend optional route /send_reply/<id>)
export const sendReply = (id, payload) => API.post(`/send_reply/${id}`, payload);

export default API;
