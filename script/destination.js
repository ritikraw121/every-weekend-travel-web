/* Destinations page: search, filters, sorting, paging, details popup and add-to-cart */
const $ = (s) => document.querySelector(s);
const grid = $("#blank"), pager = $("#pagination-container"), loader = $("#loader"), dlg = $("#destination-dialog");
const info = $("#result-info"), notice = $("#notice"), qIn = $("#q");
const f = { min: 0, price: -1, country: "", sort: "top", q: "" };
let all = [], view = [], buckets = [], page = 1, cols = 2, inCart = new Set();

/* ---------- data ---------- */
async function init() {
  loader.style.display = "block";
  const { list, live } = await loadDestinations();
  all = list;
  loader.style.display = "none";
  notice.hidden = live;
  if (!live) notice.innerHTML = 'Showing sample destinations because none could be loaded from your database. <button type="button" class="linklike" onclick="location.reload()">Try again</button>';
  buildCountries(); buildPrice();
  const p = new URLSearchParams(location.search);
  f.q = (p.get("q") || "").trim(); qIn.value = f.q;
  f.country = all.some((d) => d.countryF === fold(p.get("country"))) ? p.get("country") : "";
  f.min = +p.get("min") || 0;
  f.price = +p.get("price") < buckets.length && p.get("price") !== null ? +p.get("price") : -1;
  f.sort = ["top", "low", "high", "az"].includes(p.get("sort")) ? p.get("sort") : "top";
  $("#sort").value = f.sort;
  sync(false);
  loadCart();
}
async function loadCart() {
  const id = localStorage.getItem("userId");
  if (id === null) return;
  try {
    const u = await (await fetch(`${API_BASE}/users/${JSON.parse(id)}`)).json();
    inCart = new Set((Array.isArray(u.cart) ? u.cart : []).map((c) => c.city));
    render();
  } catch (e) { console.log(e); }
}
function buildCountries() {
  const set = new Map(); all.forEach((d) => d.country && set.set(d.countryF, d.country));
  const names = [...set.values()].sort((a, b) => (fold(a) === "india" ? -1 : fold(b) === "india" ? 1 : a.localeCompare(b)));
  $("#country").innerHTML = '<option value="">All countries</option>' + names.map((n) => `<option value="${esc(n)}">${esc(n)}</option>`).join("");
}
function buildPrice() {
  const box = $("#price-options"); box.innerHTML = ""; buckets = [];
  const cs = all.map((d) => d.cost).filter(Boolean).sort((a, b) => a - b);
  if (cs.length < 4) return;
  const nice = (x) => { const p = Math.pow(10, Math.max(0, String(Math.floor(x)).length - 2)); return Math.round(x / p) * p; };
  const e = [...new Set([0.25, 0.5, 0.75].map((p) => nice(cs[Math.floor((cs.length - 1) * p)])))].filter((x) => x > cs[0] && x < cs[cs.length - 1]);
  const pts = [0, ...e, Infinity];
  for (let i = 0; i < pts.length - 1; i++) {
    const lo = pts[i], hi = pts[i + 1];
    buckets.push({ lo, hi, label: lo === 0 ? `Under ${money(hi)}` : hi === Infinity ? `${money(lo)} and above` : `${money(lo)} – ${money(hi)}` });
  }
  buckets.forEach((b, i) => {
    const o = document.createElement("button");
    o.type = "button"; o.className = "opt filter-price-option"; o.textContent = b.label; o.setAttribute("aria-pressed", "false");
    o.onclick = () => { f.price = f.price === i ? -1 : i; sync(); };
    box.append(o);
  });
}

