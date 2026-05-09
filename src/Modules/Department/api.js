import { host } from "../../routes/globalRoutes";

function authHeaders(extraHeaders = {}) {
  const token = localStorage.getItem("authToken");
  return {
    ...(token ? { Authorization: `Token ${token}` } : {}),
    ...extraHeaders,
  };
}

async function parseResponse(response, fallbackMessage) {
  const data = await response.json();
  if (!response.ok) {
    throw new Error(data?.error || fallbackMessage);
  }
  return data;
}

export async function fetchStockRequests(params = {}) {
  const query = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== "") {
      query.set(key, value);
    }
  });

  const suffix = query.toString() ? `?${query.toString()}` : "";
  const response = await fetch(`${host}/dep/api/stock-requests/${suffix}`, {
    headers: authHeaders(),
  });
  return parseResponse(response, "Failed to load stock requests.");
}

export async function createStockRequest(payload) {
  const response = await fetch(`${host}/dep/api/stock-requests/`, {
    method: "POST",
    headers: authHeaders({ "Content-Type": "application/json" }),
    body: JSON.stringify(payload),
  });
  return parseResponse(response, "Failed to create stock request.");
}

export async function approveStockRequest(requestId, selectedRole) {
  const response = await fetch(`${host}/dep/api/stock-requests/${requestId}/approve/`, {
    method: "POST",
    headers: authHeaders({ "Content-Type": "application/json" }),
    body: JSON.stringify({ selectedRole }),
  });
  return parseResponse(response, "Failed to approve request.");
}

export async function rejectStockRequest(requestId, selectedRole) {
  const response = await fetch(`${host}/dep/api/stock-requests/${requestId}/reject/`, {
    method: "POST",
    headers: authHeaders({ "Content-Type": "application/json" }),
    body: JSON.stringify({ selectedRole }),
  });
  return parseResponse(response, "Failed to reject request.");
}

export async function allocateStock(payload) {
  const response = await fetch(`${host}/dep/api/stock-allocation/`, {
    method: "POST",
    headers: authHeaders({ "Content-Type": "application/json" }),
    body: JSON.stringify(payload),
  });
  return parseResponse(response, "Failed to allocate stock.");
}
