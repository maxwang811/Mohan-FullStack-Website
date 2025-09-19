// Utility: build a card
function cardHTML(w) {
  const imgSrc = w.localThumb || w.primaryImageSmall || "https://upload.wikimedia.org/wikipedia/commons/6/65/No-Image-Placeholder.svg";
  const badge = w.script ? `<span class=\"badge\">${w.script}</span>` : "";
  return `
  <div class=\"card\" data-id=\"${w.objectID}\">
    <img src=\"${imgSrc}\" alt=\"${w.title}\">
    <div class=\"pad\">
      <h3>${w.title}</h3>
      <p>${w.artist || ""}</p>
      ${badge}
    </div>
  </div>`;
}

// Defensive: ensure lightbox starts hidden
document.addEventListener("DOMContentLoaded", () => {
  const lb = document.getElementById("lightbox");
  lb.classList.add("hidden"); // force hidden on first load
  lb.setAttribute("aria-hidden", "true");
});

async function fetchWorks(params = {}) {
  const q = new URLSearchParams(params).toString();
  const url = q ? `/api/search?${q}` : "/api/works";
  const res = await fetch(url);
  return res.json();
}

function renderGrid(items) {
  const grid = document.getElementById("grid");
  const empty = document.getElementById("emptyState");
  grid.innerHTML = items.map(cardHTML).join("");
  empty.classList.toggle("hidden", items.length > 0);

  // Lightbox wiring
  grid.querySelectorAll(".card").forEach(el => {
    el.addEventListener("click", () => {
      const id = el.getAttribute("data-id");
      const w = items.find(x => String(x.objectID) === String(id));
      if (w) openLightbox(w);
    });
  });
}

function openLightbox(w) {
  const lb = document.getElementById("lightbox");
  const img = document.getElementById("lbImg");
  const meta = document.getElementById("lbMeta");
  img.src = w.primaryImage || w.localFull || w.primaryImageSmall;
  img.alt = w.title;
  meta.innerHTML = `
    <strong>${w.title}</strong><br/>
    ${w.artist || ""}${w.artist && w.objectDate ? " · " : ""}${w.objectDate || ""}<br/>
    <a href=\"${w.objectURL}\" target=\"_blank\" rel=\"noopener\">View at The Met →</a>
  `;
  lb.classList.remove("hidden");
  lb.setAttribute("aria-hidden", "false");
}

// Close interactions
function closeLightbox() {
  const lb = document.getElementById("lightbox");
  lb.classList.add("hidden");
  lb.setAttribute("aria-hidden", "true");
}
document.getElementById("closeLightbox").addEventListener("click", closeLightbox);

// Close on ESC
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") closeLightbox();
});

// Close when clicking overlay (but not the image or meta)
document.getElementById("lightbox").addEventListener("click", (e) => {
  if (e.target.id === "lightbox") closeLightbox();
});

// Search form
const form = document.getElementById("searchForm");
form.addEventListener("submit", async (e) => {
  e.preventDefault();
  const q = document.getElementById("q").value.trim();
  const script = document.getElementById("script").value;
  const items = await fetchWorks({ q, script });
  renderGrid(items);
});
document.getElementById("clearBtn").addEventListener("click", async () => {
  document.getElementById("q").value = "";
  document.getElementById("script").value = "";
  renderGrid(await fetchWorks());
});

// Initial render
fetchWorks().then(renderGrid);