/* ---------- filtering ---------- */
function apply() {
  const b = buckets[f.price];
  let rows = all.map((d) => ({ d, s: searchScore(d, f.q) })).filter(({ d, s }) =>
    s > 0 && (!f.min || d.rating >= f.min) && (!f.country || d.countryF === fold(f.country)) && (!b || (d.cost >= b.lo && d.cost < b.hi)));
  const cmp = {
    top: (a, c) => c.d.rating - a.d.rating || a.d.nameF.localeCompare(c.d.nameF),
    low: (a, c) => a.d.cost - c.d.cost, high: (a, c) => c.d.cost - a.d.cost, az: (a, c) => a.d.nameF.localeCompare(c.d.nameF)
  }[f.sort];
  rows.sort(f.q && f.sort === "top" ? (a, c) => c.s - a.s || cmp(a, c) : cmp);
  view = rows.map((r) => r.d);
}
function sync(reset = true) {
  document.querySelectorAll("[data-min]").forEach((b) => b.setAttribute("aria-pressed", String(+b.dataset.min === f.min)));
  document.querySelectorAll(".filter-price-option").forEach((b, i) => b.setAttribute("aria-pressed", String(i === f.price)));
  $("#country").value = f.country;
  const p = new URLSearchParams();
  if (f.q) p.set("q", f.q); if (f.country) p.set("country", f.country); if (f.min) p.set("min", f.min);
  if (f.price >= 0) p.set("price", f.price); if (f.sort !== "top") p.set("sort", f.sort);
  history.replaceState(null, "", location.pathname + (p.toString() ? "?" + p : ""));
  apply(); if (reset) page = 1; render();
}
function clearAll() { Object.assign(f, { min: 0, price: -1, country: "", sort: "top", q: "" }); qIn.value = ""; $("#sort").value = "top"; sync(); }

/* ---------- rendering ---------- */
function render() {
  const per = cols * 4, pages = Math.max(1, Math.ceil(view.length / per));
  page = Math.min(page, pages);
  grid.innerHTML = "";
  const slice = view.slice((page - 1) * per, page * per);
  slice.forEach((d) => grid.append(card(d)));
  info.innerHTML = view.length ? `Showing ${(page - 1) * per + 1}–${(page - 1) * per + slice.length} of ${view.length} destinations${f.q ? ` for “${esc(f.q)}”` : ""}` : "";
  if (!view.length) {
    const s = f.q && closestName(f.q, all);
    grid.innerHTML = `<div class="empty"><h3>No destinations found</h3><p>Try another word, or remove a filter.</p>${s ? `<p>Did you mean <button type="button" class="linklike" id="dym">${esc(s.name)}</button>?</p>` : ""}<button type="button" class="btn-small" id="empty-clear">Clear all filters</button></div>`;
    $("#empty-clear").onclick = clearAll;
    if (s) $("#dym").onclick = () => { f.q = s.name; qIn.value = s.name; sync(); };
  }
  pager.innerHTML = "";
  if (pages > 1) {
    const add = (label, to, cls = "", dis = false) => { const b = document.createElement("button"); b.type = "button"; b.className = "btn-small pg " + cls; b.textContent = label; b.disabled = dis; b.onclick = () => { page = to; render(); $(".destinations").scrollIntoView({ behavior: "smooth" }); }; pager.append(b); };
    add("‹", page - 1, "", page === 1);
    let last = 0;
    for (let i = 1; i <= pages; i++) if (i === 1 || i === pages || Math.abs(i - page) <= 1) { if (i - last > 1) pager.insertAdjacentHTML("beforeend", '<span class="gap">…</span>'); add(i, i, i === page ? "page-active" : ""); last = i; }
    add("›", page + 1, "", page === pages);
  }
}
function card(d) {
  const el = document.createElement("article");
  el.className = "destination-card";
  const taken = inCart.has(d.name);
  el.innerHTML = `<div class="thumb"><img alt="${esc(d.name)}" loading="lazy"><span class="badge">${esc(d.country || "—")}</span></div><div class="info">
    <h4>${esc(d.name)}</h4> <span class="destination-rating" title="Rated ${d.rating} out of 5">★ ${d.rating ? d.rating.toFixed(1) : "New"}</span>
    <p>From <span>${money(d.cost)}</span> <small>per person / day</small></p>
    <button type="button" class="btn-small view-details">View details</button><button type="button" class="btn-small add-cart">${taken ? "In cart ✓" : "Add to cart"}</button>
    <i class="fa-solid fa-plane-departure"></i></div>`;
  setImage(el.querySelector("img"), d, 500);
  el.querySelector(".view-details").onclick = () => openDetails(d);
  el.querySelector(".add-cart").onclick = (e) => addToCart(d, e.currentTarget);
  return el;
}

