/* =====================================================
   Dhruv Jain — Cybersecurity Portfolio
   Edit the CONFIG and PROJECTS blocks below to make
   this site yours. Everything else can be left alone.
===================================================== */
"use strict";

/* Your email, social links and résumé name live in config.js */

/* ---------- SHOW / HIDE SECTIONS ---------- */
const SHOW = {
    lab: true       // "Try it yourself" section. Set to false to hide it.
};

/* ---------- SKILLS: "My technical toolkit" ----------
   The section stays hidden while this list is empty.
   To add a skill, copy one line, paste it inside the [ ] and edit it:

   { name: "Python", icon: "</>", level: 40, cat: "dev",
     desc: "Short description of what you can do." },

   cat must be one of:  "security"  |  "dev"  |  "systems"
   (you can combine, e.g. "security dev")
   level is a number from 0 to 100.
*/
const SKILLS = [
];

/* ---------- PROJECTS: "Things I've built" ----------
   The section stays hidden while this list is empty.
   To add a project, copy the block below, paste it inside the [ ] and edit it
   (put a comma between blocks):

   {
       title: "My Project",
       status: "COMPLETED",             // COMPLETED, ACTIVE or LEARNING
       description: "One or two sentences about the project.",
       highlights: ["Something you built", "Something you learned"],
       tags: ["Python", "Linux"],       // tags also become the filter buttons above the projects
       link: "https://github.com/dhruvs-07/my-project",
       image: "images/my-project.png"   // optional screenshot (put it in an "images" folder). Leave out for an auto-made banner.
   },
*/
const PROJECTS = [
];


/* =====================================================
   HELPERS
===================================================== */
const $  = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

function store(key, value) {
    try {
        if (value === undefined) return localStorage.getItem(key);
        localStorage.setItem(key, value);
    } catch (e) { /* storage unavailable — ignore */ }
    return null;
}

let toastTimer;
function toast(message) {
    const el = $("#toast");
    el.textContent = message;
    el.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove("show"), 2400);
}

async function copyText(text, label) {
    try {
        await navigator.clipboard.writeText(text);
    } catch (e) {
        const ta = document.createElement("textarea");
        ta.value = text;
        ta.style.cssText = "position:fixed;opacity:0";
        document.body.appendChild(ta);
        ta.select();
        try { document.execCommand("copy"); } catch (err) { /* ignore */ }
        ta.remove();
    }
    toast((label || "Text") + " copied to clipboard");
}

function pad2(n) { return String(n).padStart(2, "0"); }

const esc = t => String(t).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

// Project preview: screenshot if p.image is set, otherwise a generated banner with the project's initials
function thumbArt(p) {
    const initials = String(p.title || "?").split(/\s+/).filter(Boolean).slice(0, 2).map(w => w[0]).join("").toUpperCase();
    return `<div class="thumb-art"><b>${esc(initials)}</b><small>// ${esc((p.tags && p.tags[0]) || "project")}</small></div>`;
}
function thumbInner(p) {
    return p.image ? `<img src="${esc(p.image)}" alt="${esc(p.title)} preview" loading="lazy">` : thumbArt(p);
}
function bindThumbFallback(root, p) {
    const img = $("img", root);
    if (img) img.addEventListener("error", () => { root.classList.remove("has-img"); root.innerHTML = thumbArt(p); });
}


/* =====================================================
   BUILD CONTENT FROM THE LISTS ABOVE + HIDE EMPTY SECTIONS
===================================================== */
(function build() {
    $("#skillsGrid").innerHTML = SKILLS.map(s => `
        <article class="skill-card spot reveal" data-cat="${esc(s.cat || "")}" data-level="${Number(s.level) || 0}">
            <div class="skill-icon">${esc(s.icon || "◈")}</div>
            <h3>${esc(s.name)}</h3>
            <p>${esc(s.desc || "")}</p>
            <div class="skill-meta"><span>Proficiency</span><b class="skill-pct">0%</b></div>
            <div class="skill-bar"><div class="skill-progress"></div></div>
        </article>`).join("");

    const statusLabel = { COMPLETED: "COMPLETED", ACTIVE: "ACTIVE", LEARNING: "LEARNING" };
    $("#projectsGrid").innerHTML = PROJECTS.map((p, i) => `
        <article class="project-card spot reveal" data-tags="${esc((p.tags || []).map(t => t.toLowerCase()).join("|"))}">
            <div class="project-thumb${p.image ? " has-img" : ""}" data-index="${i}" aria-hidden="true">${thumbInner(p)}</div>
            <div class="project-top">
                <span class="project-number">${pad2(i + 1)}</span>
                <span class="project-status">● ${esc(statusLabel[p.status] || p.status || "")}</span>
            </div>
            <h3>${esc(p.title)}</h3>
            <p>${esc(p.description || "")}</p>
            <div class="tags">${(p.tags || []).map(t => `<span class="tag">${esc(t)}</span>`).join("")}</div>
            <a href="#" class="project-link" data-index="${i}">View Project ↗</a>
        </article>`).join("");

    $$("#projectsGrid .project-thumb").forEach((t, i) => bindThumbFallback(t, PROJECTS[i]));

    // Project filter buttons (built from the tags; only shown when there is something to filter)
    const tagMap = new Map();
    PROJECTS.forEach(p => (p.tags || []).forEach(t => { if (!tagMap.has(t.toLowerCase())) tagMap.set(t.toLowerCase(), t); }));
    if (PROJECTS.length >= 2 && tagMap.size >= 2) {
        const box = $("#projectChips");
        box.innerHTML = '<button type="button" class="chip active" data-pfilter="all">All</button>' +
            Array.from(tagMap, ([k, label]) => `<button type="button" class="chip" data-pfilter="${esc(k)}">${esc(label)}</button>`).join("");
        box.hidden = false;
    }

    // Friendly placeholder while a list is still empty
    const emptyCard = (icon, title, text) => `<div class="empty-state reveal"><span aria-hidden="true">${icon}</span><h3>${title}</h3><p>${text}</p></div>`;
    if (!SKILLS.length) {
        $("#skillsGrid").innerHTML = emptyCard("{ }", "Toolkit loading…", "I'm still building my skill set — new skills and tools will appear here soon.");
        $("#skills .chips").hidden = true;
    }
    if (!PROJECTS.length) {
        $("#projectsGrid").innerHTML = emptyCard("</>", "Projects coming soon", "I'm working on my first projects. Check back soon, or say hi in the contact section.");
    }

    // Which sections exist?
    const exists = { skills: true, projects: true, lab: !!SHOW.lab };   // skills & projects always show (with a "coming soon" card while empty)
    Object.keys(exists).forEach(id => {
        $("#" + id).hidden = !exists[id];
        $$('.nav-links a[href="#' + id + '"]').forEach(a => { a.hidden = !exists[id]; });
        $$('[data-needs="' + id + '"]').forEach(el => {
            if (exists[id]) return;
            if (el.classList.contains("button")) el.hidden = true;
            else { el.removeAttribute("href"); el.removeAttribute("data-filter-link"); el.style.pointerEvents = "none"; }
        });
    });

    // Hide skill filters for categories with no skills
    $$("#skills .chip[data-filter]").forEach(c => {
        const f = c.dataset.filter;
        c.hidden = f !== "all" && !SKILLS.some(s => (s.cat || "").split(" ").includes(f));
    });

    // Stats follow the lists; hide a stat that would show 0
    $$(".stat[data-needs-count]").forEach(stat => {
        const n = stat.dataset.needsCount === "skills" ? SKILLS.length : PROJECTS.length;
        stat.hidden = n === 0;
        const num = $("strong", stat);
        num.dataset.count = n;
        num.textContent = pad2(n);
    });

    // Number the visible sections 01, 02, 03 …
    let n = 0;
    $$("main section.section").forEach(sec => {
        if (sec.hidden) return;
        const eb = $(".eyebrow", sec);
        eb.textContent = eb.textContent.replace(/\d\d/, pad2(++n));
    });
})();


