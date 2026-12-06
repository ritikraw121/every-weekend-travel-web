/* Shared by every page: toast messages, login state, mobile menu, scroll reveal */
const body = document.body;

function displayMessage(str, type) {
  const msgCard = document.createElement("div");
  msgCard.innerText = str;
  msgCard.classList.add("msg-card");
  if (type === "success") msgCard.classList.add("success");
  else if (type === "warning") msgCard.classList.add("warning");
  body.append(msgCard);
  setTimeout(() => msgCard.remove(), 2900);
}

// Footer "Get Started" box
const cta = document.getElementById("cta");
if (cta) {
  cta.addEventListener("click", () => {
    const input = cta.parentElement.querySelector("input");
    if (input && !input.value.includes("@")) {
      displayMessage("Please enter a valid email", "warning");
      return;
    }
    if (input) input.value = "";
    displayMessage("Thanks! We'll keep you posted.", "success");
  });
}

// Mobile menu: built from the desktop nav so every page gets one
(function buildMobileMenu() {
  const nav = document.querySelector("header nav");
  const ul = nav && nav.querySelector(":scope > ul");
  if (!nav || !ul || nav.querySelector(".responsive-nav")) return;
  const wrap = document.createElement("div");
  wrap.className = "responsive-nav";
  wrap.innerHTML =
    '<i class="fa-solid fa-bars" role="button" tabindex="0" aria-label="Open menu" style="color:var(--white-light)"></i><div class="responsive-nav-content"></div>';
  const box = wrap.querySelector(".responsive-nav-content");
  box.append(ul.cloneNode(true));
  const lc = nav.querySelector(":scope > .login-container");
  if (lc) box.append(lc.cloneNode(true));
  nav.append(wrap);
  const bars = wrap.querySelector(".fa-bars");
  const toggle = () => box.classList.toggle("responsive-nav-active");
  bars.addEventListener("click", toggle);
  bars.addEventListener("keydown", (e) => { if (e.key === "Enter") toggle(); });
})();

// Login state (works for desktop and mobile copies of the header)
const userId = localStorage.getItem("userId");
document.querySelectorAll(".login-container").forEach((c) => {
  const link = c.querySelector(".login-link");
  const out = c.querySelector(".logout-link");
  if (userId !== null && link && out) {
    link.style.display = "none";
    out.parentElement.style.display = "flex";
    out.parentElement.style.alignItems = "center";
  }
});
document.querySelectorAll(".logout-link").forEach((b) =>
  b.addEventListener("click", () => {
    localStorage.removeItem("userId");
    localStorage.removeItem("isAdmin");
  })
);

// Scroll reveal (low threshold so tall sections on phones still appear)
const fadeSections = document.querySelectorAll(".fade-in");
if ("IntersectionObserver" in window) {
  const observer = new IntersectionObserver(
    (entries) => entries.forEach((e) => {
      if (e.isIntersecting) { e.target.classList.add("visible"); observer.unobserve(e.target); }
    }),
    { threshold: 0.05 }
  );
  fadeSections.forEach((s) => observer.observe(s));
} else {
  fadeSections.forEach((s) => s.classList.add("visible"));
}