/* ---------- details popup ---------- */
function openDetails(d) {
  const li = (a) => a.map((x) => `<li>${esc(x)}</li>`).join("") || "<li>Coming soon</li>";
  const img = new Image(); img.alt = d.name; setImage(img, d, 960);
  $("#destination-img-container").replaceChildren(img);
  $("#destination-img-row").style.display = "none";
  $("#destination-description").innerHTML = `<h2>${esc(d.name)}${d.country ? ", " + esc(d.country) : ""}</h2><p>${esc(d.description) || "Details coming soon."}</p><p>From <b>${money(d.cost)}</b> per person / day · Rated ${d.rating ? d.rating.toFixed(1) : "–"}/5</p><button type="button" class="btn-small" id="dlg-add">${inCart.has(d.name) ? "In cart ✓" : "Add to cart"}</button>`;
  $("#destination-activity").innerHTML = `<h4>Things to do</h4><ul class="detail-list">${li(d.activity)}</ul>`;
  $("#destination-attractions").innerHTML = `<h4>Attractions</h4><ul class="detail-list">${li(d.attractions)}</ul><h4 style="margin-top:1rem">Food to try</h4><ul class="detail-list">${li(d.food)}</ul>`;
  $("#dlg-add").onclick = (e) => addToCart(d, e.currentTarget);
  dlg.style.display = "grid"; dlg.showModal(); dlg.scrollTop = 0;
  document.documentElement.classList.add("modal-open");
}
const closeDlg = () => { if (dlg.open) dlg.close(); };
dlg.addEventListener("close", () => { dlg.style.display = "none"; document.documentElement.classList.remove("modal-open"); });
dlg.addEventListener("click", (e) => { if (e.target === dlg) closeDlg(); });
$("#close-destination").onclick = closeDlg;

/* ---------- cart ---------- */
async function addToCart(d, btn) {
  const raw = localStorage.getItem("userId");
  if (inCart.has(d.name)) { location.href = "checkout.html"; return; }
  if (raw === null) { displayMessage("Please log in to add trips to your cart", "warning"); setTimeout(() => (location.href = "login.html"), 1500); return; }
  const url = `${API_BASE}/users/${JSON.parse(raw)}`;
  btn.disabled = true;
  try {
    const u = await (await fetch(url)).json();
    const cart = Array.isArray(u.cart) ? u.cart : [];
    if (!cart.some((c) => c.city === d.name)) cart.push({ city: d.name, basePrice: d.cost, numOfPeople: 1, numOfDays: 1, tier: "Basic" });
    const r = await fetch(url, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ cart }) });
    if (!r.ok) throw new Error("HTTP " + r.status);
    inCart.add(d.name); render();
    displayMessage(`${d.name} added to cart`, "success");
    if (dlg.open) $("#dlg-add").textContent = "In cart ✓";
  } catch (e) { console.log(e); displayMessage("Could not update cart. Try again.", "warning"); }
  btn.disabled = false;
}

/* ---------- controls ---------- */
let timer;
qIn.addEventListener("input", () => { clearTimeout(timer); timer = setTimeout(() => { f.q = qIn.value.trim(); sync(); }, 160); });
$("#mainsearch").addEventListener("submit", (e) => { e.preventDefault(); clearTimeout(timer); f.q = qIn.value.trim(); sync(); });
document.querySelectorAll("[data-min]").forEach((b) => (b.onclick = () => { f.min = f.min === +b.dataset.min ? 0 : +b.dataset.min; sync(); }));
$("#country").onchange = (e) => { f.country = e.target.value; sync(); };
$("#sort").onchange = (e) => { f.sort = e.target.value; sync(); };
$("#clear-filters").onclick = clearAll;
$("#filters-toggle").onclick = (e) => { const o = $("#filters").classList.toggle("open"); e.currentTarget.setAttribute("aria-expanded", o); };
[["2-col", 2], ["3-col", 3]].forEach(([id, n]) => document.getElementById(id).addEventListener("click", () => {
  cols = n; grid.style.gridTemplateColumns = `repeat(${n},1fr)`;
  document.querySelectorAll(".col-btn").forEach((b) => b.classList.toggle("col-active", b.id === id));
  page = 1; render();
}));
init();