/* =====================================================
   TYPING EFFECT
===================================================== */
(function typing() {
    const el = $("#typingText");
    const phrases = ["Cybersecurity Student", "Ethical Hacking Learner", "Python Developer", "Security Enthusiast"];
    if (reduceMotion) { el.textContent = phrases[0]; return; }

    let p = 0, c = 0, deleting = false;
    (function tick() {
        const word = phrases[p];
        c += deleting ? -1 : 1;
        el.textContent = word.slice(0, c);

        let delay = deleting ? 40 : 85;
        if (!deleting && c === word.length) { deleting = true; delay = 1400; }
        else if (deleting && c === 0) { deleting = false; p = (p + 1) % phrases.length; delay = 350; }
        setTimeout(tick, delay);
    })();
})();


/* =====================================================
   NAVIGATION: mobile menu, active link, progress bar, to-top
===================================================== */
(function nav() {
    const button = $("#menuButton");
    const links = $("#navLinks");

    function setOpen(open) {
        links.classList.toggle("open", open);
        button.setAttribute("aria-expanded", String(open));
        button.textContent = open ? "✕" : "☰";
    }
    button.addEventListener("click", () => setOpen(!links.classList.contains("open")));
    $$("a", links).forEach(a => a.addEventListener("click", () => setOpen(false)));
    document.addEventListener("keydown", e => { if (e.key === "Escape") setOpen(false); });

    // Active section highlight
    const navLinks = $$("a", links);
    const sectionObserver = new IntersectionObserver(entries => {
        entries.forEach(entry => {
            if (!entry.isIntersecting) return;
            navLinks.forEach(a => a.classList.toggle("active", a.getAttribute("href") === "#" + entry.target.id));
        });
    }, { rootMargin: "-40% 0px -55% 0px" });
    $$("main section[id]").forEach(s => sectionObserver.observe(s));

    // Scroll progress + back-to-top + timeline fill
    const bar = $("#scrollProgress");
    const toTop = $("#toTop");
    const timeline = $(".timeline");
    let ticking = false;

    function onScroll() {
        const max = document.documentElement.scrollHeight - window.innerHeight;
        bar.style.transform = "scaleX(" + (max > 0 ? window.scrollY / max : 0) + ")";
        toTop.hidden = window.scrollY < 700;

        const rect = timeline.getBoundingClientRect();
        const progress = (window.innerHeight * 0.65 - rect.top) / rect.height;
        timeline.style.setProperty("--fill", Math.max(0, Math.min(1, progress)) * 100 + "%");
        ticking = false;
    }
    window.addEventListener("scroll", () => {
        if (!ticking) { ticking = true; requestAnimationFrame(onScroll); }
    }, { passive: true });
    window.addEventListener("resize", onScroll);
    onScroll();

    toTop.addEventListener("click", () => window.scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" }));
})();


/* =====================================================
   THEME (accent colour)
===================================================== */
(function theme() {
    const swatches = $$(".swatch");
    function apply(name, save) {
        document.documentElement.setAttribute("data-accent", name);
        swatches.forEach(s => {
            const on = s.dataset.accent === name;
            s.classList.toggle("active", on);
            s.setAttribute("aria-pressed", String(on));
        });
        if (save) store("dj-accent", name);
        document.dispatchEvent(new CustomEvent("accentchange"));
    }
    swatches.forEach(s => s.addEventListener("click", () => apply(s.dataset.accent, true)));
    apply(document.documentElement.getAttribute("data-accent") || "green", false);
    window.setAccent = name => { apply(name, true); };
})();


/* =====================================================
   SCROLL REVEAL (+ skill bars + counters)
===================================================== */
(function reveal() {
    // Stagger siblings inside grids
    $$(".skills-grid, .projects-grid, .stats, .timeline").forEach(group => {
        $$(".reveal, .stat", group).forEach((el, i) => el.style.setProperty("--d", i * 0.09 + "s"));
    });

    function animateCount(el) {
        const target = Number(el.dataset.count);
        const pad = Number(el.dataset.pad || 0);
        if (reduceMotion) { el.textContent = String(target).padStart(pad, "0"); return; }
        const start = performance.now(), dur = 1200;
        (function step(now) {
            const t = Math.min(1, (now - start) / dur);
            const eased = 1 - Math.pow(1 - t, 3);
            el.textContent = String(Math.round(target * eased)).padStart(pad, "0");
            if (t < 1) requestAnimationFrame(step);
        })(start);
    }

    function fillSkill(card) {
        const level = Number(card.dataset.level);
        const fill = $(".skill-progress", card);
        const pct = $(".skill-pct", card);
        requestAnimationFrame(() => { fill.style.width = level + "%"; });
        if (reduceMotion) { pct.textContent = level + "%"; return; }
        const start = performance.now();
        (function step(now) {
            const t = Math.min(1, (now - start) / 1300);
            pct.textContent = Math.round(level * (1 - Math.pow(1 - t, 3))) + "%";
            if (t < 1) requestAnimationFrame(step);
        })(start);
    }

    // "Decoding" effect: headings flicker through random characters, then settle on the real text
    function scramble(h) {
        if (!h || reduceMotion) return;
        const walker = document.createTreeWalker(h, NodeFilter.SHOW_TEXT);
        const nodes = [];
        while (walker.nextNode()) nodes.push({ node: walker.currentNode, text: walker.currentNode.nodeValue });
        const total = nodes.reduce((n, o) => n + o.text.length, 0);
        const glyphs = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#$%&@<>/";
        const start = performance.now(), dur = 800;
        (function frame(now) {
            const p = Math.min(1, (now - start) / dur);
            let idx = 0;
            nodes.forEach(o => {
                let out = "";
                for (const ch of o.text) {
                    out += (/[\s.,'’\-]/.test(ch) || idx / total < p) ? ch : glyphs[Math.floor(Math.random() * glyphs.length)];
                    idx++;
                }
                o.node.nodeValue = out;
            });
            if (p < 1) requestAnimationFrame(frame);
            else nodes.forEach(o => { o.node.nodeValue = o.text; });
        })(start);
    }

    const io = new IntersectionObserver(entries => {
        entries.forEach(entry => {
            if (!entry.isIntersecting) return;
            const el = entry.target;
            el.classList.add("visible");
            $$("[data-count]", el).forEach(animateCount);
            if (el.classList.contains("skill-card")) fillSkill(el);
            if (el.classList.contains("section-heading")) scramble($("h2", el));
            io.unobserve(el);
        });
    }, { threshold: 0.12 });

    $$(".reveal").forEach(el => io.observe(el));
})();


/* =====================================================
   CURSOR SPOTLIGHT ON CARDS + SHIELD TILT
===================================================== */
(function pointerEffects() {
    $$(".spot").forEach(card => {
        card.addEventListener("pointermove", e => {
            const r = card.getBoundingClientRect();
            card.style.setProperty("--x", e.clientX - r.left + "px");
            card.style.setProperty("--y", e.clientY - r.top + "px");
        });
    });

    if (reduceMotion) return;
    const zone = $("#heroGraphic");
    const shield = $("#shield");
    zone.addEventListener("pointermove", e => {
        const r = zone.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - 0.5;
        const y = (e.clientY - r.top) / r.height - 0.5;
        shield.style.transform = "rotateY(" + x * 28 + "deg) rotateX(" + -y * 28 + "deg)";
    });
    zone.addEventListener("pointerleave", () => { shield.style.transform = ""; });
})();


/* =====================================================
   ANIMATED NETWORK BACKGROUND
===================================================== */
(function network() {
    const canvas = $("#netCanvas");
    const ctx = canvas.getContext("2d");
    let w, h, dpr, nodes = [], rgb = "0,255,171";
    const mouse = { x: -9999, y: -9999 };
    let running = true;

    let boost = 1;
    const INK = { green: "0,122,85", cyan: "14,116,144", purple: "109,40,217", amber: "180,83,9" };
    function readAccent() {
        const root = document.documentElement;
        const light = root.getAttribute("data-mode") === "light";
        const v = getComputedStyle(root).getPropertyValue("--accent-rgb").trim();
        if (v) rgb = v.replace(/\s/g, "");
        if (light) rgb = INK[root.getAttribute("data-accent")] || INK.green;
        boost = light ? 1.7 : 1;
    }

    function resize() {
        dpr = Math.min(window.devicePixelRatio || 1, 2);
        w = canvas.clientWidth; h = canvas.clientHeight;
        canvas.width = w * dpr; canvas.height = h * dpr;
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        const count = Math.min(80, Math.floor((w * h) / 20000));
        nodes = Array.from({ length: count }, () => ({
            x: Math.random() * w, y: Math.random() * h,
            vx: (Math.random() - 0.5) * 0.35, vy: (Math.random() - 0.5) * 0.35
        }));
        if (reduceMotion) draw();
    }

    function draw() {
        ctx.clearRect(0, 0, w, h);
        for (let i = 0; i < nodes.length; i++) {
            const a = nodes[i];
            if (!reduceMotion) {
                a.x += a.vx; a.y += a.vy;
                if (a.x < 0 || a.x > w) a.vx *= -1;
                if (a.y < 0 || a.y > h) a.vy *= -1;
            }
            ctx.fillStyle = "rgba(" + rgb + "," + 0.5 * boost + ")";
            ctx.beginPath(); ctx.arc(a.x, a.y, 1.4, 0, 6.283); ctx.fill();

            for (let j = i + 1; j < nodes.length; j++) {
                const b = nodes[j], dx = a.x - b.x, dy = a.y - b.y, d = dx * dx + dy * dy;
                if (d < 16900) {
                    ctx.strokeStyle = "rgba(" + rgb + "," + (0.16 * boost * (1 - d / 16900)) + ")";
                    ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
                }
            }
            const mx = a.x - mouse.x, my = a.y - mouse.y, md = mx * mx + my * my;
            if (md < 32400) {
                ctx.strokeStyle = "rgba(" + rgb + "," + (0.45 * boost * (1 - md / 32400)) + ")";
                ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(mouse.x, mouse.y); ctx.stroke();
            }
        }
    }

    function loop() {
        if (running) draw();
        requestAnimationFrame(loop);
    }

    window.addEventListener("pointermove", e => { mouse.x = e.clientX; mouse.y = e.clientY; }, { passive: true });
    window.addEventListener("pointerleave", () => { mouse.x = mouse.y = -9999; });
    window.addEventListener("resize", resize);
    document.addEventListener("visibilitychange", () => { running = !document.hidden; });
    document.addEventListener("accentchange", () => { readAccent(); if (reduceMotion) draw(); });

    readAccent();
    resize();
    if (!reduceMotion) loop();
})();


/* =====================================================
   SKILL FILTER
===================================================== */
(function skillFilter() {
    const chips = $$("#skills .chip[data-filter]");
    const cards = $$(".skill-card");

    function setFilter(name) {
        chips.forEach(c => c.classList.toggle("active", c.dataset.filter === name));
        cards.forEach(card => {
            const match = name === "all" || card.dataset.cat.split(" ").includes(name);
            card.classList.toggle("dimmed", !match);
        });
    }
    chips.forEach(c => c.addEventListener("click", () => setFilter(c.dataset.filter)));
    $$("[data-filter-link]").forEach(a => a.addEventListener("click", () => setFilter(a.dataset.filterLink)));
    window.setSkillFilter = setFilter;
})();


/* =====================================================
   ABOUT: RUN profile.py
===================================================== */
(function runCode() {
    const btn = $("#runCode");
    const out = $("#codeOutput");
    btn.addEventListener("click", () => {
        out.hidden = false;
        out.textContent = "";
        const lines = [
            ">>> student = CyberStudent()",
            ">>> student.mission()",
            "'Build safer systems.'"
        ];
        let i = 0;
        (function next() {
            if (i >= lines.length) return;
            out.textContent += (i ? "\n" : "") + lines[i++];
            setTimeout(next, reduceMotion ? 0 : 450);
        })();
    });
})();


/* =====================================================
   PROJECT VIEWER (native <dialog>)
===================================================== */
(function projects() {
    const dlg = $("#projectModal");
    let current = 0;

    function render(i) {
        current = (i + PROJECTS.length) % PROJECTS.length;
        const p = PROJECTS[current];
        const mt = $("#modalThumb");
        mt.classList.toggle("has-img", !!p.image);
        mt.innerHTML = thumbInner(p);
        bindThumbFallback(mt, p);
        $("#modalEyebrow").textContent = "// PROJECT " + pad2(current + 1) + " / " + pad2(PROJECTS.length);
        $("#modalTitle").textContent = p.title;
        $("#modalStatus").textContent = "● " + p.status;
        $("#modalDesc").textContent = p.description;

        const list = $("#modalList");
        list.replaceChildren(...p.highlights.map(h => Object.assign(document.createElement("li"), { textContent: h })));

        const tags = $("#modalTags");
        tags.replaceChildren(...p.tags.map(t => Object.assign(document.createElement("span"), { className: "tag", textContent: t })));

        const repo = $("#modalRepo");
        const hasLink = p.link && p.link !== "#";
        repo.href = hasLink ? p.link : "#";
        repo.dataset.placeholder = hasLink ? "" : "1";
    }

    function open(i) {
        render(i);
        if (!dlg.open) dlg.showModal();
    }

    $$(".project-link, .project-thumb[data-index]").forEach(a => a.addEventListener("click", e => {
        e.preventDefault();
        open(Number(a.dataset.index));
    }));

    $("#modalRepo").addEventListener("click", e => {
        if (e.currentTarget.dataset.placeholder) {
            e.preventDefault();
            toast("Add this project's URL in PROJECTS inside script.js");
        }
    });

    $("#closeModal").addEventListener("click", () => dlg.close());
    $("#modalPrev").addEventListener("click", () => render(current - 1));
    $("#modalNext").addEventListener("click", () => render(current + 1));
    dlg.addEventListener("click", e => { if (e.target === dlg) dlg.close(); });
    dlg.addEventListener("keydown", e => {
        if (e.key === "ArrowLeft") render(current - 1);
        if (e.key === "ArrowRight") render(current + 1);
    });

    window.openProject = open;
})();


/* =====================================================
   INTERACTIVE TERMINAL
===================================================== */
(function terminal() {
    const out = $("#termOut");
    const input = $("#termInput");
    const body = $("#termBody");
    const history = [];
    let hIndex = 0;

    function print(text, cls) {
        const div = document.createElement("div");
        if (cls) div.className = cls;
        div.textContent = text;
        out.appendChild(div);
        body.scrollTop = body.scrollHeight;
    }
    function printAll(lines, cls) { lines.forEach(l => print(l, cls)); }

    function goto(id) {
        const el = document.getElementById(id);
        if (!el || el.hidden) return false;
        el.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth" });
        return true;
    }

    const files = {
        "about.txt": ["Dhruv Jain — cybersecurity student.", "Learn → Build → Secure."],
        "skills.txt": ["Cybersecurity, Python, Networking, Linux, Web Security, Web Development"],
        "location.txt": ["Ahmedabad, Gujarat, India"]
    };

    const commands = {
        help() {
            printAll([
                "Available commands:",
                "  whoami            who am I?",
                "  status            current status",
                "  skills / projects see what I have so far",
                "  education         learning journey",
                "  contact           how to reach me",
                "  goto <section>    home, about, education, contact",
                "  theme <name>      green | cyan | purple | amber",
                "  mode <m>          light | dark",
                "  resume            download my résumé",
                "  Ctrl+K            command palette (anywhere on the page)",
                "  ls / cat <file>   poke around",
                "  clear             clear the screen"
            ]);
        },
        whoami() { print("cybersecurity_student"); },
        status() { print("● learning • building • securing", "t-ok"); },
        skills() {
            if (!$$(".skill-card").length) return print("Still learning — skills will show up here soon. 🌱", "t-dim");
            $$(".skill-card").forEach(c => {
                const name = $("h3", c).textContent.padEnd(16, " ");
                const lvl = Number(c.dataset.level);
                print(name + "█".repeat(Math.round(lvl / 5)) + "░".repeat(20 - Math.round(lvl / 5)) + " " + lvl + "%");
            });
        },
        projects() {
            if (!PROJECTS.length) return print("No projects yet — I'm still learning. Check back soon! 🌱", "t-dim");
            PROJECTS.forEach((p, i) => print(pad2(i + 1) + "  " + p.title.padEnd(26, " ") + "[" + p.status + "]"));
            print("Type: open <n>", "t-dim");
        },
        open(args) {
            const n = parseInt(args[0], 10);
            if (!PROJECTS.length) return print("No projects to open yet.", "t-dim");
            if (!n || n < 1 || n > PROJECTS.length) return print("usage: open <1-" + PROJECTS.length + ">", "t-err");
            print("opening " + PROJECTS[n - 1].title + "…", "t-ok");
            window.openProject(n - 1);
        },
        education() {
            printAll(["2024 — present   B.E. / Bachelor's — Cybersecurity", "Current focus    Cybersecurity & practical projects"]);
        },
        contact() {
            printAll(["email     " + CONFIG.email, "location  Ahmedabad, Gujarat, India"]);
            print("Tip: goto contact", "t-dim");
        },
        goto(args) {
            const id = (args[0] || "").toLowerCase();
            if (!goto(id === "top" ? "home" : id)) print("unknown section: " + (args[0] || "(none)"), "t-err");
        },
        theme(args) {
            const t = (args[0] || "").toLowerCase();
            if (!["green", "cyan", "purple", "amber"].includes(t)) return print("usage: theme <green|cyan|purple|amber>", "t-err");
            window.setAccent(t);
            print("accent → " + t, "t-ok");
        },
        mode(args) {
            const m = (args[0] || "").toLowerCase();
            if (!["light", "dark"].includes(m)) return print("usage: mode <light|dark>", "t-err");
            window.setMode(m);
            print("mode → " + m, "t-ok");
        },
        resume() { if (!window.downloadResume()) print("No résumé set up yet.", "t-dim"); else print("downloading résumé…", "t-ok"); },
        ls() { print(Object.keys(files).join("   ")); },
        cat(args) {
            const f = files[args[0]];
            if (f) printAll(f); else print("cat: " + (args[0] || "") + ": No such file", "t-err");
        },
        date() { print(new Date().toString()); },
        pwd() { print("/home/dhruv/portfolio"); },
        echo(args) { print(args.join(" ")); },
        clear() { out.replaceChildren(); },
        sudo() { print("dhruv is not in the sudoers file. This incident will be reported. 😉", "t-err"); },
        nmap() { print("Nice try — scanning is only for networks you own or have permission to test.", "t-dim"); },
        exit() { print("There is no escape. Try: goto contact", "t-dim"); }
    };

    function run(raw) {
        const line = raw.trim();
        const echo = document.createElement("div");
        echo.className = "t-cmd";
        const who = document.createElement("span");
        who.className = "terminal-green"; who.textContent = "dhruv@cyberlab";
        echo.append(who, ":~$ " + line);
        out.appendChild(echo);
        if (!line) return;

        history.push(line);
        hIndex = history.length;

        const [cmd, ...args] = line.split(/\s+/);
        const fn = Object.prototype.hasOwnProperty.call(commands, cmd.toLowerCase()) ? commands[cmd.toLowerCase()] : null;
        if (fn) fn(args);
        else print(cmd + ": command not found — try 'help'", "t-err");
        body.scrollTop = body.scrollHeight;
    }

    input.addEventListener("keydown", e => {
        if (e.key === "Enter") {
            e.preventDefault();   // stops the keypress from "clicking" whatever gets focus next (e.g. the modal's close button)
            run(input.value);
            input.value = "";
        } else if (e.key === "ArrowUp") {
            e.preventDefault();
            if (hIndex > 0) input.value = history[--hIndex];
        } else if (e.key === "ArrowDown") {
            e.preventDefault();
            hIndex = Math.min(history.length, hIndex + 1);
            input.value = history[hIndex] || "";
        } else if (e.key === "Tab") {
            e.preventDefault();
            const v = input.value.trim().toLowerCase();
            if (!v || v.includes(" ")) return;
            const hits = Object.keys(commands).filter(c => c.startsWith(v));
            if (hits.length === 1) input.value = hits[0] + " ";
            else if (hits.length > 1) print(hits.join("   "), "t-dim");
        } else if (e.key === "l" && e.ctrlKey) {
            e.preventDefault();
            commands.clear();
        }
    });
    body.addEventListener("click", () => { if (!getSelection().toString()) input.focus({ preventScroll: true }); });

    // Intro (mirrors the original static terminal)
    run("whoami");
    run("status");
    print("Type 'help' to see what else this terminal can do.", "t-dim");
})();


/* =====================================================
   SECURITY LAB  (currently: password strength tool)
   To add another tool: copy a tab button + a panel in index.html, then add its code here.
===================================================== */
(function lab() {
    /* ---------- tabs ---------- */
    const tabs = $$(".lab-tab");
    function selectTab(tab) {
        tabs.forEach(t => {
            const on = t === tab;
            t.classList.toggle("active", on);
            t.setAttribute("aria-selected", String(on));
            t.tabIndex = on ? 0 : -1;
            const panel = document.getElementById(t.getAttribute("aria-controls"));
            panel.hidden = !on;
            panel.classList.toggle("active", on);
        });
    }
    tabs.forEach((t, i) => {
        t.addEventListener("click", () => selectTab(t));
        t.addEventListener("keydown", e => {
            let n = null;
            if (e.key === "ArrowRight") n = tabs[(i + 1) % tabs.length];
            if (e.key === "ArrowLeft") n = tabs[(i - 1 + tabs.length) % tabs.length];
            if (n) { e.preventDefault(); selectTab(n); n.focus(); }
        });
    });

    /* ---------- password strength ---------- */
    const pw = $("#pwInput");
    const COMMON = ["password", "passw0rd", "123456", "12345678", "123456789", "qwerty", "qwertyuiop", "abc123", "letmein", "welcome",
        "admin", "iloveyou", "monkey", "dragon", "football", "baseball", "master", "sunshine", "princess", "login", "starwars",
        "111111", "000000", "1q2w3e", "trustno1", "changeme", "secret", "hello123", "india123", "admin123"];
    const SEQ = ["0123456789", "abcdefghijklmnopqrstuvwxyz", "qwertyuiop", "asdfghjkl", "zxcvbnm"];

    function hasSequence(s) {
        const l = s.toLowerCase();
        for (const seq of SEQ) {
            for (let i = 0; i + 4 <= seq.length; i++) {
                const part = seq.slice(i, i + 4);
                if (l.includes(part) || l.includes([...part].reverse().join(""))) return true;
            }
        }
        return false;
    }

    function humanTime(seconds) {
        if (seconds < 1) return "instantly";
        const units = [["year", 31557600], ["day", 86400], ["hour", 3600], ["minute", 60], ["second", 1]];
        if (seconds > 31557600 * 1e9) return "longer than the age of the universe";
        for (const [name, size] of units) {
            if (seconds >= size) {
                const v = seconds / size;
                const txt = v >= 1e6 ? v.toExponential(1).replace("e+", " × 10^") : Math.floor(v).toLocaleString();
                return txt + " " + name + (Math.floor(v) === 1 ? "" : "s");
            }
        }
        return "instantly";
    }

    function analyse(s) {
        const t = {
            len: s.length >= 12,
            lower: /[a-z]/.test(s),
            upper: /[A-Z]/.test(s),
            digit: /\d/.test(s),
            symbol: /[^A-Za-z0-9]/.test(s)
        };
        const lowered = s.toLowerCase();
        const stripped = lowered.replace(/[^a-z0-9]/g, "");
        const common = COMMON.some(c => stripped === c || (stripped.length <= c.length + 3 && stripped.includes(c)));
        const repeats = /(.)\1{2,}/.test(s) || new Set(s).size <= Math.max(1, s.length / 4);
        t.common = s.length > 0 && !common && !hasSequence(s) && !repeats;

        let pool = 0;
        if (t.lower) pool += 26;
        if (t.upper) pool += 26;
        if (t.digit) pool += 10;
        if (t.symbol) pool += 33;
        let bits = pool ? s.length * Math.log2(pool) : 0;
        if (!t.common && s.length) bits = Math.min(bits, 20) * (common ? 0.5 : 0.75);
        return { t, bits };
    }

    const FILL = $("#pwFill");
    function updatePw() {
        const s = pw.value;
        const { t, bits } = analyse(s);
        const levels = [
            [0, "Start typing…", "#ff5d5d", 0],
            [1, "Very weak", "#ff5d5d", 12],
            [28, "Weak", "#ff9a4d", 30],
            [40, "Fair", "#ffd24d", 52],
            [60, "Strong", "#a6e84d", 76],
            [80, "Excellent", "#00ffab", 100]
        ];
        let lvl = levels[0];
        if (s) { lvl = levels[1]; for (const l of levels) if (bits >= l[0] && l[0] > 0) lvl = l; }
        FILL.style.width = lvl[3] + "%";
        FILL.style.background = lvl[2];
        $("#pwLabel").textContent = lvl[1];
        $("#pwLabel").style.color = s ? lvl[2] : "";
        $("#pwBits").textContent = Math.round(bits) + " bits of entropy";
        $("#pwCrack").textContent = "Estimated offline crack time: " +
            (s ? humanTime(Math.pow(2, bits) / 2 / 1e10) : "—");
        $$("#pwChecks li").forEach(li => li.classList.toggle("ok", !!t[li.dataset.check]));
    }
    pw.addEventListener("input", updatePw);

    $("#pwToggle").addEventListener("click", e => {
        const show = pw.type === "password";
        pw.type = show ? "text" : "password";
        e.currentTarget.textContent = show ? "Hide" : "Show";
        e.currentTarget.setAttribute("aria-pressed", String(show));
    });

    $("#pwGenerate").addEventListener("click", () => {
        const chars = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789!@#$%^&*-_=+";
        const buf = new Uint32Array(18);
        crypto.getRandomValues(buf);
        pw.value = Array.from(buf, n => chars[n % chars.length]).join("");
        pw.type = "text";
        $("#pwToggle").textContent = "Hide";
        updatePw();
        copyText(pw.value, "Generated password");
    });
    updatePw();

})();


/* =====================================================
   CONTACT FORM
===================================================== */
(function contact() {
    $("#emailText").textContent = CONFIG.email;
    $("#copyEmail").addEventListener("click", () => copyText(CONFIG.email, "Email"));

    const form = $("#contactForm");
    const status = $("#formMessage");
    const message = $("#message");
    const count = $("#msgCount");
    message.addEventListener("input", () => { count.textContent = message.value.length; });

    function setError(id, text) {
        const field = document.getElementById(id);
        $('.error[data-for="' + id + '"]').textContent = text;
        field.classList.toggle("invalid", !!text);
        field.setAttribute("aria-invalid", text ? "true" : "false");
        return !text;
    }
    ["name", "email", "message"].forEach(id => document.getElementById(id).addEventListener("input", () => setError(id, "")));

    form.addEventListener("submit", e => {
        e.preventDefault();
        const name = $("#name").value.trim();
        const email = $("#email").value.trim();
        const body = message.value.trim();

        const ok = [
            setError("name", name.length < 2 ? "Please enter your name." : ""),
            setError("email", /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email) ? "" : "Please enter a valid email address."),
            setError("message", body.length < 10 ? "Message should be at least 10 characters." : "")
        ].every(Boolean);
        if (!ok) { status.textContent = ""; return; }

        // This is a static site: there is no server to receive the form,
        // so the message opens in the visitor's email app, addressed to CONFIG.email.
        const subject = "Portfolio message from " + name;
        const mail = "mailto:" + encodeURIComponent(CONFIG.email) +
            "?subject=" + encodeURIComponent(subject) +
            "&body=" + encodeURIComponent(body + "\n\n— " + name + " (" + email + ")");

        status.textContent = "Thanks " + name + "! Opening your email app to send this…";
        toast("Opening your email app");
        window.location.href = mail;
        form.reset();
        count.textContent = "0";
    });
})();


/* =====================================================
   FOOTER: year + social links
===================================================== */
(function footer() {
    $("#year").textContent = new Date().getFullYear();
    $$("[data-social]").forEach(a => {
        const url = CONFIG[a.dataset.social];
        if (url && url !== "#") a.href = url;
        else a.addEventListener("click", e => { e.preventDefault(); toast("Add your " + a.getAttribute("aria-label") + " link in CONFIG (script.js)"); });
    });
})();


/* =====================================================
   LIGHT / DARK MODE
===================================================== */
(function mode() {
    const root = document.documentElement;
    const btn = $("#modeToggle");
    const meta = $('meta[name="theme-color"]');

    function apply(m, save) {
        if (m === "light") root.setAttribute("data-mode", "light"); else root.removeAttribute("data-mode");
        btn.setAttribute("aria-pressed", String(m === "light"));
        btn.setAttribute("aria-label", m === "light" ? "Switch to dark mode" : "Switch to light mode");
        if (meta) meta.setAttribute("content", m === "light" ? "#f3f7f7" : "#050708");
        if (save) store("dj-mode", m);
        document.dispatchEvent(new CustomEvent("accentchange"));
    }
    const current = () => (root.getAttribute("data-mode") === "light" ? "light" : "dark");
    btn.addEventListener("click", () => apply(current() === "light" ? "dark" : "light", true));
    apply(current(), false);

    window.setMode = m => apply(m, true);
    window.toggleMode = () => apply(current() === "light" ? "dark" : "light", true);
})();


/* =====================================================
   SKILLS: RADAR CHART VIEW
===================================================== */
(function radar() {
    const n = SKILLS.length;
    if (n < 3) return;                       // a radar needs at least 3 skills

    const wrap = $("#radarWrap");
    const grid = $("#skillsGrid");
    const section = $("#skills");
    const cx = 220, cy = 220, R = 150;
    const pt = (i, f) => {
        const a = (-90 + (360 * i) / n) * Math.PI / 180;
        return [cx + Math.cos(a) * R * f, cy + Math.sin(a) * R * f];
    };
    const poly = f => SKILLS.map((_, i) => pt(i, f).map(v => v.toFixed(1)).join(",")).join(" ");

    const rings = [0.25, 0.5, 0.75, 1].map(f => `<polygon class="radar-ring" points="${poly(f)}"/>`).join("");
    const axes = SKILLS.map((_, i) => { const [x, y] = pt(i, 1); return `<line class="radar-axis" x1="${cx}" y1="${cy}" x2="${x.toFixed(1)}" y2="${y.toFixed(1)}"/>`; }).join("");
    const labels = SKILLS.map((s, i) => {
        const [x, y] = pt(i, 1.2);
        const c = Math.cos((-90 + (360 * i) / n) * Math.PI / 180), sn = Math.sin((-90 + (360 * i) / n) * Math.PI / 180);
        const anchor = c > 0.25 ? "start" : c < -0.25 ? "end" : "middle";
        const dy = sn > 0.4 ? 10 : sn < -0.4 ? -2 : 4;
        return `<text class="radar-label" data-i="${i}" x="${x.toFixed(1)}" y="${(y + dy).toFixed(1)}" text-anchor="${anchor}">${esc(s.name)}</text>`;
    }).join("");
    const dataPts = SKILLS.map((s, i) => pt(i, Math.max(0, Math.min(100, Number(s.level) || 0)) / 100));
    const dots = dataPts.map(([x, y], i) => `<circle class="radar-dot" data-i="${i}" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="5.5" tabindex="0" aria-label="${esc(SKILLS[i].name)} ${Number(SKILLS[i].level) || 0}%"/>`).join("");

    wrap.innerHTML = `
        <div class="radar-stage">
            <svg class="radar-svg" viewBox="0 0 440 440" role="img" aria-label="Skills radar chart">
                ${rings}${axes}
                <g class="radar-data"><polygon class="radar-poly" points="${dataPts.map(p => p.map(v => v.toFixed(1)).join(",")).join(" ")}"/>${dots}</g>
                ${labels}
            </svg>
            <div class="radar-tip" id="radarTip"></div>
        </div>
        <ul class="radar-legend">${SKILLS.map((s, i) => `<li data-i="${i}"><b>${esc(s.name)}</b><span>${Number(s.level) || 0}%</span><i style="--w:${Number(s.level) || 0}%"></i></li>`).join("")}</ul>`;

    const tip = $("#radarTip", wrap), stage = $(".radar-stage", wrap);
    function highlight(i) {
        $$("[data-i]", wrap).forEach(el => el.classList.toggle("on", i !== null && Number(el.dataset.i) === i));
        if (i === null) return tip.classList.remove("show");
        const dot = $(`.radar-dot[data-i="${i}"]`, wrap).getBoundingClientRect(), st = stage.getBoundingClientRect();
        tip.innerHTML = `${esc(SKILLS[i].name)} <b>${Number(SKILLS[i].level) || 0}%</b>`;
        tip.style.left = dot.left - st.left + dot.width / 2 + "px";
        tip.style.top = dot.top - st.top + "px";
        tip.classList.add("show");
    }
    $$("[data-i]", wrap).forEach(el => {
        const i = Number(el.dataset.i);
        el.addEventListener("pointerenter", () => highlight(i));
        el.addEventListener("pointerleave", () => highlight(null));
        el.addEventListener("focus", () => highlight(i));
        el.addEventListener("blur", () => highlight(null));
    });

    const toggle = $("#skillView");
    toggle.hidden = false;
    function setView(v) {
        const isRadar = v === "radar";
        $$(".view-btn", toggle).forEach(b => {
            const on = b.dataset.view === v;
            b.classList.toggle("active", on);
            b.setAttribute("aria-pressed", String(on));
        });
        section.classList.toggle("radar-mode", isRadar);
        grid.hidden = isRadar;
        wrap.hidden = !isRadar;
        wrap.classList.remove("in");
        if (isRadar) requestAnimationFrame(() => requestAnimationFrame(() => wrap.classList.add("in")));
    }
    $$(".view-btn", toggle).forEach(b => b.addEventListener("click", () => setView(b.dataset.view)));
    window.setSkillView = setView;
})();


/* =====================================================
   PROJECTS: FILTER BY TAG
===================================================== */
(function projectFilter() {
    const box = $("#projectChips");
    if (box.hidden) return;
    const chips = $$(".chip", box);
    const cards = $$(".project-card");
    function setFilter(key) {
        chips.forEach(c => c.classList.toggle("active", c.dataset.pfilter === key));
        cards.forEach(card => {
            const match = key === "all" || card.dataset.tags.split("|").includes(key);
            card.classList.toggle("is-hidden", !match);
        });
    }
    chips.forEach(c => c.addEventListener("click", () => setFilter(c.dataset.pfilter)));
})();


/* =====================================================
   RÉSUMÉ BUTTON
===================================================== */
(function resume() {
    const btn = $("#resumeBtn");
    if (!CONFIG.resume) { btn.hidden = true; window.downloadResume = () => false; return; }
    btn.setAttribute("href", CONFIG.resume);

    const missing = () => toast("Résumé not uploaded yet — add " + CONFIG.resume + " next to index.html");
    btn.addEventListener("click", e => {
        // On a live site, check the file exists first so visitors never see a 404 page
        if (!/^https?:$/.test(location.protocol)) return;
        e.preventDefault();
        fetch(CONFIG.resume, { method: "HEAD" }).then(r => {
            if (!r.ok) return missing();
            const a = document.createElement("a");
            a.href = CONFIG.resume; a.download = "";
            document.body.appendChild(a); a.click(); a.remove();
        }).catch(missing);
    });
    window.downloadResume = () => { btn.click(); return true; };
})();


/* =====================================================
   COMMAND PALETTE  (Ctrl/⌘ + K, or "/")
===================================================== */
(function palette() {
    const dlg = $("#palette"), input = $("#paletteInput"), list = $("#paletteList");
    let items = [], shown = [], active = 0;

    function buildItems() {
        const out = [];
        [["home", "Home"], ["about", "About"], ["skills", "Skills"], ["projects", "Projects"], ["lab", "Security Lab"], ["education", "Education"], ["contact", "Contact"]]
            .forEach(([id, name]) => {
                const el = document.getElementById(id);
                if (el && !el.hidden) out.push({ group: "Go to", label: name, hint: "#" + id, run: () => el.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth" }) });
            });
        out.push({ group: "Go to", label: "Certificates", hint: "certificates.html", run: () => { location.href = "certificates.html"; } });
        PROJECTS.forEach((p, i) => out.push({ group: "Projects", label: p.title, hint: p.status || "open", run: () => window.openProject(i) }));
        out.push({ group: "Actions", label: "Toggle light / dark mode", hint: "theme", run: () => window.toggleMode() });
        ["green", "cyan", "purple", "amber"].forEach(c => out.push({ group: "Actions", label: "Accent colour: " + c, hint: "theme", run: () => window.setAccent(c) }));
        if (CONFIG.resume) out.push({ group: "Actions", label: "Download résumé", hint: "pdf", run: () => window.downloadResume() });
        out.push({ group: "Actions", label: "Copy email address", hint: CONFIG.email, run: () => copyText(CONFIG.email, "Email") });
        out.push({ group: "Actions", label: "Send me an email", hint: "mailto", run: () => { location.href = "mailto:" + CONFIG.email; } });
        [["github", "GitHub"], ["linkedin", "LinkedIn"], ["instagram", "Instagram"]].forEach(([k, name]) => {
            if (CONFIG[k] && CONFIG[k] !== "#") out.push({ group: "Links", label: "Open " + name, hint: "↗", run: () => window.open(CONFIG[k], "_blank", "noopener") });
        });
        return out;
    }

    function render() {
        const q = input.value.trim().toLowerCase().split(/\s+/).filter(Boolean);
        shown = items.filter(it => q.every(t => (it.group + " " + it.label + " " + it.hint).toLowerCase().includes(t)));
        active = Math.min(active, Math.max(0, shown.length - 1));
        if (!shown.length) {
            list.innerHTML = '<li class="palette-empty" role="presentation">No matches — try “projects”, “mode” or “resume”.</li>';
            return;
        }
        let html = "", lastGroup = "";
        shown.forEach((it, i) => {
            if (it.group !== lastGroup) { html += `<li class="palette-group" role="presentation">${esc(it.group)}</li>`; lastGroup = it.group; }
            html += `<li class="palette-item${i === active ? " active" : ""}" id="pi-${i}" role="option" aria-selected="${i === active}" data-i="${i}">${esc(it.label)}<small>${esc(it.hint)}</small></li>`;
        });
        list.innerHTML = html;
        input.setAttribute("aria-activedescendant", "pi-" + active);
        const cur = $(".palette-item.active", list);
        if (cur) cur.scrollIntoView({ block: "nearest" });
    }

    function open() {
        if (dlg.open) return;
        items = buildItems(); active = 0; input.value = "";
        render();
        dlg.showModal();
        input.focus();
    }
    function runItem(it) {
        if (!it) return;
        dlg.close();
        setTimeout(it.run, 80);
    }

    input.addEventListener("input", () => { active = 0; render(); });
    input.addEventListener("keydown", e => {
        if (e.key === "ArrowDown") { e.preventDefault(); active = (active + 1) % Math.max(1, shown.length); render(); }
        else if (e.key === "ArrowUp") { e.preventDefault(); active = (active - 1 + shown.length) % Math.max(1, shown.length); render(); }
        else if (e.key === "Enter") { e.preventDefault(); runItem(shown[active]); }
    });
    list.addEventListener("click", e => { const li = e.target.closest(".palette-item"); if (li) runItem(shown[Number(li.dataset.i)]); });
    list.addEventListener("pointermove", e => {
        const li = e.target.closest(".palette-item");
        if (li && Number(li.dataset.i) !== active) { active = Number(li.dataset.i); $$(".palette-item", list).forEach((el, i) => { el.classList.toggle("active", i === active); el.setAttribute("aria-selected", String(i === active)); }); }
    });
    dlg.addEventListener("click", e => { if (e.target === dlg) dlg.close(); });

    document.addEventListener("keydown", e => {
        const typing = /^(INPUT|TEXTAREA)$/.test(document.activeElement.tagName) || document.activeElement.isContentEditable;
        if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
            e.preventDefault();
            dlg.open ? dlg.close() : open();
        } else if (e.key === "/" && !typing && !dlg.open && !$("#projectModal").open) {
            e.preventDefault();
            open();
        }
    });
})();
