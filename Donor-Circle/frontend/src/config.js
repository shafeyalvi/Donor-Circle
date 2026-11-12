const fromEnv = import.meta.env.VITE_API_URL;

export const API_URL = (fromEnv || (import.meta.env.DEV ? "http://localhost:5000" : "")).replace(/\/$/, "");

export const fileUrl = (name) =>
  /^https?:\/\//.test(name) ? name : `${API_URL}/uploads/${name}`;
