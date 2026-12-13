/* Bloomora storefront: catalogue, quick view, bag and WhatsApp checkout. */
(() => {
  "use strict";

  const { shop, categories, products } = window.BLOOMORA;
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
  const byId = Object.fromEntries(products.map((p) => [p.id, p]));
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const priceText = (p) =>
    p.price == null ? "Price on request" : new Intl.NumberFormat("en-US", { style: "currency", currency: shop.currency }).format(p.price);
  const waLink = (text) => `https://wa.me/${shop.whatsapp}?text=${encodeURIComponent(text)}`;

  /* ---------- storage (safe) ---------- */
  const store = {
    get(key, fallback) {
      try { const v = localStorage.getItem(key); return v ? JSON.parse(v) : fallback; } catch { return fallback; }
    },
    set(key, value) {
      try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* private mode: keep in memory */ }
    },
  };

  /* ---------- bracelet illustrations ---------- */
  let artId = 0;
  function swatch(p, option) {
    const sw = p.options?.swatches;
    return (sw && (sw[option] || sw[p.options.values[0]])) || "#d4007f";
  }

  function braceletArt(p, option, personal) {
    const id = `g${++artId}`;
    const color = swatch(p, option);
    const cx = 200, cy = 200, rx = 120, ry = 92;
    const ring = (n, fn) => Array.from({ length: n }, (_, i) => {
      const a = (i / n) * Math.PI * 2 - Math.PI / 2;
      return fn(cx + Math.cos(a) * rx, cy + Math.sin(a) * ry, i, a);
    }).join("");
    let body = "";
    const style = p.beads?.style;

    if (style === "cord") {
      body = `
        <ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="none" stroke="${color}" stroke-width="16"/>
        <ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="none" stroke="rgba(255,255,255,.35)" stroke-width="16" stroke-dasharray="6 10"/>
        <ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="none" stroke="rgba(0,0,0,.18)" stroke-width="2" stroke-dasharray="2 14" transform="rotate(4 ${cx} ${cy})"/>
        <rect x="${cx - 22}" y="${cy + ry - 16}" width="44" height="32" rx="9" fill="${color}" stroke="rgba(0,0,0,.2)" stroke-width="2"/>
        <path d="M${cx - 14} ${cy + ry - 8}h28M${cx - 14} ${cy + ry}h28M${cx - 14} ${cy + ry + 8}h28" stroke="rgba(255,255,255,.4)" stroke-width="2"/>
        <path d="M${cx - 6} ${cy + ry + 16}l-8 40M${cx + 6} ${cy + ry + 16}l8 40" stroke="${color}" stroke-width="6" stroke-linecap="round"/>
        <circle cx="${cx - 14}" cy="${cy + ry + 58}" r="7" fill="${color}"/><circle cx="${cx + 14}" cy="${cy + ry + 58}" r="7" fill="${color}"/>`;
    } else if (style === "beads") {
      body = ring(22, (x, y) => `<circle cx="${x}" cy="${y}" r="15" fill="url(#${id})"/>`);
    } else if (style === "pearl") {
      body = ring(30, (x, y) => `<circle cx="${x}" cy="${y}" r="10" fill="url(#${id}p)"/>`) + `
        <path d="M${cx} ${cy + ry + 8}v16" stroke="#c9a24a" stroke-width="3"/>
        <g transform="translate(${cx} ${cy + ry + 44})">
          <circle r="22" fill="${color}" stroke="${color === "#ffffff" ? "#f1dbe7" : "rgba(0,0,0,.08)"}" stroke-width="2"/>
          <path d="M-10 2a10 10 0 1 1 14 8M-4 0a5 5 0 1 1 7 4" fill="none" stroke="${color === "#ffffff" ? "#d4007f" : "rgba(255,255,255,.75)"}" stroke-width="2.4" stroke-linecap="round"/>
        </g>`;
    } else if (style === "crystal") {
      body = ring(24, (x, y, i, a) =>
        `<rect x="${x - 10}" y="${y - 10}" width="20" height="20" rx="3" transform="rotate(${45 + (a * 180) / Math.PI} ${x} ${y})" fill="url(#${id})" stroke="rgba(255,255,255,.8)" stroke-width="1.5"/>`);
    } else if (style === "letters") {
      const word = (personal || "NAME").toUpperCase().replace(/[^A-Z0-9♥ ]/g, "").slice(0, 10) || "NAME";
      const letters = [...word];
      const n = 30, gap = letters.length;
      const start = Math.round(n / 2 - gap / 2); // centred at the bottom of the ring
      body = ring(n, (x, y, i) => {
        const li = i - start;
        if (li >= 0 && li < letters.length) {
          // the ring runs right-to-left along the bottom, so place letters in reverse to read left-to-right
          return `<g transform="translate(${x} ${y})"><rect x="-12" y="-12" width="24" height="24" rx="5" fill="#fff" stroke="#e5d5df" stroke-width="1.5"/><text y="6" text-anchor="middle" font-family="Outfit, sans-serif" font-weight="700" font-size="15" fill="#1f1a24">${esc(letters[gap - 1 - li])}</text></g>`;
        }
        return `<circle cx="${x}" cy="${y}" r="7.5" fill="${color}" stroke="${color === "#ffffff" ? "#e5d5df" : "none"}"/>`;
      });
    }

    return `<svg viewBox="0 0 400 400" role="img" aria-label="${esc(p.name)} illustration" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <radialGradient id="${id}" cx="35%" cy="30%" r="75%"><stop offset="0" stop-color="#fff" stop-opacity=".75"/><stop offset=".35" stop-color="${color}"/><stop offset="1" stop-color="${color}" stop-opacity=".85"/></radialGradient>
        <radialGradient id="${id}p" cx="35%" cy="30%" r="75%"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#eadfe4"/></radialGradient>
        <radialGradient id="${id}bg" cx="50%" cy="45%" r="60%"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#fde4f1"/></radialGradient>
      </defs>
      <rect width="400" height="400" fill="url(#${id}bg)"/>
      <ellipse cx="200" cy="330" rx="130" ry="14" fill="rgba(31,26,36,.06)"/>
      ${body}
    </svg>`;
  }

  function media(p, option, personal) {
    return p.image
      ? `<img src="${esc(p.image)}" alt="${esc(p.name)}: ${esc(p.tagline)}" loading="lazy" />`
      : braceletArt(p, option, personal);
  }

  /* ---------- cart ---------- */
  let cart = store.get("bloomora-cart", []).filter((l) => byId[l.id]);
  const lineKey = (id, option, personal) => [id, option || "", (personal || "").trim().toLowerCase()].join("|");
  const cartCount = () => cart.reduce((n, l) => n + l.qty, 0);

  function saveCart() {
    store.set("bloomora-cart", cart);
    renderCartUI();
  }

  function addToCart(id, { option, personal, qty = 1 } = {}) {
    const p = byId[id];
    option = option || p.options?.values[0] || "";
    personal = (personal || "").trim();
    const key = lineKey(id, option, personal);
    const existing = cart.find((l) => l.key === key);
    if (existing) existing.qty = Math.min(99, existing.qty + qty);
    else cart.push({ key, id, option, personal, qty });
    saveCart();
    const btn = $(".bag-btn");
    btn.classList.remove("bump"); void btn.offsetWidth; btn.classList.add("bump");
  }

  function lineDetails(l) {
    const p = byId[l.id];
    const parts = [];
    if (l.option && p.options) parts.push(`${p.options.label}: ${l.option}`);
    if (l.personal && p.personalize) parts.push(`${p.personalize.label}: ${l.personal}`);
    return parts;
  }

  /* ---------- toast ---------- */
  const toastEl = $("[data-toast]");
  let toastTimer;
  function toast(msg, withBag = true) {
    toastEl.innerHTML = `<span>${esc(msg)}</span>${withBag ? '<button type="button" data-toast-bag>View bag</button>' : ""}`;
    toastEl.hidden = false;
    toastEl.style.animation = "none"; void toastEl.offsetWidth; toastEl.style.animation = "";
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => (toastEl.hidden = true), 2600);
  }
  toastEl.addEventListener("click", (e) => {
    if (e.target.closest("[data-toast-bag]")) { toastEl.hidden = true; openBag(1); }
  });

  /* ---------- tabs + grid ---------- */
  const tabsEl = $("[data-tabs]");
  const pill = $("[data-tabs-pill]");
  const grid = $("[data-grid]");
  const tabs = [{ id: "all", name: "All" }, ...categories];
  let activeTab = "flowers";

  tabsEl.insertAdjacentHTML(
    "beforeend",
    tabs.map((t) => {
      const n = t.id === "all" ? products.length : products.filter((p) => p.category === t.id).length;
      return `<button type="button" role="tab" data-tab="${t.id}" aria-selected="false">${esc(t.name)}<span class="count">${n}</span></button>`;
    }).join("")
  );

  function movePill() {
    const btn = $(`[data-tab="${activeTab}"]`, tabsEl);
    if (!btn) return;
    pill.style.width = `${btn.offsetWidth}px`;
    pill.style.transform = `translateX(${btn.offsetLeft}px)`;
  }

  function setTab(id) {
    activeTab = id;
    $$("[data-tab]", tabsEl).forEach((b) => b.setAttribute("aria-selected", String(b.dataset.tab === id)));
    movePill();
    renderGrid();
  }

  function renderGrid() {
    const list = activeTab === "all" ? products : products.filter((p) => p.category === activeTab);
    grid.innerHTML = list.map((p, i) => {
      const sw = p.options?.swatches
        ? `<span class="swatches" aria-hidden="true">${p.options.values.slice(0, 4).map((v) => `<i style="background:${p.options.swatches[v]}"></i>`).join("")}</span>`
        : `<span class="price">${priceText(p)}</span>`;
      return `<article class="card-p" style="--i:${i}">
        <button type="button" class="card-p__media" data-view="${p.id}" aria-label="View ${esc(p.name)}">
          ${media(p)}
          ${p.badge ? `<span class="badge">${esc(p.badge)}</span>` : ""}
          <span class="card-p__peek">Quick view</span>
        </button>
        <div class="card-p__body">
          <span class="card-p__name">${esc(p.name)}</span>
          <span class="card-p__tag">${esc(p.tagline)}</span>
          <div class="card-p__foot">
            ${sw}
            <button type="button" class="add-btn" data-quick-add="${p.id}" aria-label="Add ${esc(p.name)} to bag">+</button>
          </div>
        </div>
      </article>`;
    }).join("");
  }

  tabsEl.addEventListener("click", (e) => {
    const b = e.target.closest("[data-tab]");
    if (b) setTab(b.dataset.tab);
  });
  tabsEl.addEventListener("keydown", (e) => {
    if (!["ArrowLeft", "ArrowRight"].includes(e.key)) return;
    const i = tabs.findIndex((t) => t.id === activeTab);
    const next = tabs[(i + (e.key === "ArrowRight" ? 1 : tabs.length - 1)) % tabs.length].id;
    setTab(next);
    $(`[data-tab="${next}"]`, tabsEl).focus();
  });
  $$("[data-tab-link]").forEach((a) => a.addEventListener("click", () => setTab(a.dataset.tabLink)));
  window.addEventListener("resize", movePill);
  document.fonts?.ready.then(movePill);

  grid.addEventListener("click", (e) => {
    const view = e.target.closest("[data-view]");
    if (view) return openQuickView(view.dataset.view);
    const add = e.target.closest("[data-quick-add]");
    if (add) {
      const p = byId[add.dataset.quickAdd];
      if (p.personalize) return openQuickView(p.id); // needs a name/colours first
      addToCart(p.id);
      add.classList.add("is-added");
      add.textContent = "✓";
      setTimeout(() => { add.classList.remove("is-added"); add.textContent = "+"; }, 1200);
      toast(`${p.name} added`);
    }
  });

  /* ---------- overlays (shared) ---------- */
  let lastFocus = null;
  let openOverlay = null;
  function showOverlay(el) {
    if (openOverlay && openOverlay !== el) openOverlay.hidden = true;
    if (!openOverlay) lastFocus = document.activeElement;
    openOverlay = el;
    el.hidden = false;
    document.body.style.overflow = "hidden";
    $("[role=dialog]", el).focus();
  }
  function hideOverlay() {
    if (!openOverlay) return;
    if (openOverlay === qvEl && location.hash.startsWith("#item=")) history.replaceState(null, "", location.pathname + location.search);
    openOverlay.hidden = true;
    openOverlay = null;
    document.body.style.overflow = "";
    lastFocus?.focus?.();
  }
  document.addEventListener("keydown", (e) => {
    if (!openOverlay) return;
    if (e.key === "Escape") return hideOverlay();
    if (e.key === "Tab") { // keep focus inside the dialog
      const f = $$('button:not([disabled]), a[href], input, textarea, [tabindex]:not([tabindex="-1"])', openOverlay)
        .filter((n) => n.offsetParent !== null);
      if (!f.length) return;
      const first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });
  $$("[data-close]").forEach((b) => b.addEventListener("click", hideOverlay));

  /* ---------- quick view ---------- */
  const qvEl = $("[data-qv]");
  const qv = { product: null, option: "", personal: "", qty: 1 };

  function openQuickView(id) {
    const p = byId[id];
    if (!p) return;
    Object.assign(qv, { product: p, option: p.options?.values[0] || "", personal: "", qty: 1 });
    $("[data-qv-cat]", qvEl).textContent = `${categories.find((c) => c.id === p.category)?.name} · Handmade`;
    $("[data-qv-title]", qvEl).textContent = p.name;
    $("[data-qv-price]", qvEl).textContent = priceText(p);
    $("[data-qv-desc]", qvEl).textContent = p.description;
    $("[data-qv-qty]", qvEl).textContent = "1";

    $("[data-qv-options]", qvEl).innerHTML = p.options
      ? `<span class="opt-label" id="opt-l">${esc(p.options.label)}</span>
         <div class="opts" role="radiogroup" aria-labelledby="opt-l">
           ${p.options.values.map((v, i) => `<button type="button" class="opt" role="radio" aria-checked="${i === 0}" data-opt="${esc(v)}">
             ${p.options.swatches ? `<i style="background:${p.options.swatches[v]}"></i>` : ""}${esc(v)}</button>`).join("")}
         </div>`
      : "";
    $("[data-qv-personal]", qvEl).innerHTML = p.personalize
      ? `<label class="field"><span>${esc(p.personalize.label)} *</span>
           <input data-personal maxlength="${p.personalize.max}" placeholder="${esc(p.personalize.placeholder)}" />
           <small class="err">Please fill this in</small></label>`
      : "";
    renderQvMedia();
    history.replaceState(null, "", `#item=${p.id}`);
    showOverlay(qvEl);
  }

  function renderQvMedia() {
    $("[data-qv-media]", qvEl).innerHTML = media(qv.product, qv.option, qv.personal);
  }

  qvEl.addEventListener("click", (e) => {
    const opt = e.target.closest("[data-opt]");
    if (opt) {
      qv.option = opt.dataset.opt;
      $$("[data-opt]", qvEl).forEach((b) => b.setAttribute("aria-checked", String(b === opt)));
      if (!qv.product.image) renderQvMedia(); // bracelet preview recolours live
    }
    const q = e.target.closest("[data-qty]");
    if (q) {
      qv.qty = Math.max(1, Math.min(99, qv.qty + Number(q.dataset.qty)));
      $("[data-qv-qty]", qvEl).textContent = qv.qty;
    }
  });
  qvEl.addEventListener("input", (e) => {
    if (!e.target.matches("[data-personal]")) return;
    qv.personal = e.target.value;
    e.target.closest(".field").classList.remove("is-bad");
    if (qv.product.beads?.style === "letters") renderQvMedia();
  });

  function qvValid() {
    if (!qv.product.personalize || qv.personal.trim()) return true;
    const input = $("[data-personal]", qvEl);
    input.closest(".field").classList.add("is-bad");
    input.focus();
    return false;
  }
  $("[data-qv-add]", qvEl).addEventListener("click", () => {
    if (!qvValid()) return;
    addToCart(qv.product.id, qv);
    hideOverlay();
    toast(`${qv.product.name} added`);
  });
  $("[data-qv-buy]", qvEl).addEventListener("click", () => {
    if (!qvValid()) return;
    addToCart(qv.product.id, qv);
    openBag(2);
  });

  /* ---------- bag + checkout ---------- */
  const bagEl = $("[data-bag]");
  const form = $("[data-details]");
  const stepTitles = { 1: "Your bag", 2: "Your details", 3: "Review & send", 4: "Thank you" };
  let step = 1;

  function openBag(s = 1) {
    if (!cartCount() && s > 1) s = 1;
    goStep(s);
    showOverlay(bagEl);
  }
  $$("[data-open-bag]").forEach((b) => b.addEventListener("click", () => openBag(1)));
  $("[data-goto-shop]").addEventListener("click", () => document.getElementById("shop").scrollIntoView());

  function goStep(s) {
    step = s;
    $$("[data-step]", bagEl).forEach((el) => (el.hidden = Number(el.dataset.step) !== s));
    $$("[data-progress]", bagEl).forEach((li) => li.classList.toggle("is-on", Number(li.dataset.progress) <= Math.min(s, 3)));
    $(".progress", bagEl).hidden = s === 4;
    $("[data-step-title]", bagEl).textContent = stepTitles[s];
    if (s === 2) {
      fillForm();
      setTimeout(() => {
        const firstEmpty = $$("input[required]", form).find((i) => !i.value);
        (firstEmpty || $("input", form)).focus();
      }, 50);
    }
    if (s === 3) renderReview();
  }
  $$("[data-next]", bagEl).forEach((b) => b.addEventListener("click", () => goStep(Number(b.dataset.next))));

  function renderCartUI() {
    const n = cartCount();
    const countEl = $("[data-bag-count]");
    countEl.textContent = n;
    countEl.hidden = n === 0;
    $(".bag-btn").setAttribute("aria-label", `Open bag, ${n} item${n === 1 ? "" : "s"}`);
    const bar = $("[data-bagbar]");
    bar.hidden = n === 0;
    document.body.classList.toggle("has-bagbar", n > 0);
    $("[data-bagbar-count]").textContent = n === 1 ? "1 item" : `${n} items`;

    $("[data-sum-items]").textContent = n;
    $("[data-empty]").hidden = n > 0;
    $("[data-step1-foot]").hidden = n === 0;
    $("[data-lines]").hidden = n === 0;
    $("[data-lines]").innerHTML = cart.map((l) => {
      const p = byId[l.id];
      const meta = lineDetails(l);
      return `<li class="line">
        <div class="line__img">${media(p, l.option, l.personal)}</div>
        <div>
          <div class="line__name">${esc(p.name)}</div>
          ${meta.length ? `<div class="line__meta">${meta.map(esc).join(" · ")}</div>` : ""}
          <button type="button" class="line__rm" data-rm="${esc(l.key)}">Remove</button>
        </div>
        <div class="qty">
          <button type="button" data-line-qty="-1" data-key="${esc(l.key)}" aria-label="Less ${esc(p.name)}">−</button>
          <output>${l.qty}</output>
          <button type="button" data-line-qty="1" data-key="${esc(l.key)}" aria-label="More ${esc(p.name)}">+</button>
        </div>
      </li>`;
    }).join("");
    if (n === 0 && step > 1 && step < 4) goStep(1);
  }

  $("[data-lines]").addEventListener("click", (e) => {
    const rm = e.target.closest("[data-rm]");
    if (rm) { cart = cart.filter((l) => l.key !== rm.dataset.rm); return saveCart(); }
    const q = e.target.closest("[data-line-qty]");
    if (q) {
      const l = cart.find((x) => x.key === q.dataset.key);
      if (!l) return;
      l.qty += Number(q.dataset.lineQty);
      if (l.qty <= 0) cart = cart.filter((x) => x !== l);
      saveCart();
    }
  });

  /* details form */
  const addressField = $("[data-address-field]");
  function syncMethod() {
    const pickup = form.method.value === "Pickup";
    addressField.hidden = pickup;
    $("input", addressField).required = !pickup;
  }
  form.addEventListener("change", (e) => { if (e.target.name === "method") syncMethod(); });
  form.addEventListener("input", (e) => e.target.closest(".field")?.classList.remove("is-bad"));

  function fillForm() {
    const saved = store.get("bloomora-details", {});
    ["name", "phone", "address", "date", "note"].forEach((k) => { if (saved[k] && !form[k].value) form[k].value = saved[k]; });
    if (saved.method) form.method.value = saved.method;
    form.date.min = new Date().toISOString().slice(0, 10);
    syncMethod();
  }
  function readForm() {
    return {
      name: form.name.value.trim(),
      phone: form.phone.value.trim(),
      method: form.method.value,
      address: form.address.value.trim(),
      date: form.date.value,
      note: form.note.value.trim(),
    };
  }

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    let firstBad = null;
    $$("input[required]", form).forEach((input) => {
      const bad = !input.value.trim() || (input.name === "phone" && input.value.replace(/\D/g, "").length < 7);
      input.closest(".field").classList.toggle("is-bad", bad);
      if (bad && !firstBad) firstBad = input;
    });
    if (firstBad) return firstBad.focus();
    const d = readForm();
    store.set("bloomora-details", { name: d.name, phone: d.phone, method: d.method, address: d.address });
    goStep(3);
  });

  const fmtDate = (v) => (v ? new Date(`${v}T12:00:00`).toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short" }) : "");

  function buildMessage(d) {
    const lines = cart.map((l, i) => {
      const meta = lineDetails(l);
      return `${i + 1}. ${byId[l.id].name}${meta.length ? ` (${meta.join(", ")})` : ""} × ${l.qty}`;
    });
    return [
      `Hello ${shop.name}! 🌸 I'd like to place an order:`,
      "",
      ...lines,
      "",
      `👤 Name: ${d.name}`,
      `📞 Phone: ${d.phone}`,
      d.method === "Delivery" ? `🚚 Delivery to: ${d.address}` : "📍 Pickup",
      d.date ? `📅 Needed by: ${fmtDate(d.date)}` : null,
      d.note ? `💌 Note: ${d.note}` : null,
      "",
      "Please confirm the price and delivery. Thank you!",
    ].filter((x) => x != null).join("\n");
  }

  function renderReview() {
    const d = readForm();
    $("[data-review]").innerHTML = `
      <div class="review__box"><h4>Items</h4><ul>
        ${cart.map((l) => {
          const meta = lineDetails(l);
          return `<li><span>${esc(byId[l.id].name)}${meta.length ? `<br><small>${meta.map(esc).join(" · ")}</small>` : ""}</span><strong>× ${l.qty}</strong></li>`;
        }).join("")}
      </ul></div>
      <div class="review__box"><h4>Your details</h4><ul>
        <li><span>Name</span><strong>${esc(d.name)}</strong></li>
        <li><span>Phone</span><strong>${esc(d.phone)}</strong></li>
        <li><span>${d.method}</span><strong>${d.method === "Delivery" ? esc(d.address) : "We'll send the location"}</strong></li>
        ${d.date ? `<li><span>Needed by</span><strong>${esc(fmtDate(d.date))}</strong></li>` : ""}
        ${d.note ? `<li><span>Note</span><strong>${esc(d.note)}</strong></li>` : ""}
      </ul></div>
      <p class="review__hint">Tapping the button opens WhatsApp with your order already written. Just press send.</p>`;
    $("[data-send]").href = waLink(buildMessage(d));
  }

  $("[data-send]").addEventListener("click", () => setTimeout(() => goStep(4), 300));
  $("[data-new-order]").addEventListener("click", () => {
    cart = [];
    saveCart();
    form.note.value = "";
    form.date.value = "";
    hideOverlay();
    goStep(1);
  });

  /* ---------- hero card stack ---------- */
  const stackEl = $("[data-stack]");
  const dotsEl = $("[data-stack-dots]");
  const heroItems = ["blush-burgundy", "initial", "gold-pearl", "stone-beads", "royal-blue", "single-rose"].map((id) => byId[id]).filter(Boolean);
  let heroIndex = 0;
  let heroTimer;

  stackEl.innerHTML = heroItems.map((p, i) => {
    const art = p.image ? `<img src="${esc(p.image)}" alt="${esc(p.name)}" ${i ? 'loading="lazy"' : ""} />` : braceletArt(p, p.options?.values[0], p.personalize ? "LINA" : "");
    return `<div class="stack__card" data-hero="${p.id}" data-pos="hide">${art}<div class="stack__label"><span>${esc(p.name)}</span><span>View →</span></div></div>`;
  }).join("");
  dotsEl.innerHTML = heroItems.map((p, i) => `<button type="button" role="tab" aria-label="Show ${esc(p.name)}" data-dot="${i}"></button>`).join("");

  function renderStack() {
    $$("[data-hero]", stackEl).forEach((card, i) => {
      const pos = (i - heroIndex + heroItems.length) % heroItems.length;
      card.dataset.pos = pos <= 2 ? String(pos) : "hide";
      card.setAttribute("aria-hidden", String(pos !== 0));
    });
    $$("[data-dot]", dotsEl).forEach((d, i) => d.setAttribute("aria-selected", String(i === heroIndex)));
  }
  function heroGo(i) { heroIndex = (i + heroItems.length) % heroItems.length; renderStack(); }
  function heroAuto() {
    clearInterval(heroTimer);
    if (!matchMedia("(prefers-reduced-motion: reduce)").matches) heroTimer = setInterval(() => heroGo(heroIndex + 1), 3500);
  }
  stackEl.addEventListener("click", (e) => {
    const card = e.target.closest("[data-hero]");
    if (!card) return;
    if (card.dataset.pos === "0") openQuickView(card.dataset.hero);
    else heroGo(heroItems.findIndex((p) => p.id === card.dataset.hero));
  });
  dotsEl.addEventListener("click", (e) => {
    const d = e.target.closest("[data-dot]");
    if (d) { heroGo(Number(d.dataset.dot)); heroAuto(); }
  });
  stackEl.addEventListener("mouseenter", () => clearInterval(heroTimer));
  stackEl.addEventListener("mouseleave", heroAuto);
  let touchX = null; // swipe on phones
  stackEl.addEventListener("touchstart", (e) => (touchX = e.touches[0].clientX), { passive: true });
  stackEl.addEventListener("touchend", (e) => {
    if (touchX == null) return;
    const dx = e.changedTouches[0].clientX - touchX;
    if (Math.abs(dx) > 40) { heroGo(heroIndex + (dx < 0 ? 1 : -1)); heroAuto(); }
    touchX = null;
  });

  /* ---------- general links ---------- */
  $$("[data-wa-general]").forEach((a) => (a.href = waLink(`Hello ${shop.name}! 🌸 I have a question.`)));
  $("[data-year]").textContent = new Date().getFullYear();
  if (shop.instagram) {
    const ig = $("[data-instagram]");
    ig.outerHTML = `<a href="${esc(shop.instagram)}" target="_blank" rel="noopener">Instagram</a>`;
  }

  /* ---------- start ---------- */
  setTab(activeTab);
  renderStack();
  heroAuto();
  renderCartUI();
  const deep = location.hash.match(/^#item=([\w-]+)/);
  if (deep && byId[deep[1]]) openQuickView(deep[1]);
})();
