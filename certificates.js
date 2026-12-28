/* =====================================================
   CERTIFICATES PAGE
   Add your certificates to the list below. The page shows
   a friendly "coming soon" message while the list is empty.

   To add one, copy this block, paste it inside the [ ] below
   (put a comma between blocks) and edit it:

   {
       title: "Certified Ethical Hacker (Course)",
       issuer: "Coursera",                       // also becomes a filter button
       date: "March 2026",
       credentialId: "ABC123XYZ",                // optional
       link: "https://example.com/verify/ABC123XYZ",   // optional "Verify credential" link
       image: "images/certificates/ceh.png",     // picture of the certificate (png / jpg / webp)
       file: "certificates/ceh.pdf"              // optional PDF version
   },

   Where to put the files:
     images/certificates/   <- certificate pictures
     certificates/          <- certificate PDFs
   (create these folders next to index.html)
===================================================== */
"use strict";

const CERTIFICATES = [
];


/* ---------------------------------------------------- */
const $  = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const esc = t => String(t).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const store = (k, v) => { try { localStorage.setItem(k, v); } catch (e) { /* ignore */ } };

let toastTimer;
function toast(msg) {
    const el = $("#toast");
    el.textContent = msg; el.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove("show"), 2400);
}

/* ---------- accent + light/dark (same settings as the main page) ---------- */
(function theme() {
    const root = document.documentElement;
    const swatches = $$(".swatch"), modeBtn = $("#modeToggle"), meta = $('meta[name="theme-color"]');
    function setAccent(name) {
        root.setAttribute("data-accent", name);
        swatches.forEach(s => { const on = s.dataset.accent === name; s.classList.toggle("active", on); s.setAttribute("aria-pressed", String(on)); });
    }
    function setMode(m) {
        if (m === "light") root.setAttribute("data-mode", "light"); else root.removeAttribute("data-mode");
        modeBtn.setAttribute("aria-pressed", String(m === "light"));
        modeBtn.setAttribute("aria-label", m === "light" ? "Switch to dark mode" : "Switch to light mode");
        if (meta) meta.setAttribute("content", m === "light" ? "#f3f7f7" : "#050708");
    }
    swatches.forEach(s => s.addEventListener("click", () => { setAccent(s.dataset.accent); store("dj-accent", s.dataset.accent); }));
    modeBtn.addEventListener("click", () => {
        const next = root.getAttribute("data-mode") === "light" ? "dark" : "light";
        setMode(next); store("dj-mode", next);
    });
    setAccent(root.getAttribute("data-accent") || "green");
    setMode(root.getAttribute("data-mode") === "light" ? "light" : "dark");
})();

/* ---------- mobile menu ---------- */
(function menu() {
    const btn = $("#menuButton"), links = $("#navLinks");
    const set = open => { links.classList.toggle("open", open); btn.setAttribute("aria-expanded", String(open)); btn.textContent = open ? "✕" : "☰"; };
    btn.addEventListener("click", () => set(!links.classList.contains("open")));
    document.addEventListener("keydown", e => { if (e.key === "Escape") set(false); });
})();

/* ---------- footer ---------- */
(function footer() {
    $("#year").textContent = new Date().getFullYear();
    $$("[data-social]").forEach(a => {
        const url = CONFIG[a.dataset.social];
        if (url && url !== "#") a.href = url;
        else a.addEventListener("click", e => { e.preventDefault(); toast("Add your " + a.getAttribute("aria-label") + " link in config.js"); });
    });
})();

