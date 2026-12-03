(() => {
  const C = window.HACKATHON;
  const root = document.documentElement;
  // Language: ?lang= → saved choice → browser language (set early in <head>)
  const lang = root.lang === "en" ? "en" : "tr";
  const L = C.i18n[lang], U = L.ui;
  const H = { ...C, ...L };
  const $ = (s, r = document) => r.querySelector(s);
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const usd = (n) => lang === "tr" ? n.toLocaleString("tr-TR") + " $" : "$" + n.toLocaleString("en-US");

  /* ── sections hidden from the landing page (config.hiddenSections) ── */
  const hidden = new Set(C.hiddenSections || []);
  document.querySelectorAll("main > section[id]").forEach((sec) => { sec.hidden = hidden.has(sec.id); });
  document.querySelectorAll('.nav-links a[href^="#"]').forEach((a) => { a.hidden = hidden.has(a.getAttribute("href").slice(1)); });

  /* ── i18n: static strings, meta, language switch ── */
  document.querySelectorAll("[data-i18n]").forEach((n) => { if (U[n.dataset.i18n] != null) n.innerHTML = U[n.dataset.i18n]; });
  document.querySelectorAll("[data-i18n-aria]").forEach((n) => n.setAttribute("aria-label", U[n.dataset.i18nAria]));
  // Number the visible sections 00, 01, 02… so hidden ones leave no gaps.
  let secNo = 0;
  document.querySelectorAll("main > section[id]:not([hidden]) > .section-head .kicker, main > section[id]:not([hidden]) > .kicker, main > section[id]:not([hidden]) > .split .kicker").forEach((k) => {
    const m = k.innerHTML.match(/^\d{2} \/ (.*)$/s);
    if (m) k.innerHTML = `${String(secNo++).padStart(2, "0")} / ${m[1]}`;
  });
  document.title = L.title;
  document.querySelector('meta[name="description"]').setAttribute("content", L.description);
  root.style.setProperty("--now-label", `" ● ${U.now}"`);
  document.querySelectorAll("[data-lang]").forEach((b) => {
    b.setAttribute("aria-pressed", String(b.dataset.lang === lang));
    b.onclick = () => {
      if (b.dataset.lang === lang) return;
      try { localStorage.setItem("lang", b.dataset.lang); } catch {}
      const u = new URL(location.href); u.searchParams.set("lang", b.dataset.lang); location.replace(u.toString());
    };
  });

  /* ── bindings & links ── */
  document.querySelectorAll("[data-bind]").forEach((n) => { n.textContent = H[n.dataset.bind] ?? ""; });
  document.querySelectorAll("[data-apply]").forEach((a) => { a.href = H.applyUrl; a.target = "_blank"; a.rel = "noopener"; });

  /* ── Team1 heading language: one red full stop per section heading ── */
  document.querySelectorAll(".h2, .l1-title, .dex-title, .ship-title, .cta-card .display").forEach((h) => {
    if (h.querySelector(".stop")) return;
    const last = h.querySelector(".red") || h;
    const text = last.textContent.trimEnd();
    if (/[\p{L}\p{N}]$/u.test(text)) last.insertAdjacentHTML("beforeend", '<span class="stop">.</span>');
    else if (text.endsWith(".")) last.innerHTML = last.innerHTML.replace(/\.(\s*)$/, '<span class="stop">.</span>$1');
  });

  /* ── nav: active section pill + mobile menu ── */
  const navLinks = [...document.querySelectorAll('#navLinks a[href^="#"]')];
  const markActive = (id) => navLinks.concat([...document.querySelectorAll('#navMenu a[href^="#"]')]).forEach((a) => {
    if (a.getAttribute("href") === `#${id}`) a.setAttribute("aria-current", "true"); else a.removeAttribute("aria-current");
  });
  const watched = navLinks.map((a) => document.getElementById(a.getAttribute("href").slice(1))).filter((el) => el && !el.hidden);
  if (watched.length && "IntersectionObserver" in window) {
    const seen = new Map();
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => seen.set(e.target.id, e.isIntersecting ? e.boundingClientRect.top : null));
      const top = [...seen].filter(([, v]) => v !== null).sort((a, b) => Math.abs(a[1]) - Math.abs(b[1]))[0];
      markActive(top ? top[0] : "");
    }, { rootMargin: "-35% 0px -55% 0px" });
    watched.forEach((el) => io.observe(el));
  }
  const toggle = $("#navToggle"), menu = $("#navMenu");
  if (toggle && menu) {
    const setOpen = (open) => {
      if (open) {
        const links = [...document.querySelectorAll("#navLinks a")].filter((a) => !a.hidden).map((a) => {
          const c = a.cloneNode(true); c.removeAttribute("data-i18n"); return c;
        });
        const cta = document.querySelector(".nav-cta").cloneNode(true);
        cta.classList.remove("sm", "nav-cta");
        menu.replaceChildren(...links, cta);
        menu.querySelectorAll("a").forEach((a) => a.addEventListener("click", () => setOpen(false)));
      }
      menu.hidden = !open;
      toggle.setAttribute("aria-expanded", String(open));
      document.querySelector(".nav-wrap").classList.toggle("open", open);
    };
    toggle.addEventListener("click", () => setOpen(menu.hidden));
    document.addEventListener("keydown", (e) => { if (e.key === "Escape" && !menu.hidden) { setOpen(false); toggle.focus(); } });
    document.addEventListener("pointerdown", (e) => { if (!menu.hidden && !e.target.closest(".nav-wrap")) setOpen(false); });
    matchMedia("(min-width: 1101px)").addEventListener("change", (m) => { if (m.matches) setOpen(false); });
  }
  $("#dayLink").href = H.dayUrl;
  $("#venueLink").href = H.venue.url; $("#venueLink").textContent = H.venue.name + " ↗"; $("#venueAddr").textContent = H.venue.address;
  $("#stats").innerHTML = C.stats.map((n, i) => `<div><dt>${esc(n)}</dt><dd>${esc(L.stats[i])}</dd></div>`).join("");

  /* ── motion toggle ── */
  let paused = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const mb = $("#motionBtn");
  const syncMotion = () => { root.dataset.motion = paused ? "paused" : "running"; mb.textContent = paused ? "▶" : "❚❚"; mb.setAttribute("aria-label", paused ? U.motionPlay : U.motionPause); };
  mb.onclick = () => { paused = !paused; syncMotion(); };
  syncMotion();

  /* ── marquee ── */
  const items = [...H.marquee, ...H.marquee];
  $("#marquee").innerHTML = [...items, ...items].map((t) => `<span>${esc(t)}</span><span class="sep">▲</span>`).join("");

  /* ── countdown + program state ── */
  const T = (k) => new Date(H.schedule[k]).getTime();
  function phase(now) {
    const P = U.phases;
    if (now < T("kickoff")) return [P[0][0], T("kickoff"), P[0][1]];
    if (now < T("submit")) return [P[1][0], T("submit"), P[1][1]];
    if (now < T("results")) return [P[2][0], 0, P[2][1]];
    return [P[3][0], 0, P[3][1]];
  }
  function tick() {
    const now = Date.now(), [label, target, note] = phase(now);
    $(".hero-card-bottom .label").textContent = label;
    $("#phase").textContent = note;
    if (target) {
      const s = Math.max(0, Math.floor((target - now) / 1000));
      $("#countdown").innerHTML = [[U.units[0], s / 86400], [U.units[1], (s / 3600) % 24], [U.units[2], (s / 60) % 60], [U.units[3], s % 60]]
        .map(([u, v]) => `<div><b>${String(Math.floor(v)).padStart(2, "0")}</b><small>${u}</small></div>`).join("");
    } else $("#countdown").innerHTML = "";
    // program: now / done
    const rows = [...document.querySelectorAll("#programList li")];
    let current = -1;
    C.program.forEach((p, i) => { if (now >= new Date(p[1]).getTime()) current = i; });
    rows.forEach((li, i) => { li.classList.toggle("done", i < current); li.classList.toggle("now", i === current && now < T("results") + 6 * 3600e3); });
    const start = new Date(C.program[0][1]).getTime(), end = new Date(C.program.at(-1)[1]).getTime();
    $("#railFill").style.width = Math.min(100, Math.max(0, ((now - start) / (end - start)) * 100)) + "%";
  }

  /* ── program ── */
  $("#programList").innerHTML = L.program.map(([d, h, p], i) => `<li><span class="day">${esc(d)}</span><span class="time">${esc(C.program[i][0] ?? L.programEvening)}</span><div><h3>${esc(h)}</h3>${p ? `<p>${esc(p)}</p>` : ""}</div></li>`).join("");
  tick(); setInterval(tick, 1000);

  /* ── tracks ── */
  $("#trackGrid").innerHTML = C.tracks.map((t0, i) => { const t = { ...t0, ...L.tracks[t0.id] }; return `
    <article class="track" id="track-${t.id}">
      <span class="track-code">[ ${String(i + 1).padStart(2, "0")} / ${esc(t.code)} ]</span>
      <div class="track-art" aria-hidden="true"><canvas data-icon="${t.id}"></canvas></div>
      <p class="track-name" lang="en">${esc(t.title)}</p>
      <h3>${esc(t.hook)}</h3>
      <p>${esc(t.body)}</p>
      <div class="tags">${t.tags.map((g) => `<span class="tag" lang="en">${esc(g)}</span>`).join("")}</div>
      <div class="track-links"><a href="${esc(H.applyUrl)}" target="_blank" rel="noopener">${U.trackApply}</a><button type="button" data-prompt="${t.id}">${U.aiPrompt}</button></div>
    </article>`; }).join("");

  const promptFor = (t) => `Read ${H.siteUrl}/HACKATHON.md first. I'm taking part in the ${H.name} by ${H.hosts}, track: ${t.title}.`;
  const dlg = $("#promptDlg");
  $("#dlgClose").onclick = () => dlg.close();
  $("#dlgCopy").onclick = async () => { try { await navigator.clipboard.writeText($("#dlgBody").textContent); $("#dlgCopy").textContent = U.copied; } catch { $("#dlgCopy").textContent = U.copyFail; } };
  document.addEventListener("click", (e) => {
    const b = e.target.closest("[data-prompt]"); if (!b) return;
    const t = C.tracks.find((x) => x.id === b.dataset.prompt);
    $("#dlgTitle").textContent = `AI PROMPT · ${t.title.toUpperCase()}`; $("#dlgBody").textContent = promptFor(t); $("#dlgCopy").textContent = U.copyPrompt;
    $("#dlgFull").href = `prompts/${t.id}.md`; dlg.showModal();
    fetch(`prompts/${t.id}.md`).then((r) => r.ok ? r.text() : Promise.reject()).then((md) => {
      const parts = md.split(/^---$/m); if (parts.length >= 3) $("#dlgBody").textContent = parts[1].trim();
    }).catch(() => {});
  });

  /* ── prizes ── */
  $("#podium").innerHTML = C.prizes.map((p, i) => `
    <div class="prize${i === 0 ? " first" : ""}">
      <p class="place">${esc(L.prizePlaces[i])}</p>
      <p class="cash">${usd(p.cash)}</p>
      <ul><li><span>${U.dtCredit}</span><span>${usd(p.dt)}</span></li><li><span>${U.bdCredit}</span><span>${usd(p.boundless)}</span></li></ul>
    </div>`).join("");
  $("#extras").innerHTML = H.prizeExtras.map(([h, p]) => `<div class="glass-card"><h3>${esc(h)}</h3><p>${esc(p)}</p></div>`).join("");

  /* ── judges ── */
  const initials = (n) => n.split(" ").map((w) => w[0]).slice(0, 2).join("");
  $("#judgeGrid").innerHTML = H.judges.map((j) => {
    const inner = `<div class="avatar">${j.photo ? `<img src="${esc(j.photo)}" alt="" loading="lazy" width="648" height="684">` : esc(initials(j.name))}</div><h3>${esc(j.name)}</h3><p>${esc(j.role)}</p><p class="org">${esc(j.org)}</p>`;
    return j.url ? `<a class="judge" href="${esc(j.url)}" target="_blank" rel="noopener" aria-label="${esc(j.name)}, ${U.linkedin}">${inner}</a>` : `<div class="judge">${inner}</div>`;
  }).join("");

  /* ── criteria ── */
  $("#criteria").innerHTML = C.criteria.map(([n, w], i) => `<div class="crit"><h3>${esc(n)}</h3><span class="w">${lang === "tr" ? "%" + w : w + "%"}</span><p>${esc(L.criteria[i])}</p><div class="meter"><i style="width:${w * 4}%"></i></div></div>`).join("");

  /* ── L1 bonus ── */
  $("#l1Checks").innerHTML = H.l1Checks.map(([h, p, tag], i) => `<li><span class="l1-n">0${i + 1}</span><div><h4>${esc(h)}</h4><p>${esc(p)}</p></div><span class="tag">${esc(tag)}</span></li>`).join("");
  $("#l1Why").innerHTML = H.l1Why.map((w) => `<span class="tag">${esc(w)}</span>`).join("");

  /* ── toolkit / partners / faq ── */
  $("#toolList").innerHTML = C.toolkit.map(([n, u], i) => `<li><a href="${esc(u)}" target="_blank" rel="noopener"><b>${esc(n)}</b><i>↗</i><span>${esc(L.toolkit[i])}</span></a></li>`).join("");
  const logoMark = (n, logo, shape) => `<span class="logo-stack ${shape}"><img class="logo-color" src="${esc(logo)}" alt="${esc(n)}" loading="lazy"><img class="logo-mono" src="${esc(logo)}" alt="" aria-hidden="true" loading="lazy"></span>`;
  const SOCIAL_ICON = {
    X: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M17.75 3h3.07l-6.7 7.66L22 21h-6.17l-4.83-6.32L5.47 21H2.4l7.17-8.2L2 3h6.33l4.36 5.77L17.75 3Zm-1.08 16.2h1.7L7.4 4.7H5.58l11.09 14.5Z"/></svg>',
    Telegram: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M21.94 4.3 18.9 19.04c-.23 1.02-.83 1.27-1.69.8l-4.66-3.44-2.25 2.17c-.25.25-.46.46-.94.46l.34-4.76 8.66-7.83c.38-.34-.08-.53-.58-.19L7.07 13.02 2.46 11.58c-1-.31-1.02-1 .21-1.48l18.02-6.95c.83-.31 1.56.19 1.25 1.15Z"/></svg>',
  };
  const socialLink = ([label, url]) => `<a class="social" href="${esc(url)}" target="_blank" rel="noopener" aria-label="${esc(label)}">${SOCIAL_ICON[label] || ""}<span>${esc(label)}</span></a>`;
  $("#hostGrid").innerHTML = C.hosts.map(([n, u, logo, shape, socials]) => `
    <div class="host">
      <a class="host-logo" href="${esc(u)}" target="_blank" rel="noopener">${logoMark(n, logo, shape)}</a>
      <p class="host-role">${esc(L.hostRole)}</p>
      <div class="host-social">${socials.map(socialLink).join("")}</div>
    </div>`).join("");
  $("#partnerGrid").innerHTML = C.partners.map(([n, u, logo, shape], i) => {
    const inner = `${logoMark(n, logo, shape)}<span>${esc(L.partnerRoles[i])}</span>`;
    return u ? `<a class="partner" href="${esc(u)}" target="_blank" rel="noopener">${inner}</a>` : `<div class="partner">${inner}</div>`;
  }).join("");
  $("#footerSocial").innerHTML = C.socials.map(socialLink).join("");
  $("#faqList").innerHTML = H.faq.map(([q, a]) => `<details><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join("");

  /* ── agentic section ── */
  const site = (location.hostname === "localhost" || location.protocol === "file:") ? H.siteUrl : location.origin;
  $("#agentPrompt").textContent = H.agentPrompt.replaceAll("{site}", site);
  $("#agentCurl").textContent = H.agentCurl.replaceAll("{site}", site);
  $("#agentKnow").innerHTML = H.agentKnows.map(([h, p], i) => `<li><span class="n">0${i + 1}</span><div><h3>${esc(h)}</h3><p>${esc(p)}</p></div></li>`).join("");
  $("#agentTools").innerHTML = [...C.agentTools, L.agentToolsExtra].map((t) => `<span class="tag">${esc(t)}</span>`).join("");
  $("#shipSteps").innerHTML = L.shipSteps.map(([h, p], i) => {
    const [v, kind] = C.shipCode[i];
    const box = kind === "link" ? `<a class="ship-code" href="${esc(v)}" target="_blank" rel="noopener">${esc(v.replace("https://", ""))} ↗</a>` : `<code class="ship-code" id="ship${i}">${esc(v)}</code>`;
    return `<li><span class="l1-n">0${i + 1}</span><h4>${esc(h)}</h4><p>${esc(p)}</p>${box}</li>`;
  }).join("");
  document.addEventListener("click", async (e) => {
    const b = e.target.closest("[data-copy]"); if (!b) return;
    try { await navigator.clipboard.writeText($(b.dataset.copy).textContent); b.textContent = U.copied; } catch { b.textContent = U.copyFail; }
    setTimeout(() => { b.textContent = U.copy; }, 1800);
  });

  /* ── network: add Fuji / C-Chain to the wallet (EIP-3085 / EIP-3326), live RPC status ── */
  const wallets = [];                          // EIP-6963 announced providers
  window.addEventListener("eip6963:announceProvider", (e) => {
    const d = e.detail; if (d && d.provider && !wallets.some((w) => w.info.uuid === d.info.uuid)) wallets.push(d);
  });
  window.dispatchEvent(new Event("eip6963:requestProvider"));
  let net = C.networks[0], picked = null, rpcTimer;
  const hex = (n) => "0x" + n.toString(16);
  const setStatus = (msg, kind = "") => { const el = $("#netStatus"); el.textContent = msg; el.className = "net-status " + kind; };
  function renderNetwork() {
    $("#netTabs").innerHTML = C.networks.map((n) => `<button type="button" role="tab" aria-selected="${n.id === net.id}" data-net="${n.id}">${esc(n.name)}</button>`).join("");
    $("#netName").textContent = net.name;
    $("#netBadge").textContent = net.testnet ? U.netTestnet : U.netMainnet;
    $("#netBadge").className = "net-badge" + (net.testnet ? "" : " main");
    $("#netChainId").textContent = `${net.chainId} (${hex(net.chainId)})`;
    $("#netChainCopy").dataset.copyText = String(net.chainId);
    $("#netCurrency").textContent = net.symbol;
    $("#netBlock").textContent = "—";
    $("#addNetworkLabel").textContent = `${U.netAdd}: ${net.testnet ? "Fuji" : "C-Chain"}`;
    const f = $("#netFaucet"); f.hidden = !net.faucet; if (net.faucet) { f.href = net.faucet; f.textContent = U.netFaucet; }
    $("#explorerRows").innerHTML = net.explorers.map(([n, u]) => `<tr><td>${esc(n)}</td><td><a href="${esc(u)}" target="_blank" rel="noopener">${esc(u.replace("https://", ""))} ↗</a></td></tr>`).join("");
    $("#rpcRows").innerHTML = net.rpcs.map((u, i) => `<tr><td><code>${esc(u)}</code> <button class="copy sm" type="button" data-copy-text="${esc(u)}">${U.copy}</button></td><td id="rpcH${i}">…</td><td id="rpcL${i}">…</td><td><span class="dot-status" id="rpcS${i}"></span></td></tr>`).join("");
    setStatus(""); $("#walletPick").hidden = true;
    checkRpcs();
  }
  async function checkRpcs() {
    clearTimeout(rpcTimer);
    const current = net;
    let best = 0;
    await Promise.all(current.rpcs.map(async (u, i) => {
      const t0 = performance.now();
      try {
        const r = await fetch(u, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ jsonrpc: "2.0", id: 1, method: "eth_blockNumber", params: [] }), signal: AbortSignal.timeout(8000) });
        const j = await r.json(); const h = parseInt(j.result, 16); if (!Number.isFinite(h)) throw 0;
        if (current !== net) return;
        best = Math.max(best, h);
        $(`#rpcH${i}`).textContent = h.toLocaleString(C.i18n[lang].locale);
        $(`#rpcL${i}`).textContent = ((performance.now() - t0) / 1000).toFixed(3) + "s";
        $(`#rpcS${i}`).className = "dot-status ok";
      } catch {
        if (current !== net) return;
        $(`#rpcH${i}`).textContent = "—"; $(`#rpcL${i}`).textContent = U.netDown; $(`#rpcS${i}`).className = "dot-status down";
      }
    }));
    if (current === net && best) $("#netBlock").textContent = best.toLocaleString(C.i18n[lang].locale);
    rpcTimer = setTimeout(() => { if (!document.hidden) checkRpcs(); else rpcTimer = setTimeout(checkRpcs, 15000); }, 15000);
  }
  async function addToWallet(provider) {
    const params = { chainId: hex(net.chainId), chainName: net.name, nativeCurrency: { name: "Avalanche", symbol: net.symbol, decimals: 18 }, rpcUrls: [net.rpcs[0]], blockExplorerUrls: [net.explorers[0][1]] };
    setStatus(U.netAdding);
    try {
      try { await provider.request({ method: "wallet_switchEthereumChain", params: [{ chainId: params.chainId }] }); }
      catch (e) {
        const code = e?.code ?? e?.data?.originalError?.code;
        if (code === 4902 || code === -32603 || /unrecognized|not added|unknown chain/i.test(e?.message || "")) await provider.request({ method: "wallet_addEthereumChain", params: [params] });
        else throw e;
      }
      setStatus(U.netAdded.replace("{name}", net.name), "ok");
    } catch (e) {
      const code = e?.code;
      setStatus(code === 4001 ? U.netRejected : code === -32002 ? U.netPending : U.netError.replace("{msg}", e?.message || String(e)), "err");
    }
  }
  $("#netTabs").addEventListener("click", (e) => { const b = e.target.closest("[data-net]"); if (!b || b.dataset.net === net.id) return; net = C.networks.find((n) => n.id === b.dataset.net); renderNetwork(); });
  $("#rpcRefresh").onclick = () => checkRpcs();
  $("#addNetwork").onclick = () => {
    const list = wallets.length ? wallets : (window.ethereum ? [{ info: { uuid: "injected", name: "Browser wallet", icon: "" }, provider: window.ethereum }] : []);
    if (!list.length) return setStatus(U.netNoWallet, "err");
    if (list.length === 1 || picked) return addToWallet((picked || list[0]).provider);
    const box = $("#walletPick");
    box.innerHTML = `<p class="label">${U.netPick}</p>` + list.map((w, i) => `<button type="button" class="wallet" data-w="${i}">${w.info.icon ? `<img src="${esc(w.info.icon)}" alt="">` : ""}${esc(w.info.name)}</button>`).join("");
    box.hidden = false;
    box.onclick = (e) => { const b = e.target.closest("[data-w]"); if (!b) return; picked = list[+b.dataset.w]; box.hidden = true; addToWallet(picked.provider); };
  };
  document.addEventListener("click", async (e) => {
    const b = e.target.closest("[data-copy-text]"); if (!b) return;
    try { await navigator.clipboard.writeText(b.dataset.copyText); b.textContent = U.copied; } catch { b.textContent = U.copyFail; }
    setTimeout(() => { b.textContent = U.copy; }, 1600);
  });
  renderNetwork();
  $("#dexLinks").innerHTML = C.dexLinks.map((u, i) => { const [h, p] = U.dexLinkLabels[i]; return `<li><a href="${esc(u)}"><b>${esc(h)}</b><span>${esc(p)}</span><i>→</i></a></li>`; }).join("");

  /* ── glyph field: a lit relief rendered as text characters ── */
  const RAMP = " .·:;-=+*xX#$%@";
  const NOISE = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789$#%&";
  function glyphField(canvas, drawRelief, opts = {}) {
    const ctx = canvas.getContext("2d");
    const relief = document.createElement("canvas"), rctx = relief.getContext("2d", { willReadFrequently: true });
    let W, Hh, cols, rows, cw, ch, lum = [], seeds = [], mouse = { x: -1, y: -1 }, visible = true;
    function setup() {
      const dpr = Math.min(devicePixelRatio || 1, 2);
      W = canvas.clientWidth; Hh = canvas.clientHeight; if (!W || !Hh) return;
      canvas.width = W * dpr; canvas.height = Hh * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      cw = opts.cw || (W < 420 ? 7 : 8); ch = cw * 1.45; cols = Math.ceil(W / cw); rows = Math.ceil(Hh / ch);
      // draw the relief at full size, then let the browser average it down to one pixel per character cell
      const big = document.createElement("canvas"); big.width = W; big.height = Hh;
      drawRelief(big.getContext("2d"), W, Hh);
      relief.width = cols; relief.height = rows; rctx.imageSmoothingEnabled = true; rctx.imageSmoothingQuality = "high";
      rctx.clearRect(0, 0, cols, rows); rctx.drawImage(big, 0, 0, cols, rows);
      const d = rctx.getImageData(0, 0, cols, rows).data;
      lum = new Float32Array(cols * rows); seeds = new Float32Array(cols * rows);
      for (let i = 0; i < cols * rows; i++) { lum[i] = (d[i * 4] * 0.3 + d[i * 4 + 1] * 0.59 + d[i * 4 + 2] * 0.11) / 255 * (d[i * 4 + 3] / 255); seeds[i] = Math.random(); }
    }
    function frame(t) {
      requestAnimationFrame(frame);
      if (!visible || !lum.length || (paused && frame.drawn)) return;
      frame.drawn = true;
      const time = t / 1000;
      ctx.clearRect(0, 0, W, Hh);
      ctx.font = `500 ${cw * 1.25}px "JetBrains Mono", monospace`; ctx.textBaseline = "top";
      for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
        const i = y * cols + x; let L = opts.gamma ? Math.pow(lum[i], opts.gamma) : lum[i];
        if (L < (opts.cut ?? 0.04)) continue;
        const wave = Math.sin(x * 0.12 + y * 0.05 - time * 1.4) * (opts.wave ?? 0.08);
        const md = mouse.x < 0 ? 1e9 : Math.hypot(x * cw - mouse.x, y * ch - mouse.y);
        L = Math.min(1, L + wave + (md < 120 ? (1 - md / 120) * 0.35 : 0));
        const s = seeds[i]; const flick = (s * 997 + Math.floor(time * (2 + s * 6))) | 0;
        const c = s > (opts.noise ?? 0.82) ? NOISE[flick % NOISE.length] : RAMP[Math.max(1, Math.min(RAMP.length - 1, Math.round(L * (RAMP.length - 1))))];
        const redMix = opts.allRed ? 1 : opts.redFrom != null ? Math.max(0, Math.min(1, (y / rows - opts.redFrom) / 0.35)) : 0;
        const r = 255, g = Math.round(255 - redMix * 222), b = Math.round(255 - redMix * 208);
        ctx.fillStyle = `rgba(${r},${g},${b},${(opts.floor ?? 0.12) + L * 0.85})`;
        ctx.fillText(c, x * cw, y * ch);
      }
    }
    const host = canvas.parentElement;
    host.addEventListener("pointermove", (e) => { const b = canvas.getBoundingClientRect(); mouse = { x: e.clientX - b.left, y: e.clientY - b.top }; frame.drawn = false; });
    host.addEventListener("pointerleave", () => { mouse = { x: -1, y: -1 }; frame.drawn = false; });
    new IntersectionObserver(([e]) => { visible = e.isIntersecting; }).observe(canvas);
    new ResizeObserver(() => { setup(); frame.drawn = false; }).observe(canvas);
    setup(); requestAnimationFrame(frame);
  }

  // Hero relief: snow-lit mountain range with a sun behind the main peak.
  glyphField($("#glyphs"), (c, w, h) => {
    const sun = c.createRadialGradient(w * 0.5, h * 0.42, 0, w * 0.5, h * 0.42, w * 0.34);
    sun.addColorStop(0, "rgba(255,255,255,.95)"); sun.addColorStop(0.35, "rgba(255,255,255,.35)"); sun.addColorStop(1, "rgba(255,255,255,0)");
    c.fillStyle = sun; c.fillRect(0, 0, w, h);
    const peak = (cx, top, half, light) => {
      const g = c.createLinearGradient(cx - half, 0, cx + half, 0);
      g.addColorStop(0, `rgba(255,255,255,${light * 0.35})`); g.addColorStop(0.5, `rgba(255,255,255,${light})`); g.addColorStop(0.52, `rgba(255,255,255,${light * 0.45})`); g.addColorStop(1, `rgba(255,255,255,${light * 0.12})`);
      c.fillStyle = g; c.beginPath(); c.moveTo(cx - half, h); c.lineTo(cx, top); c.lineTo(cx + half, h); c.closePath(); c.fill();
    };
    peak(w * 0.18, h * 0.58, w * 0.42, 0.55);
    peak(w * 0.84, h * 0.6, w * 0.4, 0.5);
    peak(w * 0.5, h * 0.36, w * 0.5, 0.95);
    const fade = c.createLinearGradient(0, h * 0.7, 0, h); fade.addColorStop(0, "rgba(0,0,0,0)"); fade.addColorStop(1, "rgba(0,0,0,.85)");
    c.globalCompositeOperation = "destination-out"; c.fillStyle = fade; c.fillRect(0, 0, w, h); c.globalCompositeOperation = "source-over";
  }, { redFrom: 0.55 });

  // CTA relief: a wide horizon glow with rolling ridges.
  glyphField($("#ctaGlyphs"), (c, w, h) => {
    const g = c.createRadialGradient(w / 2, h * 1.05, 0, w / 2, h * 1.05, w * 0.6);
    g.addColorStop(0, "rgba(255,255,255,.75)"); g.addColorStop(0.5, "rgba(255,255,255,.18)"); g.addColorStop(1, "rgba(255,255,255,0)");
    c.fillStyle = g; c.fillRect(0, 0, w, h);
    c.fillStyle = "rgba(255,255,255,.3)"; c.beginPath(); c.moveTo(0, h);
    for (let x = 0; x <= w; x++) c.lineTo(x, h * 0.78 - Math.abs(Math.sin(x / w * Math.PI * 3)) * h * 0.18);
    c.lineTo(w, h); c.fill();
    const top = c.createLinearGradient(0, 0, 0, h * 0.5); top.addColorStop(0, "rgba(0,0,0,1)"); top.addColorStop(1, "rgba(0,0,0,0)");
    c.globalCompositeOperation = "destination-out"; c.fillStyle = top; c.fillRect(0, 0, w, h); c.globalCompositeOperation = "source-over";
  }, { redFrom: 0.6 });

  // Track icons: bold vector drawings turned into shaded glyphs, same technique as the hero.
  // Every stroke is at least one character cell thick, so the shape survives the downsampling.
  const shade = (c, x0, x1, a0 = 1, a1 = 0.45) => { const g = c.createLinearGradient(x0, 0, x1, 0); g.addColorStop(0, `rgba(255,255,255,${a0})`); g.addColorStop(1, `rgba(255,255,255,${a1})`); return g; };
  const TRACK_ART = {
    trading(c, w, h) { // rising candlesticks
      const H = h * 0.78, cx = w / 2, n = 5, bw = H * 0.17, gap = H * 0.11, total = n * bw + (n - 1) * gap, x0 = cx - total / 2, base = h * 0.9;
      [[.18,.42],[.30,.52],[.24,.46],[.44,.72],[.62,.96]].forEach(([lo, hi], i) => {
        const x = x0 + i * (bw + gap), top = base - hi * H, bot = base - lo * H;
        c.fillStyle = "rgba(255,255,255,.6)"; c.fillRect(x + bw / 2 - H * 0.03, top - H * 0.08, H * 0.06, bot - top + H * 0.16);
        c.fillStyle = shade(c, x, x + bw); c.fillRect(x, top, bw, bot - top);
      });
    },
    lending(c, w, h) { // coin stack + up arrow
      const H = h * 0.8, cx = w / 2 - H * 0.35, rx = H * 0.32, ry = H * 0.1, t = H * 0.13;
      for (let i = 0; i < 4; i++) {
        const y = h * 0.86 - i * (t + H * 0.03);
        c.fillStyle = shade(c, cx - rx, cx + rx, .9, .4); c.beginPath(); c.ellipse(cx, y, rx, ry, 0, 0, Math.PI); c.lineTo(cx - rx, y - t); c.ellipse(cx, y - t, rx, ry, 0, Math.PI, 0, true); c.closePath(); c.fill();
        c.fillStyle = "#fff"; c.beginPath(); c.ellipse(cx, y - t, rx, ry, 0, 0, Math.PI * 2); c.fill();
      }
      const ax = w / 2 + H * 0.45, sw = H * 0.13;
      c.fillStyle = shade(c, ax - H * 0.2, ax + H * 0.2, 1, .6);
      c.fillRect(ax - sw / 2, h * 0.36, sw, h * 0.54);
      c.beginPath(); c.moveTo(ax, h * 0.08); c.lineTo(ax + H * 0.24, h * 0.4); c.lineTo(ax - H * 0.24, h * 0.4); c.closePath(); c.fill();
    },
    payments(c, w, h) { // bank card
      const H = h * 0.8, cw = H * 1.55, ch = H * 0.95, x = w / 2 - cw / 2, y = h / 2 - ch / 2;
      c.fillStyle = shade(c, x, x + cw, 1, .5); c.beginPath(); c.roundRect(x, y, cw, ch, H * 0.1); c.fill();
      c.globalCompositeOperation = "destination-out";
      c.fillRect(x, y + ch * 0.2, cw, ch * 0.18);                       // magnetic stripe
      c.beginPath(); c.roundRect(x + cw * 0.1, y + ch * 0.5, cw * 0.22, ch * 0.28, H * 0.04); c.fill();   // chip window
      c.fillRect(x + cw * 0.45, y + ch * 0.6, cw * 0.42, ch * 0.08);    // number line
      c.globalCompositeOperation = "source-over";
      c.fillStyle = "rgba(255,255,255,.55)"; c.beginPath(); c.roundRect(x + cw * 0.12, y + ch * 0.53, cw * 0.18, ch * 0.22, H * 0.03); c.fill();
    },
    infra(c, w, h) { // shield with a check mark
      const cx = w / 2, sw = h * 0.36, top = h * 0.06, bot = h * 0.96;
      c.fillStyle = shade(c, cx - sw, cx + sw, 1, .45);
      c.beginPath(); c.moveTo(cx, top); c.lineTo(cx + sw, top + h * 0.12); c.lineTo(cx + sw * 0.94, h * 0.55);
      c.quadraticCurveTo(cx + sw * 0.7, h * 0.82, cx, bot); c.quadraticCurveTo(cx - sw * 0.7, h * 0.82, cx - sw * 0.94, h * 0.55); c.lineTo(cx - sw, top + h * 0.12); c.closePath(); c.fill();
      c.globalCompositeOperation = "destination-out"; c.strokeStyle = "#000"; c.lineWidth = h * 0.12; c.lineCap = "round"; c.lineJoin = "round";
      c.beginPath(); c.moveTo(cx - sw * 0.42, h * 0.5); c.lineTo(cx - sw * 0.08, h * 0.68); c.lineTo(cx + sw * 0.46, h * 0.3); c.stroke();
      c.globalCompositeOperation = "source-over";
    },
    rwa(c, w, h) { // classical building
      const H = h * 0.86, cx = w / 2, half = H * 0.62, l = cx - half, r = cx + half, top = h * 0.06;
      c.fillStyle = "#fff"; c.beginPath(); c.moveTo(cx, top); c.lineTo(r + H * 0.08, top + H * 0.26); c.lineTo(l - H * 0.08, top + H * 0.26); c.closePath(); c.fill();
      const n = 4, colW = H * 0.15, span = r - l, step = (span - colW) / (n - 1), y0 = top + H * 0.32, y1 = top + H * 0.82;
      for (let i = 0; i < n; i++) { const x = l + i * step; c.fillStyle = shade(c, x, x + colW); c.fillRect(x, y0, colW, y1 - y0); }
      c.fillStyle = "rgba(255,255,255,.8)"; c.fillRect(l - H * 0.08, y1 + H * 0.02, span + H * 0.16, H * 0.1);
    },
    tokenization(c, w, h) { // hexagonal token
      const cx = w / 2, cy = h / 2, R = h * 0.46;
      const hex = (r) => { c.beginPath(); for (let i = 0; i < 6; i++) { const a = Math.PI / 3 * i - Math.PI / 2; c.lineTo(cx + r * Math.cos(a), cy + r * Math.sin(a)); } c.closePath(); };
      c.fillStyle = shade(c, cx - R, cx + R, 1, .45); hex(R); c.fill();
      c.globalCompositeOperation = "destination-out"; hex(R * 0.7); c.fill(); c.globalCompositeOperation = "source-over";
      c.fillStyle = "rgba(255,255,255,.95)"; const tw = R * 0.7, sw = R * 0.2;
      c.fillRect(cx - tw / 2, cy - R * 0.38, tw, sw); c.fillRect(cx - sw / 2, cy - R * 0.38, sw, R * 0.8);
    },
  };
  document.querySelectorAll(".track-art canvas").forEach((cv) => glyphField(cv, TRACK_ART[cv.dataset.icon], { cw: 6, allRed: true, noise: 0.97, floor: 0.1, cut: 0.1, wave: 0.06, gamma: 0.6 }));
})();
