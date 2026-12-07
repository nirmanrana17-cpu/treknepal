const PAGE_SIZE = 9;
const els = {
  search: document.getElementById("search"),
  category: document.getElementById("category"),
  reset: document.getElementById("reset"),
  grid: document.getElementById("post-grid"),
  status: document.getElementById("status"),
  pagination: document.getElementById("pagination"),
};

let page = 1;
let timer;

function postCard(p) {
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
          <small class="text-muted mb-3">By ${esc(p.author)} &middot; ${p.comment_count} comment${p.comment_count === 1 ? "" : "s"}</small>
          <a href="/blog/${esc(p.slug)}/" class="btn btn-primary mt-auto">Read post</a>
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

async function loadPosts() {
  const params = new URLSearchParams({ page });
  if (els.search.value.trim()) params.set("search", els.search.value.trim());
  if (els.category.value) params.set("category", els.category.value);

  els.status.innerHTML = `<div class="text-center py-4">
    <div class="spinner-border" role="status"></div>
    <div class="mt-2">Loading posts...</div></div>`;
  els.grid.innerHTML = "";

  try {
    const data = await api(`/posts/?${params}`);
    els.status.innerHTML = "";
    if (data.results.length === 0) {
      els.status.innerHTML = `<div class="alert alert-info">No posts match your search.</div>`;
    }
    els.grid.innerHTML = data.results.map(postCard).join("");
    renderPagination(data.count);
  } catch (err) {
    els.status.innerHTML = `<div class="alert alert-danger">Could not load posts: ${esc(err.message)}</div>`;
    els.pagination.innerHTML = "";
  }
}

async function loadCategories() {
  try {
    const cats = await api("/categories/");
    cats.forEach((c) => {
      els.category.insertAdjacentHTML(
        "beforeend", `<option value="${esc(c.slug)}">${esc(c.name)}</option>`
      );
    });
  } catch (e) { /* dropdown just stays at "All categories" */ }
}

els.search.addEventListener("input", () => {
  clearTimeout(timer);
  timer = setTimeout(() => { page = 1; loadPosts(); }, 400);
});
els.category.addEventListener("change", () => { page = 1; loadPosts(); });
els.reset.addEventListener("click", () => {
  els.search.value = ""; els.category.value = "";
  page = 1; loadPosts();
});
els.pagination.addEventListener("click", (e) => {
  const link = e.target.closest("a[data-page]");
  if (!link) return;
  e.preventDefault();
  const target = Number(link.dataset.page);
  if (target < 1) return;
  page = target;
  loadPosts();
  window.scrollTo({ top: 0, behavior: "smooth" });
});

loadCategories();
loadPosts();