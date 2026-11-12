// Backend ka URL.
// - Local dev: http://localhost:5000
// - Live (ek hi link par frontend+backend): "" (same origin)
// - Alag hosting ho to VITE_API_URL set karo
const fromEnv = import.meta.env.VITE_API_URL;
export const API_URL = (fromEnv ?? (import.meta.env.DEV ? "http://localhost:5000" : "")).replace(/\/$/, "");

// NGO documents: Cloudinary ka full link ho to wahi, warna purana local filename
export const fileUrl = (name) => (/^https?:\/\//.test(name) ? name : `${API_URL}/uploads/${name}`);
