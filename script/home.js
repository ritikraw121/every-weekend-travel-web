/* Home page: search suggestions and featured destinations (one from India, one from abroad) */
(function () {
  const input = document.getElementById("search");
  if (!input) return;
  const box = input.closest(".searchbox");
  const go = (q) => (location.href = "destination.html" + (q ? "?q=" + encodeURIComponent(q) : ""));
  const ul = document.createElement("ul");
  ul.className = "suggest"; ul.hidden = true; ul.setAttribute("role", "listbox");
  box.append(ul);
  let data = [], items = [], sel = -1;

  const draw = () => {
    const q = input.value.trim();
    if (!q) { ul.hidden = true; return; }
    items = data.map((d) => ({ d, s: searchScore(d, q) })).filter((x) => x.s > 0).sort((a, b) => b.s - a.s || b.d.rating - a.d.rating).slice(0, 6).map((x) => x.d);
    ul.innerHTML = items.map((d, i) => `<li role="option" data-i="${i}"><b>${esc(d.name)}</b><span>${esc(d.country)}</span></li>`).join("") +
      `<li role="option" class="all" data-i="all">Search all destinations for “${esc(q)}”</li>`;
    sel = -1; ul.hidden = false;
  };
  const mark = () => ul.querySelectorAll("li").forEach((li, i) => li.classList.toggle("active", i === sel));
  input.addEventListener("input", draw);
  input.addEventListener("focus", draw);
  input.addEventListener("keydown", (e) => {
    const n = ul.querySelectorAll("li").length;
    if (e.key === "ArrowDown" && !ul.hidden) { e.preventDefault(); sel = (sel + 1) % n; mark(); }
    else if (e.key === "ArrowUp" && !ul.hidden) { e.preventDefault(); sel = (sel - 1 + n) % n; mark(); }
    else if (e.key === "Escape") ul.hidden = true;
    else if (e.key === "Enter") { e.preventDefault(); go(sel >= 0 && items[sel] ? items[sel].name : input.value.trim()); }
  });
  ul.addEventListener("mousedown", (e) => {
    const li = e.target.closest("li"); if (!li) return;
    e.preventDefault();
    go(li.dataset.i === "all" ? input.value.trim() : items[+li.dataset.i].name);
  });
  document.addEventListener("click", (e) => { if (!box.contains(e.target)) ul.hidden = true; });
  document.getElementById("search-btn").addEventListener("click", () => go(input.value.trim()));

  // Featured cards: best-rated Indian destination and best-rated one from abroad
  loadDestinations().then(({ list, live }) => {
    data = list;
    if (!live) return;
    const top = (a) => a.slice().sort((x, y) => y.rating - x.rating || x.nameF.localeCompare(y.nameF))[0];
    const ind = top(list.filter((d) => d.countryF === "india")), world = top(list.filter((d) => d.countryF !== "india"));
    const picks = ind && world ? [ind, world] : list.slice().sort((x, y) => y.rating - x.rating).slice(0, 2);
    const cards = document.querySelectorAll(".package-card");
    picks.forEach((d, i) => {
      const c = cards[i]; if (!d || !c) return;
      const img = c.querySelector("img"); img.alt = d.name; setImage(img, d, 500);
      c.querySelector("h4").innerHTML = `${esc(d.name)} <span>${esc(d.country)}</span>`;
      const n = Math.round(d.rating);
      c.querySelector(".package-card-content > div").innerHTML = '<i class="fa-solid fa-star"></i>'.repeat(n) + '<i class="fa-regular fa-star"></i>'.repeat(5 - n);
      c.querySelector("button").dataset.href = "destination.html?q=" + encodeURIComponent(d.name);
    });
  });
})();
