const slug = document.getElementById("post-page").dataset.slug;
const postStatus = document.getElementById("post-status");
const postBox = document.getElementById("post-detail");
const commentList = document.getElementById("comment-list");
const moreBtn = document.getElementById("more-comments");
const commentForm = document.getElementById("comment-form");
const commentMsg = document.getElementById("comment-msg");

let commentPage = 1;

function isLoggedIn() {
  return !!localStorage.getItem("access");
}

async function loadPost() {
  postStatus.innerHTML = `<div class="text-center py-4">
    <div class="spinner-border" role="status"></div>
    <div class="mt-2">Loading post...</div></div>`;
  try {
    const p = await api(`/posts/${encodeURIComponent(slug)}/`);
    postStatus.innerHTML = "";
    document.title = `${p.title} | TrekNepal`;
    const meta = document.querySelector('meta[name="description"]');
    if (meta) meta.content = p.excerpt;

    const date = p.published_at ? new Date(p.published_at).toLocaleDateString() : "";
    const img = p.cover_image
      ? `<img src="${esc(p.cover_image)}" class="detail-img rounded mb-4" alt="${esc(p.title)}">`
      : "";
    const trek = p.related_trek
      ? `<p class="mt-4">Related trek: <a href="/treks/${esc(p.related_trek)}/">${esc(p.related_trek.replace(/-/g, " "))}</a></p>`
      : "";

    postBox.innerHTML = `
      ${img}
      <small class="text-muted">${esc(p.category_name)} &middot; ${esc(date)}</small>
      <h1 class="mt-1">${esc(p.title)}</h1>
      <p class="text-muted">By ${esc(p.author)}</p>
      <div class="text-pre">${esc(p.body)}</div>
      ${trek}`;
  } catch (err) {
    postBox.innerHTML = "";
    postStatus.innerHTML = `<div class="alert alert-danger">
      Could not load this post: ${esc(err.message)}
      <a href="/blog/" class="alert-link">Back to the blog</a></div>`;
  }
}

function commentCard(c) {
  const date = new Date(c.created_at).toLocaleDateString();
  return `
    <div class="card card-body mb-3">
      <div class="d-flex justify-content-between">
        <strong>${esc(c.user)}</strong>
        <small class="text-muted">${esc(date)}</small>
      </div>
      <p class="mb-0 mt-2 text-pre">${esc(c.body)}</p>
    </div>`;
}

async function loadComments(reset = false) {
  if (reset) {
    commentPage = 1;
    commentList.innerHTML = "";
  }
  try {
    const data = await api(`/posts/${encodeURIComponent(slug)}/comments/?page=${commentPage}`);
    if (commentPage === 1 && data.results.length === 0) {
      commentList.innerHTML = `<p class="text-muted">No comments yet.</p>`;
    }
    commentList.insertAdjacentHTML("beforeend", data.results.map(commentCard).join(""));
    moreBtn.classList.toggle("d-none", !data.next);
  } catch (err) {
    commentList.innerHTML = `<div class="alert alert-danger">Could not load comments: ${esc(err.message)}</div>`;
  }
}

commentForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  commentMsg.innerHTML = "";
  try {
    await api(`/posts/${encodeURIComponent(slug)}/comments/`, {
      method: "POST",
      body: JSON.stringify({ body: document.getElementById("comment-body").value.trim() }),
    });
    commentForm.reset();
    commentMsg.innerHTML = `<div class="alert alert-success">Thanks! Your comment is waiting for approval.</div>`;
  } catch (err) {
    commentMsg.innerHTML = `<div class="alert alert-danger">${esc(err.message)}</div>`;
  }
});

moreBtn.addEventListener("click", () => {
  commentPage++;
  loadComments();
});

document.getElementById(isLoggedIn() ? "comment-form-box" : "comment-login")
  .classList.remove("d-none");

loadPost();
loadComments(true);