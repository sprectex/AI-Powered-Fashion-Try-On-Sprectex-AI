export const ADMIN_SESSION_KEY = "lamsah_admin_session";

export const isAdminSessionActive = () => localStorage.getItem(ADMIN_SESSION_KEY) === "ok";
