/* Elite Brands by FITPASS — front-end behaviour */
(() => {
  "use strict";

  const CFG = window.ELITE_CONFIG || {};
  const BRANDS = window.BRANDS || [];
  const CATS = window.CATEGORIES || {};
  const STORE_KEY = "elite_unlock_v2";
  const DISMISS_KEY = "elite_dismissed_v2";

  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const safeUrl = (u) => { try { const x = new URL(u, location.href); return /^https?:$/.test(x.protocol) ? x.href : "#"; } catch { return "#"; } };
  const ss = {
    get(k) { try { return sessionStorage.getItem(k); } catch { return null; } },
    set(k, v) { try { sessionStorage.setItem(k, v); } catch {} },
  };

  let unlock = null;
  try { unlock = JSON.parse(ss.get(STORE_KEY)); } catch {}
  let activeCat = "all";
  const codeFor = (id) => (unlock?.brandCodes?.[id]) || unlock?.code || "";

  const ICON_LOCK = '<svg viewBox="0 0 16 16" aria-hidden="true"><rect x="3" y="7" width="10" height="7" rx="2" fill="none" stroke="currentColor" stroke-width="1.4"/><path d="M5.5 7V5a2.5 2.5 0 015 0v2" fill="none" stroke="currentColor" stroke-width="1.4"/></svg>';
  const ICON_TAG = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M2.5 8.6V3.5a1 1 0 011-1h5.1l5 5a1 1 0 010 1.4l-4.7 4.7a1 1 0 01-1.4 0z" fill="none" stroke="currentColor" stroke-width="1.4"/><circle cx="5.6" cy="5.6" r="1" fill="currentColor"/></svg>';
  const ICON_CLOCK = '<svg viewBox="0 0 16 16" aria-hidden="true"><circle cx="8" cy="8" r="5.8" fill="none" stroke="currentColor" stroke-width="1.3"/><path d="M8 5v3.2l2 1.3" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round"/></svg>';
  const ICON_OUT = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M6 3.5H4A1.5 1.5 0 002.5 5v7A1.5 1.5 0 004 13.5h7a1.5 1.5 0 001.5-1.5v-2M9 2.5h4.5V7M13.5 2.5L7.5 8.5" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/></svg>';

  /* ---------- toast & clipboard ---------- */
  let toastTimer;
  function toast(msg) {
    const t = $("#toast"); t.textContent = msg; t.classList.add("show");
    clearTimeout(toastTimer); toastTimer = setTimeout(() => t.classList.remove("show"), 3000);
  }
  async function copyText(text) {
    try { await navigator.clipboard.writeText(text); return true; }
    catch {
      const ta = document.createElement("textarea");
      ta.value = text; ta.setAttribute("readonly", ""); ta.style.cssText = "position:fixed;opacity:0";
      document.body.appendChild(ta); ta.select();
      let ok = false; try { ok = document.execCommand("copy"); } catch {}
      ta.remove(); return ok;
    }
  }
  function flashCopied(btn) {
    const old = btn.textContent; btn.textContent = "Copied ✓";
    setTimeout(() => (btn.textContent = old), 1800);
  }

  /* ---------- spotlight carousel ---------- */
  let spotIdx = 0, spotTimer;
  function renderSpot() {
    const b = BRANDS[spotIdx]; if (!b) return;
    $("#spotBody").innerHTML = `
      <div class="spot">
        <div class="spot-logo" style="background:${esc(b.tint)}"><img src="${esc(b.logo)}" alt="${esc(b.name)}" /></div>
        <div class="spot-meta">${ICON_TAG}<span>${esc(CATS[b.category] || b.category)} · ${esc(b.name)}</span></div>
        <div class="spot-offer">${esc(b.offer)}<span>on ${esc(b.offerTitle)}</span></div>
        <button class="btn btn-primary btn-block" type="button" data-brand="${esc(b.id)}">${unlock ? "Get code" : ICON_LOCK + " Unlock to get code"}</button>
      </div>`;
    $$("#spotDots button").forEach((d, i) => d.setAttribute("aria-selected", i === spotIdx));
  }
  function initSpot() {
    $("#spotDots").innerHTML = BRANDS.map((b, i) => `<button type="button" role="tab" aria-label="Show ${esc(b.name)} offer" data-i="${i}"></button>`).join("");
    $("#spotDots").addEventListener("click", (e) => { const d = e.target.closest("[data-i]"); if (!d) return; spotIdx = +d.dataset.i; renderSpot(); restartSpot(); });
    renderSpot(); restartSpot();
    const s = $(".spotlight");
    s.addEventListener("mouseenter", () => clearInterval(spotTimer));
    s.addEventListener("mouseleave", restartSpot);
  }
  function restartSpot() {
    clearInterval(spotTimer);
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    spotTimer = setInterval(() => { spotIdx = (spotIdx + 1) % BRANDS.length; renderSpot(); }, 5000);
  }

  /* ---------- logo tiles, tabs, offer cards ---------- */
  function renderLogos() {
    $("#logoRow").innerHTML = BRANDS.map((b) => `
      <a class="logo-tile" href="#offers" data-jump="${esc(b.id)}" aria-label="${esc(b.name)} offer">
        <img src="${esc(b.logo)}" alt="${esc(b.name)}" loading="lazy" />
        <span><b>${esc(b.offer)}</b> · ${esc(CATS[b.category] || "")}</span>
      </a>`).join("");
  }
  function renderTabs() {
    const used = [...new Set(BRANDS.map((b) => b.category))];
    const items = [["all", "All offers"], ...used.map((c) => [c, CATS[c] || c])];
    $("#tabs").innerHTML = items.map(([k, l]) => `<button class="tab" role="tab" type="button" data-cat="${esc(k)}" aria-selected="${k === activeCat}">${esc(l)}</button>`).join("");
  }
  function renderOffers() {
    const list = activeCat === "all" ? BRANDS : BRANDS.filter((b) => b.category === activeCat);
    $("#offerGrid").innerHTML = list.map((b, i) => `
      <article class="offer ${unlock ? "" : "locked"}" id="offer-${esc(b.id)}" style="animation-delay:${i * 50}ms">
        <div class="offer-band" style="background:${esc(b.tint)}">
          ${b.badge ? `<span class="badge ${b.badge.toLowerCase() === "exclusive" ? "" : "alt"}">${esc(b.badge)}</span>` : ""}
          <img src="${esc(b.logo)}" alt="${esc(b.name)}" loading="lazy" />
        </div>
        <div class="offer-body">
          <div class="offer-brand"><span>${esc(b.name)}</span><span>${esc(CATS[b.category] || "")}</span></div>
          <div class="offer-value">${esc(b.offer)}</div>
          <p class="offer-title">on ${esc(b.offerTitle)}</p>
          <p class="offer-detail">${esc(b.detail)}</p>
          <div class="offer-valid">${ICON_CLOCK} Valid till ${esc(b.validTill)}</div>
          <button class="btn btn-primary btn-block" type="button" data-brand="${esc(b.id)}">
            ${unlock ? "Get code " + ICON_OUT : ICON_LOCK + " Unlock to get code"}
          </button>
        </div>
      </article>`).join("");
  }
  function renderChrome() {
    $("#headerCode").hidden = !unlock;
    $("#headerUnlock").hidden = !!unlock;
    if (unlock) $("#headerCodeValue").textContent = unlock.code;
  }
  function renderAll() { renderOffers(); renderSpot(); renderChrome(); }

  function fillCompany() {
    const c = CFG.company || {};
    $$("[data-company]").forEach((el) => { const v = c[el.dataset.company]; if (v) el.textContent = v; });
    $$("[data-company-email]").forEach((el) => { if (c.email) { el.textContent = c.email; el.href = "mailto:" + c.email; } });
    $("#year").textContent = new Date().getFullYear();
    if (CFG.partnerName) $("#unlockSub").textContent = `Verify your ${CFG.partnerName} policy to get your Elite code. It takes under a minute.`;
    $("#modalLogos").innerHTML = BRANDS.map((b) => `<span><img src="${esc(b.logo)}" alt="${esc(b.name)}" /></span>`).join("");
  }

  /* ---------- modals ---------- */
  const unlockModal = $("#unlockModal");
  const codeModal = $("#codeModal");
  const open = (d) => { if (!d.open) (d.showModal ? d.showModal() : d.setAttribute("open", "")); };
  const close = (d) => { if (d.open) (d.close ? d.close() : d.removeAttribute("open")); };

  function openUnlock() {
    $("#paneForm").hidden = !!unlock; $("#paneSuccess").hidden = !unlock;
    if (unlock) fillSuccess();
    close(codeModal); open(unlockModal);
    setTimeout(() => (unlock ? $("#copyCode") : $("#fName")).focus(), 50);
  }
  function fillSuccess() {
    $("#voucherCode").textContent = unlock.code;
    $("#successTitle").textContent = unlock.firstName ? `You're verified, ${unlock.firstName}!` : "You're verified!";
    $("#demoNote").hidden = !unlock.demo;
  }
  [unlockModal, codeModal].forEach((d) => {
    d.addEventListener("click", (e) => {
      if (e.target.closest("[data-close]")) return close(d);
      if (e.target === d) { // backdrop
        const r = d.getBoundingClientRect();
        if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) close(d);
      }
    });
  });
  unlockModal.addEventListener("close", () => { if (!unlock) ss.set(DISMISS_KEY, "1"); });

  /* ---------- redeem flow ---------- */
  function redeem(brandId) {
    const b = BRANDS.find((x) => x.id === brandId); if (!b) return;
    if (!unlock) return openUnlock();
    const code = codeFor(b.id);
    const url = safeUrl(b.url);

    // Open the brand's site straight away (inside the click, so pop-up blockers allow it)
    let win = null;
    if (url !== "#") { win = window.open(url, "_blank"); if (win) { try { win.opener = null; } catch {} } }
    copyText(code);

    // Show the code on this tab, as coupon sites do
    $("#codeHead").innerHTML = `<img src="${esc(b.logo)}" alt="${esc(b.name)}" />`;
    $("#codeHead").style.background = b.tint || "";
    $("#codeTitle").textContent = `${b.offer} on ${b.offerTitle}`;
    $("#codeDetail").textContent = `${b.name} · Valid till ${b.validTill}`;
    $("#brandCode").textContent = code;
    const go = $("#goBrand"); go.href = url; go.innerHTML = `Go to ${esc(b.name.split(" —")[0])} ${ICON_OUT}`;
    $("#codeHint").textContent = win
      ? `Code copied! ${b.name.split(" —")[0]} has opened in a new tab. Paste the code at checkout.`
      : `Code copied! Tap the button above to open ${b.name.split(" —")[0]} and paste the code at checkout.`;
    close(unlockModal); open(codeModal);
  }

  document.addEventListener("click", (e) => {
    const r = e.target.closest("[data-brand]"); if (r) return redeem(r.dataset.brand);
    const j = e.target.closest("[data-jump]");
    if (j) {
      e.preventDefault(); activeCat = "all"; renderTabs(); renderOffers();
      const card = $("#offer-" + j.dataset.jump);
      card?.scrollIntoView({ behavior: "smooth", block: "center" });
      card?.animate([{ boxShadow: "0 0 0 3px rgba(201,164,103,.9)" }, { boxShadow: "0 0 0 0 rgba(201,164,103,0)" }], { duration: 1400, easing: "ease-out" });
    }
  });
  $("#tabs").addEventListener("click", (e) => { const t = e.target.closest("[data-cat]"); if (!t) return; activeCat = t.dataset.cat; renderTabs(); renderOffers(); });
  ["#headerUnlock", "#heroUnlock"].forEach((s) => $(s).addEventListener("click", openUnlock));

  $("#copyCode").addEventListener("click", async (e) => { if (await copyText(unlock.code)) { flashCopied(e.currentTarget); toast("Code copied to clipboard"); } });
  $("#copyBrandCode").addEventListener("click", async (e) => { if (await copyText($("#brandCode").textContent)) { flashCopied(e.currentTarget); toast("Code copied to clipboard"); } });
  $("#headerCode").addEventListener("click", async () => { if (await copyText(unlock.code)) toast("Code copied to clipboard"); });

  /* ---------- form validation & submit ---------- */
  const RULES = {
    name: (v) => (/^[\p{L}][\p{L} .'-]{1,79}$/u.test(v) ? "" : "Please enter your full name."),
    policyNumber: (v) => (/^[A-Za-z0-9][A-Za-z0-9\/\- ]{3,39}$/.test(v) ? "" : "Please enter a valid policy number."),
    mobile: (v) => (/^[6-9]\d{9}$/.test(v) ? "" : "Enter a valid 10-digit mobile number."),
  };
  function setErr(f, msg) {
    const p = $(`[data-err="${f}"]`); if (p) p.textContent = msg;
    const input = $(`#unlockForm [name="${f}"]`);
    input?.closest(".field")?.classList.toggle("invalid", !!msg);
    input?.setAttribute("aria-invalid", msg ? "true" : "false");
  }
  $("#fMobile").addEventListener("input", (e) => { e.target.value = e.target.value.replace(/\D/g, "").slice(0, 10); });
  Object.keys(RULES).forEach((f) => {
    const el = $(`#unlockForm [name="${f}"]`);
    el.addEventListener("blur", () => { if (el.value.trim()) setErr(f, RULES[f](el.value.trim())); });
    el.addEventListener("input", () => setErr(f, ""));
  });
  $("#fConsent").addEventListener("change", () => setErr("consent", ""));

  $("#unlockForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    const f = e.target;
    const data = {
      name: f.name.value.trim().replace(/\s+/g, " "),
      policyNumber: f.policyNumber.value.trim().toUpperCase(),
      mobile: f.mobile.value.trim(),
      company: f.company.value,
    };
    let bad = false;
    for (const k of Object.keys(RULES)) { const m = RULES[k](data[k]); setErr(k, m); if (m) bad = true; }
    if (!f.consent.checked) { setErr("consent", "Please accept to continue."); bad = true; }
    $("#formError").textContent = "";
    if (bad) { $(".field.invalid input")?.focus(); return; }

    const btn = $("#submitBtn"); btn.classList.add("loading"); btn.querySelector(".btn-label").textContent = "Verifying…";
    try {
      const r = await validate(data);
      unlock = { firstName: data.name.split(" ")[0], code: r.code, brandCodes: r.brandCodes || {}, demo: !!r.demo };
      ss.set(STORE_KEY, JSON.stringify(unlock));
      renderAll(); fillSuccess();
      $("#paneForm").hidden = true; $("#paneSuccess").hidden = false;
      $("#copyCode").focus();
    } catch (err) {
      $("#formError").textContent = err.message || "Something went wrong. Please try again.";
    } finally {
      btn.classList.remove("loading"); btn.querySelector(".btn-label").textContent = "Unlock offers";
    }
  });

  async function validate(data) {
    let res;
    try {
      res = await fetch(CFG.validateEndpoint, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(data) });
    } catch {
      if (CFG.allowDemoFallback && location.protocol === "file:") return demo();
      throw new Error("We couldn't reach the server. Please check your connection and try again.");
    }
    if (res.status === 404 && CFG.allowDemoFallback && !(res.headers.get("content-type") || "").includes("json")) return demo();
    let body = {}; try { body = await res.json(); } catch {}
    if (!res.ok || !body.ok) throw new Error(body.message || "We couldn't verify this policy. Please check the details and try again.");
    return body;
  }
  const demo = () => new Promise((r) => setTimeout(() => r({ ok: true, code: "ELITE-DEMO", brandCodes: {}, demo: true }), 800));

  /* ---------- init ---------- */
  fillCompany(); renderLogos(); renderTabs(); renderOffers(); renderChrome(); initSpot();
  if (!unlock && ss.get(DISMISS_KEY) !== "1") setTimeout(openUnlock, Math.max(0, Number(CFG.unlockDelaySeconds ?? 4)) * 1000);
})();
