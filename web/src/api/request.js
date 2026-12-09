import { getToken } from "./auth.js";

async function send(path, { method = "GET", body, params } = {}) {
  const query = new URLSearchParams();
  Object.entries(params || {}).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== "") query.set(key, value);
  });
  const url = `/api${path}${query.size ? `?${query.toString()}` : ""}`;

  let response;
  try {
    response = await fetch(url, {
      method,
      headers: {
        ...(body === undefined ? {} : { "Content-Type": "application/json" }),
        ...(getToken() ? { Authorization: `Bearer ${getToken()}` } : {}),
      },
      body: body === undefined ? undefined : JSON.stringify(body),
      signal: AbortSignal.timeout(10000),
    });
  } catch (error) {
    if (error.name === "TimeoutError") throw new Error("请求超时，请检查后端服务。");
    throw new Error("无法连接服务器，请确认后端已启动。");
  }

  const text = await response.text();
  const data = text ? JSON.parse(text) : null;
  if (!response.ok) {
    const error = new Error(data?.error?.message || `请求失败（${response.status}）。`);
    error.status = response.status;
    throw error;
  }
  return { data };
}

const request = {
  get: (path, options) => send(path, options),
  post: (path, body) => send(path, { method: "POST", body }),
  put: (path, body) => send(path, { method: "PUT", body }),
  delete: (path) => send(path, { method: "DELETE" }),
};

export default request;
