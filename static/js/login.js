const loginForm = document.getElementById("login-form");
const loginMsg = document.getElementById("login-msg");
const loginBtn = document.getElementById("login-btn");

// Only allow redirects to pages on this site
function safeNext() {
  const next = new URLSearchParams(location.search).get("next");
  if (next && next.startsWith("/") && !next.startsWith("//")) return next;
  return "/";
}

loginForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  loginMsg.innerHTML = "";
  loginBtn.disabled = true;
  loginBtn.textContent = "Logging in...";

  const username = document.getElementById("username").value.trim();
  const password = document.getElementById("password").value;

  try {
    // Plain fetch here: an old token must not be sent with a login request
    const res = await fetch("/api/v1/auth/token/", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username, password }),
    });

    if (!res.ok) {
      throw new Error(
        res.status === 401 ? "Wrong username or password." : "Login failed. Please try again."
      );
    }

    const data = await res.json();
    localStorage.setItem("access", data.access);
    localStorage.setItem("refresh", data.refresh);
    localStorage.setItem("username", username);
    window.location.href = safeNext();
  } catch (err) {
    loginMsg.innerHTML = `<div class="alert alert-danger">${esc(err.message)}</div>`;
    loginBtn.disabled = false;
    loginBtn.textContent = "Log in";
  }
});