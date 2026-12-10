import { ref } from "vue";
import request from "./request.js";

const stored = (() => {
  try { return JSON.parse(localStorage.getItem("class-library-session") || "null"); }
  catch { return null; }
})();

export const currentUser = ref(stored?.user || null);
export const getToken = () => {
  try { return JSON.parse(localStorage.getItem("class-library-session") || "null")?.token || ""; }
  catch { return ""; }
};

function saveSession(session) {
  localStorage.setItem("class-library-session", JSON.stringify(session));
  localStorage.setItem("class-library-token", session.token);
  currentUser.value = session.user;
  return session.user;
}

export async function login(studentId, password) {
  const response = await request.post("/auth/login", { studentId, password });
  return saveSession(response.data);
}

export async function register(studentId, password) {
  const response = await request.post("/auth/register", { studentId, password });
  return saveSession(response.data);
}

export function logout() {
  localStorage.removeItem("class-library-session");
  localStorage.removeItem("class-library-token");
  currentUser.value = null;
}

export async function refreshSession() {
  if (!getToken()) {
    currentUser.value = null;
    return null;
  }
  try {
    const response = await request.get("/auth/me");
    const session = JSON.parse(localStorage.getItem("class-library-session") || "null") || {};
    localStorage.setItem("class-library-session", JSON.stringify({ ...session, user: response.data }));
    currentUser.value = response.data;
    return currentUser.value;
  } catch (error) {
    if (error.status === 401) logout();
    return currentUser.value;
  }
}
