{
  const $ = id => document.getElementById(id);
  const body = document.body, desk = $("desk"), win = $("win"), pet = $("pet"), hand = $("hand"), said = $("said");
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let run = 0; // a newer demo ends the older one

  const form = `<header>Join the book club</header><div class="in"><div class="f">Name<b id="d-name"></b></div><div class="f">City<b id="d-city"></b></div><span class="ok" id="d-ok">Save</span></div>`;
  const note = name => `<header>${name}</header><div class="in"><pre id="d-text"></pre></div>`;
  const DEMOS = [
    { ask: "Fill in my name and city", show: form, steps: [["type", "d-name", "Maria Lopez"], ["type", "d-city", "Austin"], ["press", "d-ok", "Saved"]], done: "All filled in and saved." },
    { ask: "Make a shopping list", show: note("shopping.txt"), steps: [["type", "d-text", "milk\neggs\nbread"]], done: "Saved as shopping.txt." },
    { ask: "How tall is the Burj Khalifa?", show: note("Your notes"), steps: [["think", "Looking it up"]], done: "829.8 metres, with its antenna. Source: Wikipedia" },
    { ask: "Open budget 2026", show: note("Your files").replace("></pre>", ">Nothing open yet.</pre>"), steps: [["fetch"]], done: "Here is budget 2026.pdf." },
  ];

  const who = () => body.dataset.pet;
  const art = pose => `img/${who() === "dog" ? "dog" : "cat"}-${pose}.webp`;
  const mood = m => { pet.src = art(m); pet.classList.toggle("wide", m === "fetch"); };
  const wait = (ms, id) => new Promise((ok, no) => setTimeout(() => id === run ? ok() : no("newer"), ms));

  function point(el) {
    // The paw points with its toes, 15 and 13 dots from its own corner on an 88 wide picture of 88.
    const d = desk.getBoundingClientRect(), r = el.getBoundingClientRect();
    hand.style.transform = `translate(${r.left - d.left + Math.min(r.width * .5, 90) - 30}px, ${r.top - d.top + Math.min(r.height * .6, 40) - 26}px)`;
    hand.style.opacity = 1;
  }

  async function play(n) {
    const id = ++run, d = DEMOS[n];
    document.querySelectorAll("#tries button").forEach((b, i) => b.setAttribute("aria-pressed", i === n));
    win.innerHTML = d.show;
    hand.style.opacity = 0;
    const p = pet.getBoundingClientRect(), k = desk.getBoundingClientRect();
    hand.style.transform = `translate(${p.left - k.left + 40}px, ${p.top - k.top + 20}px)`;
    said.textContent = d.ask;
    mood("listen");
    try {
      await wait(900, id);
      mood("work");
      for (const [what, a, b] of d.steps) {
        if (what === "think") { mood("think"); said.textContent = a + "\u2026"; await wait(1800, id); continue; }
        if (what === "fetch") { mood("fetch"); said.textContent = "Fetching budget 2026.pdf\u2026"; await wait(2000, id); continue; }
        const el = $(a);
        point(el);
        await wait(still ? 150 : 850, id);
        if (what === "press") { el.textContent = b; el.classList.add("hit"); await wait(500, id); continue; }
        for (let i = 1; i <= b.length; i++) { el.textContent = b.slice(0, i); await wait(still ? 0 : 45, id); }
        await wait(250, id);
      }
      if (n === 2) $("d-text").textContent = "The Burj Khalifa is 829.8 metres tall, antenna included.";
      if (n === 3) $("d-text").textContent = "budget 2026.pdf";
      said.textContent = d.done;
      mood("happy");
      hand.style.opacity = 0;
    } catch (e) { if (e !== "newer") throw e; }
  }

  DEMOS.forEach((d, i) => { const b = document.createElement("button"); b.type = "button"; b.id = "try-" + i; b.textContent = d.ask; b.onclick = () => play(i); $("tries").append(b); });

  function dress() {
    const w = who();
    hand.src = w === "none" ? "img/arrow.webp" : art("paw");
    document.querySelectorAll("[data-img]").forEach(i => { i.src = i.dataset.img === "paw" && w === "none" ? "img/arrow.webp" : art(i.dataset.img); });
    pet.alt = w === "dog" ? "The dog, sitting on nano's bar" : "The cat, sitting on nano's bar";
    document.querySelector("h1").textContent = w === "none" ? "Say it, and nano clicks it." : `Say it, and your ${w} clicks it.`;
  }
  document.querySelectorAll("[name=pet]").forEach(r => r.onchange = () => { body.dataset.pet = r.value; dress(); play(Math.max(0, [...document.querySelectorAll("#tries button")].findIndex(b => b.getAttribute("aria-pressed") === "true"))); });
  const first = document.querySelector("[name=pet]:checked"); // some browsers remember the choice after a reload
  if (first) body.dataset.pet = first.value;
  dress();

  // Links come from links.js. A missing one says so, instead of leading nowhere.
  const ok = u => /^https:\/\//.test(u || "");
  const missing = [];
  document.querySelectorAll("[data-link]").forEach(a => { const u = LINKS[a.dataset.link]; if (ok(u)) a.href = u; else missing.push(a.dataset.link); });
  if (missing.length) {
    $("soon").hidden = false;
    $("soon").textContent = missing.includes("buy") && missing.includes("trial") ? "The download and the checkout open soon." : missing.includes("buy") ? "The checkout opens soon. You can already try it for free." : "The download opens soon.";
  }
  if (LINKS.contact) { const a = document.createElement("a"); a.href = LINKS.contact.includes("@") ? "mailto:" + LINKS.contact : LINKS.contact; a.textContent = "Need help? Get in touch."; $("contact").append(a); }

  play(0);
}