/* ---------- certificates ---------- */
(function certificates() {
    const grid = $("#certGrid"), chipsBox = $("#certChips"), count = $("#certCount");
    const dlg = $("#certModal");
    let current = 0;

    const art = c => {
        const initials = String(c.issuer || c.title || "?").split(/\s+/).filter(Boolean).slice(0, 2).map(w => w[0]).join("").toUpperCase();
        return `<div class="cert-art"><div><b>${esc(initials)}</b><small>// certificate</small></div></div>`;
    };
    const preview = c => c.image ? `<img src="${esc(c.image)}" alt="${esc(c.title)} certificate" loading="lazy">` : art(c);
    const meta = c => [c.date, c.credentialId ? "ID: " + c.credentialId : ""].filter(Boolean).join("  ·  ");

    if (!CERTIFICATES.length) {
        count.textContent = "";
        grid.innerHTML = `<div class="empty-state"><span aria-hidden="true">✓</span><h3>Certificates coming soon</h3>
            <p>I'm still collecting credentials on my cybersecurity journey. Check back soon!</p></div>`;
        return;
    }
    count.textContent = CERTIFICATES.length + (CERTIFICATES.length === 1 ? " certificate" : " certificates");

    grid.innerHTML = CERTIFICATES.map((c, i) => `
        <article class="cert-card reveal" data-issuer="${esc((c.issuer || "").toLowerCase())}" style="--d:${(i % 6) * 0.08}s">
            <div class="cert-preview" data-index="${i}" aria-hidden="true">${preview(c)}</div>
            <div class="cert-body">
                <span class="cert-issuer">${esc(c.issuer || "Certificate")}</span>
                <h3>${esc(c.title)}</h3>
                <span class="cert-meta">${esc(meta(c))}</span>
                <div class="cert-actions"><button type="button" data-index="${i}">View certificate ↗</button></div>
            </div>
        </article>`).join("");

    // broken image -> generated badge
    $$(".cert-preview img", grid).forEach(img => img.addEventListener("error", () => {
        const i = Number(img.closest(".cert-preview").dataset.index);
        img.closest(".cert-preview").innerHTML = art(CERTIFICATES[i]);
    }));

    // filter buttons by issuer
    const issuers = new Map();
    CERTIFICATES.forEach(c => { if (c.issuer && !issuers.has(c.issuer.toLowerCase())) issuers.set(c.issuer.toLowerCase(), c.issuer); });
    if (issuers.size >= 2) {
        chipsBox.innerHTML = '<button type="button" class="chip active" data-f="all">All</button>' +
            Array.from(issuers, ([k, v]) => `<button type="button" class="chip" data-f="${esc(k)}">${esc(v)}</button>`).join("");
        chipsBox.hidden = false;
        $$(".chip", chipsBox).forEach(ch => ch.addEventListener("click", () => {
            $$(".chip", chipsBox).forEach(x => x.classList.toggle("active", x === ch));
            $$(".cert-card", grid).forEach(card => card.classList.toggle("is-hidden", ch.dataset.f !== "all" && card.dataset.issuer !== ch.dataset.f));
        }));
    }

    // viewer
    function render(i) {
        current = (i + CERTIFICATES.length) % CERTIFICATES.length;
        const c = CERTIFICATES[current];
        $("#certModalIssuer").textContent = "// " + (c.issuer || "CERTIFICATE").toUpperCase();
        $("#certModalTitle").textContent = c.title;
        $("#certModalMeta").textContent = meta(c);
        const box = $("#certModalImg");
        box.innerHTML = preview(c);
        const img = $("img", box);
        if (img) img.addEventListener("error", () => { box.innerHTML = art(c); });
        const pdf = $("#certPdf"), ver = $("#certVerify");
        pdf.hidden = !c.file; if (c.file) pdf.href = c.file;
        ver.hidden = !c.link; if (c.link) ver.href = c.link;
    }
    function open(i) { render(i); if (!dlg.open) dlg.showModal(); }
    grid.addEventListener("click", e => {
        const t = e.target.closest("[data-index]");
        if (t) open(Number(t.dataset.index));
    });
    $("#certClose").addEventListener("click", () => dlg.close());
    $("#certPrev").addEventListener("click", () => render(current - 1));
    $("#certNext").addEventListener("click", () => render(current + 1));
    dlg.addEventListener("click", e => { if (e.target === dlg) dlg.close(); });
    dlg.addEventListener("keydown", e => {
        if (e.key === "ArrowLeft") render(current - 1);
        if (e.key === "ArrowRight") render(current + 1);
    });
})();

/* ---------- scroll reveal ---------- */
(function reveal() {
    const io = new IntersectionObserver(entries => entries.forEach(en => {
        if (en.isIntersecting) { en.target.classList.add("visible"); io.unobserve(en.target); }
    }), { threshold: 0.1 });
    $$(".reveal").forEach(el => io.observe(el));
})();
