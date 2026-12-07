const spinner = (text) => `<div class="text-center py-4">
  <div class="spinner-border" role="status"></div>
  <div class="mt-2">${text}</div></div>`;

function homeTrekCard(t) {
  const img = t.cover_image
    ? `<img src="${esc(t.cover_image)}" class="card-img-top trek-img" alt="${esc(t.name)}">`
    : `<div class="card-img-top trek-img bg-secondary"></div>`;
  const rating = t.average_rating !== null
    ? `<span class="text-warning">${stars(t.average_rating)}</span>
       <small class="text-muted">${t.average_rating.toFixed(1)} (${t.review_count})</small>`
    : `<small class="text-muted">No reviews yet</small>`;

  return `
    <div class="col-12 col-md-6 col-lg-4">
      <div class="card h-100 shadow-sm">
        ${img}
        <div class="card-body d-flex flex-column">
          <h5 class="card-title">${esc(t.name)}</h5>
          <p class="mb-1 text-muted">${esc(t.region)} &middot; ${esc(t.difficulty)}</p>
          <p class="mb-2">${t.duration_days} days &middot; ${t.max_altitude_m} m</p>
          <div class="mb-3">${rating}</div>
          <a href="/treks/${esc(t.slug)}/" class="btn btn-primary mt-auto">View trek</a>
        </div>
      </div>
    </div>`;
}

function homePostCard(p) {
  const img = p.cover_image
    ? `<img src="${esc(p.cover_image)}" class="card-img-top post-img" alt="${esc(p.title)}">`
    : `<div class="card-img-top post-img bg-secondary"></div>`;
  const date = p.published_at ? new Date(p.published_at).toLocaleDateString() : "";

  return `
    <div class="col-12 col-md-6 col-lg-4">
      <div class="card h-100 shadow-sm">
        ${img}
        <div class="card-body d-flex flex-column">
          <small class="text-muted mb-1">${esc(p.category_name)} &middot; ${esc(date)}</small>
          <h5 class="card-title">${esc(p.title)}</h5>
          <p class="card-text">${esc(p.excerpt)}</p>
          <a href="/blog/${esc(p.slug)}/" class="btn btn-primary mt-auto">Read post</a>
        </div>
      </div>
    </div>`;
}

async function loadTopTreks() {
  const status = document.getElementById("top-treks-status");
  const box = document.getElementById("top-treks");
  status.innerHTML = spinner("Loading treks...");
  try {
    const data = await api("/treks/?ordering=-average_rating");
    status.innerHTML = "";
    // Put unrated treks last, whatever the database does with empty values
    const sorted = [...data.results].sort(
      (a, b) => (b.average_rating ?? -1) - (a.average_rating ?? -1)
    );
    if (sorted.length === 0) {
      status.innerHTML = `<div class="alert alert-info">No treks yet.</div>`;
      return;
    }
    box.innerHTML = sorted.slice(0, 3).map(homeTrekCard).join("");
  } catch (err) {
    status.innerHTML = `<div class="alert alert-danger">Could not load treks: ${esc(err.message)}</div>`;
  }
}

async function loadLatestPosts() {
  const status = document.getElementById("latest-posts-status");
  const box = document.getElementById("latest-posts");
  status.innerHTML = spinner("Loading posts...");
  try {
    const data = await api("/posts/");
    status.innerHTML = "";
    if (data.results.length === 0) {
      status.innerHTML = `<div class="alert alert-info">No posts yet.</div>`;
      return;
    }
    box.innerHTML = data.results.slice(0, 3).map(homePostCard).join("");
  } catch (err) {
    status.innerHTML = `<div class="alert alert-danger">Could not load posts: ${esc(err.message)}</div>`;
  }
}

loadTopTreks();
loadLatestPosts();