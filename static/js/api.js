const API = "/api/v1";

async function api(path, options = {}) {
  const token = localStorage.getItem("access");
  const headers = { "Content-Type": "application/json", ...(options.headers || {}) };
  if (token) headers["Authorization"] = `Bearer ${token}`;

  const res = await fetch(`${API}${path}`, { ...options, headers });

  if (res.status === 401 && token) {
    localStorage.removeItem("access");
    localStorage.removeItem("refresh");
    localStorage.removeItem("username");
    window.location.href = `/login/?next=${location.pathname}`;
    return;
  }

  if (!res.ok) {
    let message = "Something went wrong";
    try {
      const data = await res.json();
      message = data.detail || JSON.stringify(data);
    } catch (e) {}
    throw new Error(message);
  }

  return res.status === 204 ? null : res.json();
}

function esc(value) {
  const div = document.createElement("div");
  div.textContent = value ?? "";
  return div.innerHTML;
}

function stars(rating) {
  if (rating === null || rating === undefined) return "";
  let html = "";
  for (let i = 1; i <= 5; i++) {
    if (rating >= i) html += '<i class="bi bi-star-fill"></i>';
    else if (rating >= i - 0.5) html += '<i class="bi bi-star-half"></i>';
    else html += '<i class="bi bi-star"></i>';
  }
  return html;
}