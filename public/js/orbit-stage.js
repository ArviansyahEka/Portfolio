/**
 * 3D Neural Dendrite Network & Orbital Card Anchor Engine
 * Replaces any globe mesh with an organic 3D multipolar neuron network where
 * every card is anchored directly to a live 3D synaptic dendrite node.
 *
 * Interactions:
 * - Drag (Mouse / Touch): Orbit the 3D neural network and anchored cards with inertia
 * - Mouse Wheel: Zoom depth
 * - Hover / Click Card: Illuminate neural pathway from soma -> node & open Inspector Modal
 */
(function () {
  const stage = document.getElementById("orbit-stage");
  if (!stage) return;

  const netCanvas = document.getElementById("orbit-wireframe");
  const ctx = netCanvas ? netCanvas.getContext("2d") : null;
  const cardsContainer = document.getElementById("orbit-cards-root");
  const cardEls = Array.from(document.querySelectorAll(".orbit-card"));
  const activeNodeEl = document.getElementById("hud-active-node");
  const quickNavBtns = Array.from(document.querySelectorAll("[data-orbit-jump]"));

  // Inspector Modal Elements
  const inspectorBackdrop = document.getElementById("orbit-inspector");
  const inspectorCloseBtn = document.getElementById("inspector-close-btn");
  const inspectorPrevBtn = document.getElementById("inspector-prev-btn");
  const inspectorNextBtn = document.getElementById("inspector-next-btn");
  const inspectorBody = document.getElementById("inspector-body");
  const inspectorCounter = document.getElementById("inspector-counter");

  // Unified Home <-> Projects mode controls
  const homeProjectsBtn = document.getElementById("home-projects-btn");
  const returnHomeBtn = document.getElementById("orbit-return-home-btn");
  const somaBtn = document.getElementById("orbit-soma-btn");
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  if (!cardsContainer || !cardEls.length) return;

  let mode = stage.getAttribute("data-mode") === "home" ? "home" : "projects";
  let modeMix = mode === "projects" ? 1 : 0; // 0 = Home (left, gently rotating), 1 = Projects (center, interactive)

  let vw = window.innerWidth;
  let vh = window.innerHeight;
  let dpr = 1;

  // Camera & rotation state
  let rotX = -0.1;
  let rotY = 0.16;
  let velX = 0;
  let velY = 0;
  let targetRotX = null;
  let targetRotY = null;

  let zoom = mode === "home" ? 0.92 : 1.0;
  let targetZoom = mode === "home" ? 0.92 : 1.0;
  let panX = 0;
  let targetPanX = 0;
  let panY = 0;
  let targetPanY = 0;

  let isDragging = false;
  let dragMoved = 0;
  let lastPointerX = 0;
  let lastPointerY = 0;
  let hoveredNodeId = -1;
  let selectedNodeId = -1;
  let inspectorOpen = false;
  let currentRealIndex = 0;

  // Deterministic PRNG for consistent organic neural silhouette
  function createRng(seed) {
    let s = seed >>> 0;
    return function () {
      s = (s * 1664525 + 1013904223) >>> 0;
      return s / 4294967296;
    };
  }

  const rng = createRng(13092003);
  const realCards = cardEls.filter((el) => el.getAttribute("data-placeholder") !== "true");
  const totalCount = cardEls.length;

  // 1. Compute 3D anchor coordinates for every card node (in unit-normalized 3D space)
  const nodes = cardEls.map((el, idx) => {
    const isPlaceholder = el.getAttribute("data-placeholder") === "true";

    if (!isPlaceholder) {
      const rIdx = realCards.indexOf(el);
      const rCount = Math.max(1, realCards.length);
      if (rCount === 1) {
        return {
          id: idx,
          el,
          isPlaceholder,
          realIdx: 0,
          title: el.getAttribute("data-title") || "NODE",
          baseX: 0,
          baseY: -0.15,
          baseZ: 0.92
        };
      }
      const t = rIdx / Math.max(1, rCount - 1);
      const y = 0.64 - t * 1.28;
      const radiusAtY = Math.sqrt(Math.max(0.14, 1 - y * y * 0.85));
      const angle = (rIdx - (rCount - 1) / 2) * ((Math.PI * 1.48) / Math.max(2, rCount - 1));
      const dist = 0.86 + (rIdx % 2 === 0 ? 0.12 : -0.04);

      return {
        id: idx,
        el,
        isPlaceholder,
        realIdx: rIdx,
        title: el.getAttribute("data-title") || "NODE",
        baseX: Math.sin(angle) * radiusAtY * dist,
        baseY: y * dist,
        baseZ: Math.cos(angle) * radiusAtY * dist
      };
    }

    // Satellite / Coming Soon nodes placed along outer neural branches
    const k = idx + 0.5;
    const phi = Math.acos(1 - (2 * k) / totalCount);
    const theta = Math.PI * (1 + Math.sqrt(5)) * k + 2.1;
    const dist = 0.94 + rng() * 0.24;

    return {
      id: idx,
      el,
      isPlaceholder,
      realIdx: -1,
      title: el.getAttribute("data-title") || "ARCHIVE_SLOT",
      baseX: Math.sin(phi) * Math.cos(theta) * dist,
      baseY: Math.cos(phi) * 0.86 * dist,
      baseZ: Math.sin(phi) * Math.sin(theta) * dist
    };
  });

  // 2. Build 3D Organic Neural Dendrite Network anchored from Soma (0,0,0) to every Card Node + fine twigs
  const branches = [];
  const pulses = [];

  function normalize3(x, y, z) {
    const len = Math.hypot(x, y, z) || 1;
    return { x: x / len, y: y / len, z: z / len };
  }

  function buildJitteredPath(start, end, segments, jitterScale) {
    const pts = [{ x: start.x, y: start.y, z: start.z }];
    for (let i = 1; i < segments; i++) {
      const t = i / segments;
      // Taper jitter near start & exact anchor endpoint so line connects cleanly to soma & card anchor
      const env = Math.sin(t * Math.PI);
      pts.push({
        x: start.x + (end.x - start.x) * t + (rng() - 0.5) * jitterScale * env,
        y: start.y + (end.y - start.y) * t + (rng() - 0.5) * jitterScale * env,
        z: start.z + (end.z - start.z) * t + (rng() - 0.5) * jitterScale * env
      });
    }
    pts.push({ x: end.x, y: end.y, z: end.z });
    return pts;
  }

  function addOrganicTwig(origin, dir, length, thickness, depth, ownerNodeId) {
    if (depth > 2) return;
    const segs = 4;
    const end = {
      x: origin.x + dir.x * length,
      y: origin.y + dir.y * length,
      z: origin.z + dir.z * length
    };
    const pts = buildJitteredPath(origin, end, segs, length * 0.22);
    const branchId = branches.length;
    branches.push({
      id: branchId,
      ownerNodeId,
      isPrimary: false,
      thickness,
      alphaBase: depth === 1 ? 0.26 : 0.14,
      points: pts,
      children: []
    });

    if (depth < 2) {
      const forks = rng() > 0.45 ? 2 : 1;
      for (let f = 0; f < forks; f++) {
        const nextDir = normalize3(
          dir.x + (rng() - 0.5) * 0.9,
          dir.y + (rng() - 0.5) * 0.9,
          dir.z + (rng() - 0.5) * 0.9
        );
        const childIdx = branches.length;
        addOrganicTwig(end, nextDir, length * (0.58 + rng() * 0.25), thickness * 0.65, depth + 1, ownerNodeId);
        if (branches[childIdx]) branches[branchId].children.push(childIdx);
      }
    }
  }

  // Build primary dendrite from soma -> each card anchor + continuing terminal filaments & mid-collaterals
  nodes.forEach((node) => {
    const soma = { x: 0, y: 0, z: 0 };
    const anchor = { x: node.baseX, y: node.baseY, z: node.baseZ };
    const mainPts = buildJitteredPath(soma, anchor, 6, 0.14);

    const primaryId = branches.length;
    branches.push({
      id: primaryId,
      ownerNodeId: node.id,
      isPrimary: true,
      thickness: node.isPlaceholder ? 1.0 : 1.55,
      alphaBase: node.isPlaceholder ? 0.28 : 0.58,
      points: mainPts,
      children: []
    });

    // Mid-branch organic collateral twig (matching delicate branching in reference image)
    const midPt = mainPts[Math.floor(mainPts.length * (0.45 + rng() * 0.2))];
    const baseDir = normalize3(node.baseX, node.baseY, node.baseZ);
    const sideDir = normalize3(
      baseDir.x + (rng() - 0.5) * 1.25,
      baseDir.y + (rng() - 0.5) * 1.25,
      baseDir.z + (rng() - 0.5) * 1.25
    );
    const midChildId = branches.length;
    addOrganicTwig(midPt, sideDir, 0.36 + rng() * 0.28, 0.72, 1, node.id);
    if (branches[midChildId]) branches[primaryId].children.push(midChildId);

    // Terminal fine extensions continuing outward past the card anchor
    const extCount = node.isPlaceholder ? 1 : 2;
    for (let e = 0; e < extCount; e++) {
      const extDir = normalize3(
        baseDir.x + (rng() - 0.5) * 0.85,
        baseDir.y + (rng() - 0.5) * 0.85,
        baseDir.z + (rng() - 0.5) * 0.85
      );
      const extChildId = branches.length;
      addOrganicTwig(anchor, extDir, 0.34 + rng() * 0.32, 0.65, 1, node.id);
      if (branches[extChildId]) branches[primaryId].children.push(extChildId);
    }
  });

  // Add 6 extra pure ambient long dendrites reaching outward toward the screen edges
  for (let i = 0; i < 6; i++) {
    const phi = Math.acos(1 - (2 * (i + 0.5)) / 6);
    const theta = i * 2.39996 + 0.7;
    const dir = {
      x: Math.sin(phi) * Math.cos(theta),
      y: Math.cos(phi),
      z: Math.sin(phi) * Math.sin(theta)
    };
    const end = { x: dir.x * 1.55, y: dir.y * 1.45, z: dir.z * 1.55 };
    const pts = buildJitteredPath({ x: 0, y: 0, z: 0 }, end, 7, 0.18);
    const bId = branches.length;
    branches.push({
      id: bId,
      ownerNodeId: -1,
      isPrimary: true,
      thickness: 1.05,
      alphaBase: 0.3,
      points: pts,
      children: []
    });
    const forkPt = pts[4];
    const forkDir = normalize3(
      dir.x + (rng() - 0.5) * 1.1,
      dir.y + (rng() - 0.5) * 1.1,
      dir.z + (rng() - 0.5) * 1.1
    );
    const cId = branches.length;
    addOrganicTwig(forkPt, forkDir, 0.45, 0.6, 1, -1);
    if (branches[cId]) branches[bId].children.push(cId);
  }

  const primaryBranches = branches.filter((b) => b.isPrimary);

  function spawnPulse(branchId) {
    if (pulses.length > 34 || !primaryBranches.length) return;
    const chosen =
      typeof branchId === "number"
        ? branches[branchId]
        : primaryBranches[Math.floor(Math.random() * primaryBranches.length)];
    if (!chosen) return;

    pulses.push({
      branchId: chosen.id,
      t: 0,
      speed: 0.0085 + Math.random() * 0.009,
      intensity: chosen.isPrimary ? 0.95 : 0.65
    });
  }

  for (let i = 0; i < 10; i++) spawnPulse();

  function rotatePoint(x, y, z, rx, ry) {
    const cosY = Math.cos(ry);
    const sinY = Math.sin(ry);
    const x1 = x * cosY + z * sinY;
    const z1 = -x * sinY + z * cosY;

    const cosX = Math.cos(rx);
    const sinX = Math.sin(rx);
    const y2 = y * cosX - z1 * sinX;
    const z2 = y * sinX + z1 * cosX;

    return { x: x1, y: y2, z: z2 };
  }

  function project3D(pt, radius, fov, cx, cy) {
    const r = rotatePoint(pt.x * radius, pt.y * radius, pt.z * radius, rotX, rotY);
    const perspective = fov / Math.max(180, fov - r.z);
    return {
      sx: cx + r.x * perspective,
      sy: cy + r.y * perspective,
      z: r.z,
      perspective,
      depthNorm: Math.max(0, Math.min(1, (r.z / radius + 1) * 0.5))
    };
  }

  function resize() {
    vw = window.innerWidth;
    vh = window.innerHeight;
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    if (netCanvas && ctx) {
      netCanvas.width = Math.floor(vw * dpr);
      netCanvas.height = Math.floor(vh * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
  }

  function focusNodeByRealIndex(rIdx, openModal = true) {
    const targetNode = nodes.find((n) => n.realIdx === rIdx);
    if (!targetNode) return;
    currentRealIndex = rIdx;
    selectedNodeId = targetNode.id;

    // Rotate 3D neural network so the selected dot faces directly front
    const desiredY = -Math.atan2(targetNode.baseX, targetNode.baseZ);
    const zAfterY =
      -targetNode.baseX * Math.sin(desiredY) + targetNode.baseZ * Math.cos(desiredY);
    const desiredX = Math.atan2(targetNode.baseY, zAfterY);

    targetRotY = desiredY;
    targetRotX = Math.max(-0.85, Math.min(0.85, desiredX));

    // Smoothly zoom into the selected dot and shift it to the left half of the viewport
    targetZoom = vw >= 900 ? 1.58 : 1.24;
    targetPanX = vw >= 900 ? -vw * 0.23 : 0;
    targetPanY = vw >= 900 ? 0 : -vh * 0.22;

    nodes.forEach((n) => {
      n.el.classList.toggle("is-selected", n.id === selectedNodeId);
    });

    if (activeNodeEl) {
      activeNodeEl.textContent = targetNode.title.toUpperCase();
    }

    quickNavBtns.forEach((btn) => {
      btn.classList.toggle("active", Number(btn.getAttribute("data-orbit-jump")) === rIdx);
    });

    // Fire an action-potential pulse along this node's neural branch
    const ownerBranch = branches.find((b) => b.isPrimary && b.ownerNodeId === targetNode.id);
    if (ownerBranch) spawnPulse(ownerBranch.id);

    if (openModal) {
      openInspector(rIdx);
    }
  }

  function openInspector(rIdx) {
    if (!inspectorBackdrop || !inspectorBody) return;
    const card = realCards[rIdx];
    if (!card) return;
    const tpl = card.querySelector("template.orbit-detail-template");
    if (!tpl) return;

    currentRealIndex = rIdx;
    inspectorBody.innerHTML = tpl.innerHTML;
    if (inspectorCounter) {
      inspectorCounter.textContent = `${String(rIdx + 1).padStart(2, "0")} / ${String(
        realCards.length
      ).padStart(2, "0")}`;
    }
    stage.classList.add("has-inspector");
    inspectorBackdrop.hidden = false;
    requestAnimationFrame(() => {
      inspectorBackdrop.classList.add("is-open");
    });
    inspectorOpen = true;

    if (typeof window.__bindPortfolioContactForm === "function") {
      window.__bindPortfolioContactForm(inspectorBody);
    }
  }

  function closeInspector() {
    if (!inspectorBackdrop) return;
    inspectorBackdrop.classList.remove("is-open");
    stage.classList.remove("has-inspector");
    inspectorOpen = false;
    selectedNodeId = -1;
    targetRotX = null;
    targetRotY = null;
    targetZoom = 1.0;
    targetPanX = 0;
    targetPanY = 0;

    nodes.forEach((n) => n.el.classList.remove("is-selected"));
    quickNavBtns.forEach((btn) => btn.classList.remove("active"));
    if (activeNodeEl) activeNodeEl.textContent = "STANDBY";

    setTimeout(() => {
      if (!inspectorOpen) inspectorBackdrop.hidden = true;
    }, 260);
  }

  // Seamless Single-Canvas Mode Transition: Home (/) <-> Projects (/projects)
  function updateLangLinksForPath(basePath) {
    const enLink = document.querySelector('[data-lang-link="en"]');
    const idLink = document.querySelector('[data-lang-link="id"]');
    if (enLink) enLink.setAttribute("href", `${basePath}?lang=en`);
    if (idLink) idLink.setAttribute("href", `${basePath}?lang=id`);
  }

  function setStageMode(nextMode, pushHistory = true) {
    if (nextMode !== "home" && nextMode !== "projects") return;
    if (mode === nextMode) return;
    mode = nextMode;
    stage.setAttribute("data-mode", mode);

    if (mode === "home") {
      if (inspectorOpen) closeInspector();
      hoveredNodeId = -1;
      selectedNodeId = -1;
      targetRotX = null;
      targetRotY = null;
      targetZoom = 0.92;
      targetPanX = 0;
      targetPanY = 0;
      const homeTitle = stage.getAttribute("data-home-title");
      const homeHref = stage.getAttribute("data-home-href") || "/";
      if (homeTitle) document.title = homeTitle;
      if (pushHistory) window.history.pushState({ mode: "home" }, "", homeHref);
      updateLangLinksForPath("/");
    } else {
      velX *= 0.25;
      velY *= 0.25;
      targetZoom = 1.0;
      targetPanX = 0;
      targetPanY = 0;
      const projTitle = stage.getAttribute("data-projects-title");
      const projHref = stage.getAttribute("data-projects-href") || "/projects";
      if (projTitle) document.title = projTitle;
      if (pushHistory) window.history.pushState({ mode: "projects" }, "", projHref);
      updateLangLinksForPath("/projects");
    }
  }

  if (homeProjectsBtn) {
    homeProjectsBtn.addEventListener("click", () => setStageMode("projects", true));
  }
  if (returnHomeBtn) {
    returnHomeBtn.addEventListener("click", () => setStageMode("home", true));
  }
  if (somaBtn) {
    somaBtn.addEventListener("click", () => {
      if (mode !== "projects") return;
      setStageMode("home", true);
    });
  }
  window.addEventListener("popstate", () => {
    const isProjPath = window.location.pathname.replace(/\/+$/, "") === "/projects";
    setStageMode(isProjPath ? "projects" : "home", false);
  });

  // Pointer Orbit Handlers (dragging allowed on canvas in both modes)
  stage.addEventListener("pointerdown", (e) => {
    if (e.target.closest("a, button, .orbit-hud, .orbit-inspector-modal, .home-column")) return;
    isDragging = true;
    dragMoved = 0;
    if (!inspectorOpen) {
      targetRotX = null;
      targetRotY = null;
    }
    lastPointerX = e.clientX;
    lastPointerY = e.clientY;
    stage.classList.add("is-dragging");
  });

  window.addEventListener("pointermove", (e) => {
    if (!isDragging) return;
    const dx = e.clientX - lastPointerX;
    const dy = e.clientY - lastPointerY;
    dragMoved += Math.abs(dx) + Math.abs(dy);
    lastPointerX = e.clientX;
    lastPointerY = e.clientY;

    if (dragMoved > 6) {
      targetRotX = null;
      targetRotY = null;
    }
    velY = dx * 0.0042;
    velX = -dy * 0.0036;
    rotY += velY;
    rotX = Math.max(-1.05, Math.min(1.05, rotX + velX));
  });

  window.addEventListener("pointerup", (e) => {
    if (!isDragging) return;
    isDragging = false;
    stage.classList.remove("is-dragging");
    // Clicking empty background space on the left while inspector is open closes & zooms back out
    if (inspectorOpen && dragMoved <= 6 && !e.target.closest(".orbit-card, .orbit-inspector-modal, .orbit-hud")) {
      closeInspector();
    }
  });

  // Wheel Depth Zoom (active in Projects mode only; ignore scroll inside right-side card)
  stage.addEventListener(
    "wheel",
    (e) => {
      if (mode !== "projects") return;
      if (e.target.closest(".orbit-inspector-modal")) return;
      e.preventDefault();
      targetZoom = Math.max(0.68, Math.min(1.85, targetZoom - e.deltaY * 0.0008));
    },
    { passive: false }
  );

  // Card Hover & Click (active only in Projects mode)
  nodes.forEach((node) => {
    node.el.addEventListener("pointerenter", () => {
      if (mode !== "projects") return;
      hoveredNodeId = node.id;
      if (activeNodeEl) {
        activeNodeEl.textContent = node.title.toUpperCase();
      }
      const ownerBranch = branches.find((b) => b.isPrimary && b.ownerNodeId === node.id);
      if (ownerBranch) spawnPulse(ownerBranch.id);
    });
    node.el.addEventListener("pointerleave", () => {
      if (hoveredNodeId === node.id) hoveredNodeId = -1;
      if (activeNodeEl && !inspectorOpen) {
        activeNodeEl.textContent = "STANDBY";
      }
    });
    node.el.addEventListener("click", (e) => {
      if (mode !== "projects") return;
      if (dragMoved > 10) {
        e.preventDefault();
        return;
      }
      if (node.isPlaceholder) return;
      focusNodeByRealIndex(node.realIdx, true);
    });
  });

  // Quick Index Dock Buttons
  quickNavBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const idx = Number(btn.getAttribute("data-orbit-jump"));
      if (!Number.isNaN(idx)) {
        focusNodeByRealIndex(idx, true);
      }
    });
  });

  // Topic filter pills on /blog
  const orbitTopicPills = Array.from(document.querySelectorAll(".orbit-topic-pill[data-topic]"));
  if (orbitTopicPills.length) {
    let selectedTopic = null;
    orbitTopicPills.forEach((pill) => {
      pill.addEventListener("click", () => {
        const t = pill.getAttribute("data-topic");
        selectedTopic = selectedTopic === t ? null : t;
        orbitTopicPills.forEach((p) =>
          p.classList.toggle("active", p.getAttribute("data-topic") === selectedTopic)
        );
        realCards.forEach((card) => {
          const tags = (card.getAttribute("data-tags") || "").split(",");
          const dimmed = Boolean(selectedTopic && !tags.includes(selectedTopic));
          card.classList.toggle("is-filtered-out", dimmed);
        });
      });
    });
  }

  // Inspector controls
  if (inspectorCloseBtn) inspectorCloseBtn.addEventListener("click", closeInspector);
  if (inspectorBackdrop) {
    inspectorBackdrop.addEventListener("click", (e) => {
      if (e.target === inspectorBackdrop) closeInspector();
    });
  }
  if (inspectorPrevBtn) {
    inspectorPrevBtn.addEventListener("click", () => {
      const prev = (currentRealIndex - 1 + realCards.length) % realCards.length;
      focusNodeByRealIndex(prev, true);
    });
  }
  if (inspectorNextBtn) {
    inspectorNextBtn.addEventListener("click", () => {
      const next = (currentRealIndex + 1) % realCards.length;
      focusNodeByRealIndex(next, true);
    });
  }
  window.addEventListener("keydown", (e) => {
    if (!inspectorOpen) return;
    if (e.key === "Escape") closeInspector();
    if (e.key === "ArrowLeft" && inspectorPrevBtn) inspectorPrevBtn.click();
    if (e.key === "ArrowRight" && inspectorNextBtn) inspectorNextBtn.click();
  });

  function drawSomaCore(x, y, time) {
    const breathe = 1 + Math.sin(time * 0.0018) * 0.06;

    // Wide warm Claude-orange atmospheric aura (#d97757)
    const outer = ctx.createRadialGradient(x, y, 2, x, y, 88 * breathe);
    outer.addColorStop(0, "rgba(217, 119, 87, 0.52)");
    outer.addColorStop(0.26, "rgba(217, 119, 87, 0.22)");
    outer.addColorStop(0.58, "rgba(217, 119, 87, 0.06)");
    outer.addColorStop(1, "rgba(28, 28, 31, 0)");
    ctx.fillStyle = outer;
    ctx.beginPath();
    ctx.arc(x, y, 88 * breathe, 0, Math.PI * 2);
    ctx.fill();

    // Inner bright Claude-orange soma star core
    const core = ctx.createRadialGradient(x, y, 0, x, y, 20 * breathe);
    core.addColorStop(0, "rgba(255, 224, 208, 0.98)");
    core.addColorStop(0.32, "rgba(217, 119, 87, 0.94)");
    core.addColorStop(0.7, "rgba(217, 119, 87, 0.36)");
    core.addColorStop(1, "rgba(217, 119, 87, 0)");
    ctx.fillStyle = core;
    ctx.beginPath();
    ctx.arc(x, y, 20 * breathe, 0, Math.PI * 2);
    ctx.fill();
  }

  function renderLoop(time) {
    const targetMix = mode === "projects" ? 1 : 0;
    modeMix += (targetMix - modeMix) * 0.08;

    zoom += (targetZoom - zoom) * 0.085;
    panX += (targetPanX - panX) * 0.085;
    panY += (targetPanY - panY) * 0.085;

    if (targetRotX !== null && targetRotY !== null) {
      rotX += (targetRotX - rotX) * 0.09;
      rotY += (targetRotY - rotY) * 0.09;
    } else if (!isDragging) {
      rotY += velY;
      rotX = Math.max(-1.05, Math.min(1.05, rotX + velX));
      velX *= 0.9;
      velY *= 0.9;
      if (Math.abs(velX) < 0.00005) velX = 0;
      if (Math.abs(velY) < 0.00005) velY = 0;

      // Gentle slow rotation ONLY in Homepage mode; stationary in Projects mode
      if (mode === "home" && !prefersReducedMotion && Math.abs(velY) < 0.0002) {
        rotY += 0.00075;
      }
    }

    const baseRadius = Math.min(vw * 0.36, vh * 0.39, 390) * zoom;
    const fov = 940;
    const homeCx = vw >= 1024 ? vw * 0.31 : vw * 0.5;
    const homeCy = vw >= 1024 ? vh * 0.52 : vh * 0.33;
    const projCx = vw * 0.5 + panX;
    const projCy = vh * 0.51 + panY;

    const cx = homeCx + (projCx - homeCx) * modeMix;
    const cy = homeCy + (projCy - homeCy) * modeMix;

    // 1. Render 3D Organic Neural Dendrite Network on Canvas
    if (ctx) {
      ctx.clearRect(0, 0, vw, vh);
      ctx.lineCap = "round";
      ctx.lineJoin = "round";

      const projectedBranches = branches.map((b) => ({
        branch: b,
        pts: b.points.map((pt) => project3D(pt, baseRadius, fov, cx, cy))
      }));

      // Draw filaments back-to-front by average depth
      for (const { branch, pts } of projectedBranches) {
        const isHighlighted =
          (hoveredNodeId !== -1 && branch.ownerNodeId === hoveredNodeId) ||
          (selectedNodeId !== -1 && branch.ownerNodeId === selectedNodeId);

        for (let i = 0; i < pts.length - 1; i++) {
          const p0 = pts[i];
          const p1 = pts[i + 1];
          const avgDepth = (p0.depthNorm + p1.depthNorm) * 0.5;
          const progress = i / (pts.length - 1);
          const taper = branch.isPrimary ? 1 - progress * 0.42 : 1 - progress * 0.55;
          const w = Math.max(0.35, branch.thickness * taper * p0.perspective);
          const alpha = Math.min(
            0.92,
            (isHighlighted ? branch.alphaBase * 1.65 : branch.alphaBase) *
              (0.28 + avgDepth * 0.85)
          );

          // Soft luminescence pass
          ctx.strokeStyle = isHighlighted
            ? `rgba(217, 119, 87, ${(alpha * 0.35).toFixed(3)})`
            : `rgba(226, 226, 232, ${(alpha * 0.14).toFixed(3)})`;
          ctx.lineWidth = w * 3.1;
          ctx.beginPath();
          ctx.moveTo(p0.sx, p0.sy);
          ctx.lineTo(p1.sx, p1.sy);
          ctx.stroke();

          // Crisp silver-white neural filament
          ctx.strokeStyle = isHighlighted
            ? `rgba(245, 165, 134, ${alpha.toFixed(3)})`
            : `rgba(235, 235, 240, ${alpha.toFixed(3)})`;
          ctx.lineWidth = w;
          ctx.beginPath();
          ctx.moveTo(p0.sx, p0.sy);
          ctx.lineTo(p1.sx, p1.sy);
          ctx.stroke();
        }
      }

      // Spawn & animate traveling synaptic action-potential pulses
      if (Math.random() < 0.055) spawnPulse();

      for (let i = pulses.length - 1; i >= 0; i--) {
        const pulse = pulses[i];
        pulse.t += pulse.speed;
        const proj = projectedBranches[pulse.branchId];
        if (!proj) {
          pulses.splice(i, 1);
          continue;
        }

        if (pulse.t >= 1) {
          const children = proj.branch.children;
          for (const cId of children) {
            if (Math.random() < 0.72 && pulses.length < 36) {
              pulses.push({
                branchId: cId,
                t: 0,
                speed: pulse.speed * (0.95 + Math.random() * 0.15),
                intensity: pulse.intensity * 0.72
              });
            }
          }
          pulses.splice(i, 1);
          continue;
        }

        const pts = proj.pts;
        const scaled = pulse.t * (pts.length - 1);
        const idx = Math.floor(scaled);
        const frac = scaled - idx;
        const a = pts[idx];
        const b = pts[Math.min(idx + 1, pts.length - 1)];
        const px = a.sx + (b.sx - a.sx) * frac;
        const py = a.sy + (b.sy - a.sy) * frac;
        const depthFade = 0.35 + a.depthNorm * 0.65;
        const r = (7.5 + 3.5 * a.depthNorm) * pulse.intensity;

        const g = ctx.createRadialGradient(px, py, 0, px, py, r);
        g.addColorStop(0, `rgba(255, 255, 255, ${(0.92 * pulse.intensity * depthFade).toFixed(2)})`);
        g.addColorStop(0.38, `rgba(232, 232, 240, ${(0.34 * pulse.intensity * depthFade).toFixed(2)})`);
        g.addColorStop(1, "rgba(232, 232, 240, 0)");
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(px, py, r, 0, Math.PI * 2);
        ctx.fill();
      }

      // Draw central soma star core
      drawSomaCore(cx, cy, time || 0);
    }

    // Position clickable central Claude-orange soma hotspot
    if (somaBtn) {
      somaBtn.style.transform = `translate3d(${cx.toFixed(1)}px, ${cy.toFixed(
        1
      )}px, 0) translate(-50%, -50%)`;
      somaBtn.style.opacity = modeMix.toFixed(3);
      somaBtn.style.pointerEvents = mode === "projects" ? "auto" : "none";
    }

    // 2. Project & Anchor 3D Cards directly onto their synaptic dendrite nodes
    for (const node of nodes) {
      const p = project3D(
        { x: node.baseX, y: node.baseY, z: node.baseZ },
        baseRadius,
        fov,
        cx,
        cy
      );

      // Draw luminous warm white-gold anchor glow on canvas right at each active node
      if (ctx) {
        const isHovered = hoveredNodeId === node.id || selectedNodeId === node.id;
        if (!node.isPlaceholder) {
          const pulseScale = 1 + Math.sin((time || 0) * 0.0032 + node.id * 1.1) * 0.12;
          const glowR = (selectedNodeId === node.id ? 34 : isHovered ? 24 : 16) * p.perspective * pulseScale;
          const g = ctx.createRadialGradient(p.sx, p.sy, 0, p.sx, p.sy, glowR);
          g.addColorStop(0, `rgba(255, 252, 238, ${(0.75 + p.depthNorm * 0.25).toFixed(2)})`);
          g.addColorStop(0.32, `rgba(255, 225, 148, ${(isHovered ? 0.85 : 0.48 + p.depthNorm * 0.28).toFixed(2)})`);
          g.addColorStop(0.68, `rgba(242, 198, 102, ${(isHovered ? 0.3 : 0.14).toFixed(2)})`);
          g.addColorStop(1, "rgba(242, 198, 102, 0)");
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.arc(p.sx, p.sy, glowR, 0, Math.PI * 2);
          ctx.fill();
        } else {
          const dotR = 4.5 * p.perspective;
          const g = ctx.createRadialGradient(p.sx, p.sy, 0, p.sx, p.sy, dotR);
          g.addColorStop(0, `rgba(235, 235, 240, ${(0.18 + p.depthNorm * 0.32).toFixed(2)})`);
          g.addColorStop(1, "rgba(235, 235, 240, 0)");
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.arc(p.sx, p.sy, dotR, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      const dotScale = (node.isPlaceholder ? 0.65 : 0.85) * p.perspective * (0.78 + p.depthNorm * 0.32);
      const baseAlpha = node.isPlaceholder
        ? 0.18 + p.depthNorm * 0.32
        : 0.42 + p.depthNorm * 0.58;
      const filteredOut = node.el.classList.contains("is-filtered-out");
      const finalAlpha = filteredOut ? baseAlpha * 0.16 : baseAlpha;
      const zIdx = Math.round(p.depthNorm * 200);

      node.el.style.zIndex = String(zIdx);
      node.el.style.opacity = (finalAlpha * modeMix).toFixed(3);
      node.el.style.transform = `translate3d(${p.sx.toFixed(1)}px, ${p.sy.toFixed(
        1
      )}px, 0) translate(-50%, -50%) scale(${dotScale.toFixed(3)})`;
      node.el.style.pointerEvents =
        mode === "projects" && !node.isPlaceholder && p.depthNorm > 0.16 && !filteredOut
          ? "auto"
          : "none";
    }

    requestAnimationFrame(renderLoop);
  }

  window.addEventListener("resize", resize);
  resize();
  requestAnimationFrame(renderLoop);
})();
