/**
 * 3D Rotating Project Dendrite Network for Homepage Background
 * Uses the exact same Claude-orange soma core, 3D branching dendrite geometry,
 * and warm white-gold node dots as /projects — rotates smoothly (plus optional drag),
 * with non-clickable nodes. Glides smoothly toward center when entering /projects.
 */
(function () {
  const canvas = document.getElementById("neural-canvas");
  if (!canvas) return;

  const ctx = canvas.getContext("2d");
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  let vw = window.innerWidth;
  let vh = window.innerHeight;
  let dpr = 1;

  let rotX = -0.1;
  let rotY = 0.16;
  let velX = 0;
  let velY = 0;
  let isDragging = false;
  let lastX = 0;
  let lastY = 0;

  let enteringProjects = false;
  let centerMix = 0; // 0 = homepage left offset, 1 = centered for /projects transition

  function createRng(seed) {
    let s = seed >>> 0;
    return function () {
      s = (s * 1664525 + 1013904223) >>> 0;
      return s / 4294967296;
    };
  }

  const rng = createRng(13092003);
  const realCount = 7;
  const totalCount = 16;

  // Match the exact 3D node geometry of /projects
  const nodes = [];
  for (let idx = 0; idx < totalCount; idx++) {
    const isPlaceholder = idx >= realCount;
    if (!isPlaceholder) {
      const t = idx / Math.max(1, realCount - 1);
      const y = 0.64 - t * 1.28;
      const radiusAtY = Math.sqrt(Math.max(0.14, 1 - y * y * 0.85));
      const angle = (idx - (realCount - 1) / 2) * ((Math.PI * 1.48) / Math.max(2, realCount - 1));
      const dist = 0.86 + (idx % 2 === 0 ? 0.12 : -0.04);
      nodes.push({
        id: idx,
        isPlaceholder: false,
        x: Math.sin(angle) * radiusAtY * dist,
        y: y * dist,
        z: Math.cos(angle) * radiusAtY * dist
      });
    } else {
      const k = idx + 0.5;
      const phi = Math.acos(1 - (2 * k) / totalCount);
      const theta = Math.PI * (1 + Math.sqrt(5)) * k + 2.1;
      const dist = 0.94 + rng() * 0.24;
      nodes.push({
        id: idx,
        isPlaceholder: true,
        x: Math.sin(phi) * Math.cos(theta) * dist,
        y: Math.cos(phi) * 0.86 * dist,
        z: Math.sin(phi) * Math.sin(theta) * dist
      });
    }
  }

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

  function addOrganicTwig(origin, dir, length, thickness, depth) {
    if (depth > 2) return;
    const end = {
      x: origin.x + dir.x * length,
      y: origin.y + dir.y * length,
      z: origin.z + dir.z * length
    };
    const pts = buildJitteredPath(origin, end, 4, length * 0.22);
    const branchId = branches.length;
    branches.push({
      id: branchId,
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
        addOrganicTwig(end, nextDir, length * (0.58 + rng() * 0.25), thickness * 0.65, depth + 1);
        if (branches[childIdx]) branches[branchId].children.push(childIdx);
      }
    }
  }

  nodes.forEach((node) => {
    const soma = { x: 0, y: 0, z: 0 };
    const anchor = { x: node.x, y: node.y, z: node.z };
    const mainPts = buildJitteredPath(soma, anchor, 6, 0.14);
    const primaryId = branches.length;

    branches.push({
      id: primaryId,
      isPrimary: true,
      thickness: node.isPlaceholder ? 1.0 : 1.55,
      alphaBase: node.isPlaceholder ? 0.28 : 0.56,
      points: mainPts,
      children: []
    });

    const midPt = mainPts[Math.floor(mainPts.length * (0.45 + rng() * 0.2))];
    const baseDir = normalize3(node.x, node.y, node.z);
    const sideDir = normalize3(
      baseDir.x + (rng() - 0.5) * 1.25,
      baseDir.y + (rng() - 0.5) * 1.25,
      baseDir.z + (rng() - 0.5) * 1.25
    );
    const midChildId = branches.length;
    addOrganicTwig(midPt, sideDir, 0.36 + rng() * 0.28, 0.72, 1);
    if (branches[midChildId]) branches[primaryId].children.push(midChildId);

    const extCount = node.isPlaceholder ? 1 : 2;
    for (let e = 0; e < extCount; e++) {
      const extDir = normalize3(
        baseDir.x + (rng() - 0.5) * 0.85,
        baseDir.y + (rng() - 0.5) * 0.85,
        baseDir.z + (rng() - 0.5) * 0.85
      );
      const extChildId = branches.length;
      addOrganicTwig(anchor, extDir, 0.34 + rng() * 0.32, 0.65, 1);
      if (branches[extChildId]) branches[primaryId].children.push(extChildId);
    }
  });

  const primaryBranches = branches.filter((b) => b.isPrimary);

  function spawnPulse() {
    if (pulses.length > 28 || !primaryBranches.length) return;
    const chosen = primaryBranches[Math.floor(Math.random() * primaryBranches.length)];
    pulses.push({
      branchId: chosen.id,
      t: 0,
      speed: 0.0085 + Math.random() * 0.009,
      intensity: 0.9
    });
  }

  for (let i = 0; i < 8; i++) spawnPulse();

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
      perspective,
      depthNorm: Math.max(0, Math.min(1, (r.z / radius + 1) * 0.5))
    };
  }

  function resize() {
    vw = window.innerWidth;
    vh = window.innerHeight;
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.floor(vw * dpr);
    canvas.height = Math.floor(vh * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function drawSomaCore(x, y, time) {
    const breathe = 1 + Math.sin(time * 0.0018) * 0.06;

    const outer = ctx.createRadialGradient(x, y, 2, x, y, 88 * breathe);
    outer.addColorStop(0, "rgba(217, 119, 87, 0.52)");
    outer.addColorStop(0.26, "rgba(217, 119, 87, 0.22)");
    outer.addColorStop(0.58, "rgba(217, 119, 87, 0.06)");
    outer.addColorStop(1, "rgba(28, 28, 31, 0)");
    ctx.fillStyle = outer;
    ctx.beginPath();
    ctx.arc(x, y, 88 * breathe, 0, Math.PI * 2);
    ctx.fill();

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

  function render(time) {
    ctx.clearRect(0, 0, vw, vh);

    if (enteringProjects) {
      centerMix += (1 - centerMix) * 0.14;
    }

    if (!isDragging) {
      rotY += velY;
      rotX = Math.max(-0.95, Math.min(0.95, rotX + velX));
      velX *= 0.92;
      velY *= 0.92;
      if (!prefersReducedMotion && Math.abs(velY) < 0.0002) {
        rotY += 0.00075;
      }
    }

    const baseCx = vw >= 1024 ? vw * 0.31 : vw * 0.5;
    const baseCy = vw >= 1024 ? vh * 0.52 : vh * 0.33;
    const cx = baseCx + (vw * 0.5 - baseCx) * centerMix;
    const cy = baseCy + (vh * 0.51 - baseCy) * centerMix;

    const baseRadius = Math.min(vw * 0.33, vh * 0.36, 355) * (1 + centerMix * 0.1);
    const fov = 940;

    ctx.lineCap = "round";
    ctx.lineJoin = "round";

    const projectedBranches = branches.map((b) => ({
      branch: b,
      pts: b.points.map((pt) => project3D(pt, baseRadius, fov, cx, cy))
    }));

    for (const { branch, pts } of projectedBranches) {
      for (let i = 0; i < pts.length - 1; i++) {
        const p0 = pts[i];
        const p1 = pts[i + 1];
        const avgDepth = (p0.depthNorm + p1.depthNorm) * 0.5;
        const progress = i / (pts.length - 1);
        const taper = branch.isPrimary ? 1 - progress * 0.42 : 1 - progress * 0.55;
        const w = Math.max(0.35, branch.thickness * taper * p0.perspective);
        const alpha = Math.min(0.85, branch.alphaBase * (0.28 + avgDepth * 0.82));

        ctx.strokeStyle = `rgba(226, 226, 232, ${(alpha * 0.14).toFixed(3)})`;
        ctx.lineWidth = w * 3.0;
        ctx.beginPath();
        ctx.moveTo(p0.sx, p0.sy);
        ctx.lineTo(p1.sx, p1.sy);
        ctx.stroke();

        ctx.strokeStyle = `rgba(235, 235, 240, ${alpha.toFixed(3)})`;
        ctx.lineWidth = w;
        ctx.beginPath();
        ctx.moveTo(p0.sx, p0.sy);
        ctx.lineTo(p1.sx, p1.sy);
        ctx.stroke();
      }
    }

    // Traveling pulses
    if (!prefersReducedMotion && Math.random() < 0.045) spawnPulse();

    for (let i = pulses.length - 1; i >= 0; i--) {
      const pulse = pulses[i];
      pulse.t += pulse.speed;
      const proj = projectedBranches[pulse.branchId];
      if (!proj) {
        pulses.splice(i, 1);
        continue;
      }

      if (pulse.t >= 1) {
        for (const cId of proj.branch.children) {
          if (Math.random() < 0.65 && pulses.length < 30) {
            pulses.push({
              branchId: cId,
              t: 0,
              speed: pulse.speed * (0.95 + Math.random() * 0.15),
              intensity: pulse.intensity * 0.7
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
      const r = (7 + 3 * a.depthNorm) * pulse.intensity;

      const g = ctx.createRadialGradient(px, py, 0, px, py, r);
      g.addColorStop(0, `rgba(255, 255, 255, ${(0.88 * pulse.intensity * depthFade).toFixed(2)})`);
      g.addColorStop(0.4, `rgba(232, 232, 240, ${(0.3 * pulse.intensity * depthFade).toFixed(2)})`);
      g.addColorStop(1, "rgba(232, 232, 240, 0)");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(px, py, r, 0, Math.PI * 2);
      ctx.fill();
    }

    // Draw non-clickable warm white-gold project dots along the 3D branches
    for (const node of nodes) {
      const p = project3D(node, baseRadius, fov, cx, cy);
      if (!node.isPlaceholder) {
        const pulseScale = 1 + Math.sin((time || 0) * 0.003 + node.id) * 0.1;
        const glowR = 14 * p.perspective * pulseScale;
        const g = ctx.createRadialGradient(p.sx, p.sy, 0, p.sx, p.sy, glowR);
        g.addColorStop(0, `rgba(255, 252, 238, ${(0.72 + p.depthNorm * 0.26).toFixed(2)})`);
        g.addColorStop(0.35, `rgba(255, 224, 146, ${(0.44 + p.depthNorm * 0.28).toFixed(2)})`);
        g.addColorStop(1, "rgba(242, 198, 102, 0)");
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(p.sx, p.sy, glowR, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = `rgba(255, 248, 220, ${(0.55 + p.depthNorm * 0.45).toFixed(2)})`;
        ctx.beginPath();
        ctx.arc(p.sx, p.sy, Math.max(2.2, 3.6 * p.perspective), 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.fillStyle = `rgba(235, 235, 240, ${(0.12 + p.depthNorm * 0.22).toFixed(2)})`;
        ctx.beginPath();
        ctx.arc(p.sx, p.sy, Math.max(1.2, 1.8 * p.perspective), 0, Math.PI * 2);
        ctx.fill();
      }
    }

    drawSomaCore(cx, cy, time || 0);

    if (!prefersReducedMotion) {
      requestAnimationFrame(render);
    }
  }

  // Allow rotating the homepage dendrite by dragging, without clicking any dot
  canvas.addEventListener("pointerdown", (e) => {
    isDragging = true;
    lastX = e.clientX;
    lastY = e.clientY;
  });

  window.addEventListener("pointermove", (e) => {
    if (!isDragging) return;
    const dx = e.clientX - lastX;
    const dy = e.clientY - lastY;
    lastX = e.clientX;
    lastY = e.clientY;
    velY = dx * 0.004;
    velX = -dy * 0.0035;
    rotY += velY;
    rotX = Math.max(-0.95, Math.min(0.95, rotX + velX));
  });

  window.addEventListener("pointerup", () => {
    isDragging = false;
  });

  window.addEventListener("portfolio:enter-projects", () => {
    enteringProjects = true;
  });

  window.addEventListener("resize", resize);
  resize();
  requestAnimationFrame(render);
})();
