const PAGE_SIZE = 9;
const els = {
  search: document.getElementById("search"),
  region: document.getElementById("region"),
  difficulty: document.getElementById("difficulty"),
  ordering: document.getElementById("ordering"),
  reset: document.getElementById("reset"),
  grid: document.getElementById("trek-grid"),
  status: document.getElementById("status"),
  pagination: document.getElementById("pagination"),
};

let page = 1;
let timer;

function trekCard(t) {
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

function renderPagination(count) {
  const pages = Math.ceil(count / PAGE_SIZE);
  if (pages <= 1) { els.pagination.innerHTML = ""; return; }
  let html = `<li class="page-item ${page === 1 ? "disabled" : ""}">
    <a class="page-link" href="#" data-page="${page - 1}">Previous</a></li>`;
  for (let i = 1; i <= pages; i++) {
    html += `<li class="page-item ${i === page ? "active" : ""}">
      <a class="page-link" href="#" data-page="${i}">${i}</a></li>`;
  }
  html += `<li class="page-item ${page === pages ? "disabled" : ""}">
    <a class="page-link" href="#" data-page="${page + 1}">Next</a></li>`;
  els.pagination.innerHTML = html;
}

async function loadTreks() {
  const params = new URLSearchParams({ page });
  if (els.search.value.trim()) params.set("search", els.search.value.trim());
  if (els.region.value) params.set("region", els.region.value);
  if (els.difficulty.value) params.set("difficulty", els.difficulty.value);
  if (els.ordering.value) params.set("ordering", els.ordering.value);

  els.status.innerHTML = `<div class="text-center py-4">
    <div class="spinner-border" role="status"></div>
    <div class="mt-2">Loading treks...</div></div>`;
  els.grid.innerHTML = "";

  try {
    const data = await api(`/treks/?${params}`);
    els.status.innerHTML = "";
    if (data.results.length === 0) {
      els.status.innerHTML = `<div class="alert alert-info">No treks match your search.</div>`;
    }
    els.grid.innerHTML = data.results.map(trekCard).join("");
    renderPagination(data.count);
  } catch (err) {
    els.status.innerHTML = `<div class="alert alert-danger">Could not load treks: ${esc(err.message)}</div>`;
    els.pagination.innerHTML = "";
  }
}

async function loadRegions() {
  // Collect regions from every page so the dropdown is complete
  const regions = new Set();
  try {
    let p = 1, next = true;
    while (next) {
      const data = await api(`/treks/?page=${p}`);
      data.results.forEach((t) => regions.add(t.region));
      next = data.next;
      p++;
    }
  } catch (e) { /* the dropdown simply stays short */ }
  [...regions].sort().forEach((r) => {
    els.region.insertAdjacentHTML("beforeend", `<option value="${esc(r)}">${esc(r)}</option>`);
  });
}

// Events
els.search.addEventListener("input", () => {
  clearTimeout(timer);
  timer = setTimeout(() => { page = 1; loadTreks(); }, 400);
});
[els.region, els.difficulty, els.ordering].forEach((el) =>
  el.addEventListener("change", () => { page = 1; loadTreks(); })
);
els.reset.addEventListener("click", () => {
  els.search.value = ""; els.region.value = "";
  els.difficulty.value = ""; els.ordering.value = "";
  page = 1; loadTreks();
});
els.pagination.addEventListener("click", (e) => {
  const link = e.target.closest("a[data-page]");
  if (!link) return;
  e.preventDefault();
  const target = Number(link.dataset.page);
  if (target < 1) return;
  page = target;
  loadTreks();
  window.scrollTo({ top: 0, behavior: "smooth" });
});

loadRegions();
loadTreks();