const slug = document.getElementById("trek-page").dataset.slug;
const trekStatus = document.getElementById("trek-status");
const trekBox = document.getElementById("trek-detail");
const reviewList = document.getElementById("review-list");
const moreBtn = document.getElementById("more-reviews");
const reviewForm = document.getElementById("review-form");
const reviewMsg = document.getElementById("review-msg");

let reviewPage = 1;

function isLoggedIn() {
  return !!localStorage.getItem("access");
}

async function loadTrek() {
  trekStatus.innerHTML = `<div class="text-center py-4">
    <div class="spinner-border" role="status"></div>
    <div class="mt-2">Loading trek...</div></div>`;
  try {
    const t = await api(`/treks/${encodeURIComponent(slug)}/`);
    trekStatus.innerHTML = "";
    document.title = `${t.name} | TrekNepal`;
    const meta = document.querySelector('meta[name="description"]');
    if (meta) meta.content = `${t.name}: ${t.duration_days} days in ${t.region}, up to ${t.max_altitude_m} m.`;

    const img = t.cover_image
      ? `<img src="${esc(t.cover_image)}" class="detail-img rounded mb-4" alt="${esc(t.name)}">`
      : "";
    const rating = t.average_rating !== null
      ? `<span class="text-warning fs-5">${stars(t.average_rating)}</span>
         <span class="ms-2">${t.average_rating.toFixed(1)} (${t.review_count} review${t.review_count === 1 ? "" : "s"})</span>`
      : `<span class="text-muted">No reviews yet</span>`;

    trekBox.innerHTML = `
      ${img}
      <h1>${esc(t.name)}</h1>
      <div class="mb-3">${rating}</div>
      <div class="row g-3 mb-4">
        <div class="col-6 col-md-3"><div class="card card-body text-center">
          <small class="text-muted">Region</small><strong>${esc(t.region)}</strong></div></div>
        <div class="col-6 col-md-3"><div class="card card-body text-center">
          <small class="text-muted">Difficulty</small><strong class="text-capitalize">${esc(t.difficulty)}</strong></div></div>
        <div class="col-6 col-md-3"><div class="card card-body text-center">
          <small class="text-muted">Duration</small><strong>${t.duration_days} days</strong></div></div>
        <div class="col-6 col-md-3"><div class="card card-body text-center">
          <small class="text-muted">Max altitude</small><strong>${t.max_altitude_m} m</strong></div></div>
      </div>
      <p><strong>Best season:</strong> ${esc(t.best_season)}</p>
      <p class="text-pre">${esc(t.description)}</p>`;
  } catch (err) {
    trekBox.innerHTML = "";
    trekStatus.innerHTML = `<div class="alert alert-danger">
      Could not load this trek: ${esc(err.message)}
      <a href="/treks/" class="alert-link">Back to all treks</a></div>`;
  }
}

function reviewCard(r) {
  const date = new Date(r.created_at).toLocaleDateString();
  return `
    <div class="card card-body mb-3">
      <div class="d-flex justify-content-between">
        <strong>${esc(r.user)}</strong>
        <small class="text-muted">${esc(date)}</small>
      </div>
      <div class="text-warning">${stars(r.rating)}</div>
      ${r.comment ? `<p class="mb-0 mt-2 text-pre">${esc(r.comment)}</p>` : ""}
    </div>`;
}

async function loadReviews(reset = false) {
  if (reset) {
    reviewPage = 1;
    reviewList.innerHTML = "";
  }
  try {
    const data = await api(`/treks/${encodeURIComponent(slug)}/reviews/?page=${reviewPage}`);
    if (reviewPage === 1 && data.results.length === 0) {
      reviewList.innerHTML = `<p class="text-muted">No reviews yet. Be the first!</p>`;
    }
    reviewList.insertAdjacentHTML("beforeend", data.results.map(reviewCard).join(""));
    moreBtn.classList.toggle("d-none", !data.next);
  } catch (err) {
    reviewList.innerHTML = `<div class="alert alert-danger">Could not load reviews: ${esc(err.message)}</div>`;
  }
}

async function loadRelated() {
  const box = document.getElementById("related-posts");
  try {
    const data = await api(`/posts/?related_trek=${encodeURIComponent(slug)}`);
    if (data.results.length === 0) {
      box.innerHTML = `<p class="text-muted">No related posts yet.</p>`;
      return;
    }
    box.innerHTML = data.results.slice(0, 3).map((p) => `
      <div class="col-12 col-md-4">
        <div class="card h-100">
          <div class="card-body d-flex flex-column">
            <h5 class="card-title">${esc(p.title)}</h5>
            <p class="card-text">${esc(p.excerpt)}</p>
            <a href="/blog/${esc(p.slug)}/" class="btn btn-outline-primary mt-auto">Read post</a>
          </div>
        </div>
      </div>`).join("");
  } catch (err) {
    box.innerHTML = `<div class="alert alert-danger">Could not load posts: ${esc(err.message)}</div>`;
  }
}

reviewForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  reviewMsg.innerHTML = "";
  try {
    await api(`/treks/${encodeURIComponent(slug)}/reviews/`, {
      method: "POST",
      body: JSON.stringify({
        rating: Number(document.getElementById("review-rating").value),
        comment: document.getElementById("review-comment").value.trim(),
      }),
    });
    reviewForm.reset();
    reviewMsg.innerHTML = `<div class="alert alert-success">Thanks! Your review was added.</div>`;
    loadTrek();
    loadReviews(true);
  } catch (err) {
    reviewMsg.innerHTML = `<div class="alert alert-danger">${esc(err.message)}</div>`;
  }
});

moreBtn.addEventListener("click", () => {
  reviewPage++;
  loadReviews();
});

// Show the form or the login prompt
document.getElementById(isLoggedIn() ? "review-form-box" : "review-login")
  .classList.remove("d-none");

loadTrek();
loadReviews(true);
loadRelated();