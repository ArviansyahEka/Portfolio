/**
 * Interactive Bioluminescent Neural Canvas
 * Renders an organic soma + branching dendrite network with traveling synaptic impulses
 * and subtle cursor-reactive parallax/attraction, matching raflymaulana.com's NeuralCanvas.
 */
(function () {
  const canvas = document.getElementById("neural-canvas");
  if (!canvas) return;

  const ctx = canvas.getContext("2d");
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  let width = 0;
  let height = 0;
  let dpr = 1;
  let branches = [];
  let pulses = [];

  const pointer = {
    x: 0,
    y: 0,
    targetX: 0,
    targetY: 0,
    active: false
  };

  // Deterministic seeded PRNG so the neuron silhouette has balanced sculptural composition
  function createRng(seed) {
    let s = seed >>> 0;
    return function () {
      s = (s * 1664525 + 1013904223) >>> 0;
      return s / 4294967296;
    };
  }

  function getSomaOrigin() {
    if (width >= 1024) {
      return { x: width * 0.31, y: height * 0.53 };
    }
    return { x: width * 0.46, y: height * 0.34 };
  }

  function buildNeuronTree() {
    const rng = createRng(20261225);
    branches = [];
    pulses = [];

    const origin = getSomaOrigin();
    const baseRadius = Math.min(width, height) * (width >= 1024 ? 0.36 : 0.32);

    // 10 asymmetric primary dendrite/axon angles modeled after biological multipolar neurons
    const rootAngles = [
      -1.72, -1.46, -0.95, -0.32, 0.34,
      0.48, 1.38, 1.78, 2.38, 2.86
    ];

    function growBranch(startX, startY, angle, length, thickness, depth, parentId) {
      const steps = 7;
      const points = [{ baseX: startX, baseY: startY, phase: rng() * Math.PI * 2 }];
      let cx = startX;
      let cy = startY;
      let curAngle = angle;
      const stepLen = length / steps;

      for (let i = 1; i <= steps; i++) {
        curAngle += (rng() - 0.5) * 0.19;
        cx += Math.cos(curAngle) * stepLen;
        cy += Math.sin(curAngle) * stepLen;
        points.push({
          baseX: cx,
          baseY: cy,
          phase: rng() * Math.PI * 2,
          depthFactor: (depth + i / steps) / 4.5
        });
      }

      const id = branches.length;
      const branch = {
        id,
        parentId,
        depth,
        points,
        startThickness: thickness,
        endThickness: Math.max(0.32, thickness * 0.56),
        children: [],
        hasSynapseBead: depth <= 2 && rng() > 0.32
      };
      branches.push(branch);

      if (parentId !== null && branches[parentId]) {
        branches[parentId].children.push(id);
      }

      if (depth < 3) {
        const splitCount = depth === 0 ? (rng() > 0.35 ? 2 : 1) : rng() > 0.45 ? 2 : 1;
        for (let c = 0; c < splitCount; c++) {
          const spread = splitCount === 2 ? (c === 0 ? -1 : 1) * (0.2 + rng() * 0.24) : (rng() - 0.5) * 0.28;
          const nextLen = length * (0.56 + rng() * 0.22);
          growBranch(cx, cy, curAngle + spread, nextLen, branch.endThickness, depth + 1, id);
        }
      }

      // Occasional fine collateral twig from mid-branch
      if (depth <= 1 && rng() > 0.48) {
        const mid = points[Math.floor(points.length * 0.55)];
        const side = rng() > 0.5 ? 1 : -1;
        growBranch(
          mid.baseX,
          mid.baseY,
          curAngle + side * (0.42 + rng() * 0.25),
          length * 0.42,
          thickness * 0.45,
          depth + 2,
          id
        );
      }
    }

    rootAngles.forEach((baseAngle, idx) => {
      const lengthScale = idx === 4 || idx === 5 ? 1.18 : 0.72 + rng() * 0.45;
      const thickness = 2.0 + rng() * 0.9;
      growBranch(
        origin.x,
        origin.y,
        baseAngle + (rng() - 0.5) * 0.08,
        baseRadius * lengthScale,
        thickness,
        0,
        null
      );
    });
  }

  function spawnPulse(branchId) {
    if (pulses.length > 26) return;
    const roots = branches.filter((b) => b.depth === 0);
    if (!roots.length) return;
    const chosen =
      typeof branchId === "number"
        ? branches[branchId]
        : roots[Math.floor(Math.random() * roots.length)];
    if (!chosen) return;

    pulses.push({
      branchId: chosen.id,
      t: 0,
      speed: 0.011 + Math.random() * 0.01,
      intensity: chosen.depth === 0 ? 0.95 : 0.72 * Math.pow(0.8, chosen.depth)
    });
  }

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const origin = getSomaOrigin();
    if (!pointer.active) {
      pointer.x = pointer.targetX = origin.x;
      pointer.y = pointer.targetY = origin.y;
    }
    buildNeuronTree();
  }

  function computeAnimatedPoint(pt, time, soma) {
    const df = pt.depthFactor || 0;
    const swayX = Math.sin(time * 0.0008 + pt.phase) * (3.6 * df);
    const swayY = Math.cos(time * 0.00068 + pt.phase * 1.3) * (3.6 * df);

    // Subtle cursor parallax + gentle attraction on outer dendrites
    const offsetX = (pointer.x - soma.x) * 0.035 * df;
    const offsetY = (pointer.y - soma.y) * 0.035 * df;

    let x = pt.baseX + swayX + offsetX;
    let y = pt.baseY + swayY + offsetY;

    if (pointer.active && df > 0.1) {
      const dx = pointer.x - x;
      const dy = pointer.y - y;
      const distSq = dx * dx + dy * dy;
      const radius = 240;
      if (distSq < radius * radius) {
        const pull = (1 - Math.sqrt(distSq) / radius) * 10 * df;
        const dist = Math.sqrt(distSq) || 1;
        x += (dx / dist) * pull;
        y += (dy / dist) * pull;
      }
    }

    return { x, y };
  }

  function drawSoma(x, y, time) {
    const breathe = 1 + Math.sin(time * 0.0016) * 0.05;

    // Wide atmospheric aura
    const outer = ctx.createRadialGradient(x, y, 2, x, y, 92 * breathe);
    outer.addColorStop(0, "rgba(245, 245, 248, 0.34)");
    outer.addColorStop(0.24, "rgba(225, 225, 232, 0.14)");
    outer.addColorStop(0.58, "rgba(200, 200, 210, 0.04)");
    outer.addColorStop(1, "rgba(28, 28, 31, 0)");
    ctx.fillStyle = outer;
    ctx.beginPath();
    ctx.arc(x, y, 92 * breathe, 0, Math.PI * 2);
    ctx.fill();

    // Inner bright soma core
    const core = ctx.createRadialGradient(x, y, 0, x, y, 20 * breathe);
    core.addColorStop(0, "rgba(255, 255, 255, 0.92)");
    core.addColorStop(0.45, "rgba(236, 236, 240, 0.45)");
    core.addColorStop(1, "rgba(220, 220, 228, 0)");
    ctx.fillStyle = core;
    ctx.beginPath();
    ctx.arc(x, y, 20 * breathe, 0, Math.PI * 2);
    ctx.fill();
  }

  function render(time) {
    ctx.clearRect(0, 0, width, height);

    pointer.x += (pointer.targetX - pointer.x) * 0.06;
    pointer.y += (pointer.targetY - pointer.y) * 0.06;

    const somaBase = getSomaOrigin();
    const soma = {
      x: somaBase.x + (pointer.x - somaBase.x) * 0.012,
      y: somaBase.y + (pointer.y - somaBase.y) * 0.012
    };

    // Precompute animated coordinates for every branch
    const animatedBranches = branches.map((branch) => {
      const coords = branch.points.map((pt, idx) =>
        idx === 0 && branch.depth === 0 ? soma : computeAnimatedPoint(pt, time, somaBase)
      );
      return { branch, coords };
    });

    // Ensure child branches attach seamlessly to animated parent tips
    for (const item of animatedBranches) {
      const { branch, coords } = item;
      if (branch.parentId !== null) {
        const parentCoords = animatedBranches[branch.parentId].coords;
        // Match closest anchor (either tip or mid-branch collateral)
        const origStart = branch.points[0];
        const parentBranch = branches[branch.parentId];
        let anchorIdx = parentBranch.points.length - 1;
        for (let k = 0; k < parentBranch.points.length; k++) {
          if (
            Math.abs(parentBranch.points[k].baseX - origStart.baseX) < 0.5 &&
            Math.abs(parentBranch.points[k].baseY - origStart.baseY) < 0.5
          ) {
            anchorIdx = k;
            break;
          }
        }
        const deltaX = parentCoords[anchorIdx].x - coords[0].x;
        const deltaY = parentCoords[anchorIdx].y - coords[0].y;
        for (let j = 0; j < coords.length; j++) {
          const weight = 1 - j / coords.length;
          coords[j].x += deltaX * weight;
          coords[j].y += deltaY * weight;
        }
      }
    }

    ctx.lineCap = "round";
    ctx.lineJoin = "round";

    // Draw dendrite filaments (soft bloom pass + crisp core pass)
    for (const { branch, coords } of animatedBranches) {
      const depthFade = Math.max(0.16, 1 - branch.depth * 0.24);

      for (let i = 0; i < coords.length - 1; i++) {
        const progress = i / (coords.length - 1);
        const w =
          branch.startThickness * (1 - progress) + branch.endThickness * progress;
        const segAlpha = depthFade * (1 - progress * 0.35);

        // Outer soft halo
        ctx.strokeStyle = `rgba(225, 225, 232, ${(0.075 * segAlpha).toFixed(3)})`;
        ctx.lineWidth = w * 3.4;
        ctx.beginPath();
        ctx.moveTo(coords[i].x, coords[i].y);
        ctx.lineTo(coords[i + 1].x, coords[i + 1].y);
        ctx.stroke();

        // Inner crisp filament
        ctx.strokeStyle = `rgba(238, 238, 242, ${(0.52 * segAlpha).toFixed(3)})`;
        ctx.lineWidth = w;
        ctx.beginPath();
        ctx.moveTo(coords[i].x, coords[i].y);
        ctx.lineTo(coords[i + 1].x, coords[i + 1].y);
        ctx.stroke();
      }

      // Subtle glowing synaptic bead at branch junction
      if (branch.hasSynapseBead) {
        const tip = coords[coords.length - 1];
        const beadGrad = ctx.createRadialGradient(tip.x, tip.y, 0, tip.x, tip.y, 6);
        beadGrad.addColorStop(0, `rgba(255, 255, 255, ${(0.55 * depthFade).toFixed(2)})`);
        beadGrad.addColorStop(1, "rgba(255, 255, 255, 0)");
        ctx.fillStyle = beadGrad;
        ctx.beginPath();
        ctx.arc(tip.x, tip.y, 6, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Update and draw traveling action-potential impulses
    if (!prefersReducedMotion && Math.random() < 0.045) {
      spawnPulse();
    }

    const nextPulses = [];
    for (const pulse of pulses) {
      pulse.t += pulse.speed;
      const item = animatedBranches[pulse.branchId];
      if (!item) continue;

      if (pulse.t >= 1) {
        // Propagate into child dendrites
        for (const childId of item.branch.children) {
          if (Math.random() < 0.78 && nextPulses.length + pulses.length < 28) {
            nextPulses.push({
              branchId: childId,
              t: 0,
              speed: pulse.speed * (0.95 + Math.random() * 0.15),
              intensity: pulse.intensity * 0.76
            });
          }
        }
        continue;
      }

      const coords = item.coords;
      const scaled = pulse.t * (coords.length - 1);
      const idx = Math.floor(scaled);
      const frac = scaled - idx;
      const p0 = coords[idx];
      const p1 = coords[Math.min(idx + 1, coords.length - 1)];
      const px = p0.x + (p1.x - p0.x) * frac;
      const py = p0.y + (p1.y - p0.y) * frac;

      const r = 11 * pulse.intensity;
      const g = ctx.createRadialGradient(px, py, 0, px, py, r);
      g.addColorStop(0, `rgba(255, 255, 255, ${(0.85 * pulse.intensity).toFixed(2)})`);
      g.addColorStop(0.35, `rgba(232, 232, 240, ${(0.32 * pulse.intensity).toFixed(2)})`);
      g.addColorStop(1, "rgba(232, 232, 240, 0)");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(px, py, r, 0, Math.PI * 2);
      ctx.fill();

      nextPulses.push(pulse);
    }
    pulses = nextPulses;

    // Render central glowing soma
    drawSoma(soma.x, soma.y, time);

    if (!prefersReducedMotion) {
      requestAnimationFrame(render);
    }
  }

  window.addEventListener("resize", resize);

  window.addEventListener("mousemove", (e) => {
    pointer.active = true;
    pointer.targetX = e.clientX;
    pointer.targetY = e.clientY;
  });

  canvas.addEventListener("click", () => {
    for (let i = 0; i < 3; i++) spawnPulse();
  });

  resize();
  for (let i = 0; i < 4; i++) spawnPulse();
  requestAnimationFrame(render);
})();
