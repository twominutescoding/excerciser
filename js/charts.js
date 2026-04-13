// ── charts.js ── SVG radar chart & bar renderers ──

const Charts = (() => {
  const NS = 'http://www.w3.org/2000/svg';

  // ── Radar Chart ──

  function renderRadar(containerId, state) {
    const container = document.getElementById(containerId);
    if (!container) return;

    const size = Math.min(container.clientWidth, 340);
    const cx = size / 2;
    const cy = size / 2;
    const maxR = size / 2 - 40;
    const parts = DATA.BODY_PARTS;
    const n = parts.length;
    const angleStep = (2 * Math.PI) / n;
    const startAngle = -Math.PI / 2; // start from top

    container.innerHTML = '';

    const svg = _el('svg', {
      width: size, height: size,
      viewBox: `0 0 ${size} ${size}`,
      class: 'radar-svg',
    });

    // Grid rings (levels 2, 5, 8, 10)
    [0.2, 0.5, 0.8, 1.0].forEach(frac => {
      const r = maxR * frac;
      const points = [];
      for (let i = 0; i < n; i++) {
        const angle = startAngle + i * angleStep;
        points.push(`${cx + r * Math.cos(angle)},${cy + r * Math.sin(angle)}`);
      }
      svg.appendChild(_el('polygon', {
        points: points.join(' '),
        class: 'radar-grid',
        fill: 'none',
        stroke: 'rgba(0, 255, 136, 0.1)',
        'stroke-width': '1',
      }));
    });

    // Axis lines + labels
    for (let i = 0; i < n; i++) {
      const angle = startAngle + i * angleStep;
      const x2 = cx + maxR * Math.cos(angle);
      const y2 = cy + maxR * Math.sin(angle);

      svg.appendChild(_el('line', {
        x1: cx, y1: cy, x2, y2,
        stroke: 'rgba(0, 255, 136, 0.15)',
        'stroke-width': '1',
      }));

      // Label
      const labelR = maxR + 18;
      const lx = cx + labelR * Math.cos(angle);
      const ly = cy + labelR * Math.sin(angle);

      const bp = state.bodyParts[parts[i].id] || { xp: 0 };
      const level = Engine.levelFromXp(bp.xp);

      const text = _el('text', {
        x: lx, y: ly,
        'text-anchor': 'middle',
        'dominant-baseline': 'middle',
        class: 'radar-label',
        fill: '#8892a4',
        'font-size': '10',
      });
      text.textContent = `${parts[i].name} ${level}`;
      svg.appendChild(text);
    }

    // Data polygon
    const maxLevel = 10; // visual max
    const dataPoints = [];
    for (let i = 0; i < n; i++) {
      const angle = startAngle + i * angleStep;
      const bp = state.bodyParts[parts[i].id] || { xp: 0 };
      const progress = Engine.xpProgress(bp.xp);
      const val = Math.min(1, (progress.level + progress.percent / 100) / maxLevel);
      const r = Math.max(maxR * 0.03, maxR * val); // min visible size
      dataPoints.push({ x: cx + r * Math.cos(angle), y: cy + r * Math.sin(angle) });
    }

    const polygon = _el('polygon', {
      points: dataPoints.map(p => `${p.x},${p.y}`).join(' '),
      class: 'radar-data',
      fill: 'rgba(0, 255, 136, 0.15)',
      stroke: '#00ff88',
      'stroke-width': '2',
    });
    svg.appendChild(polygon);

    // Data points (dots)
    dataPoints.forEach((p, i) => {
      svg.appendChild(_el('circle', {
        cx: p.x, cy: p.y, r: 3,
        fill: '#00ff88',
        class: 'radar-dot',
      }));
    });

    container.appendChild(svg);

    // Animate polygon
    requestAnimationFrame(() => {
      polygon.style.opacity = '1';
    });
  }

  // ── Bar Renderers ──

  function renderBar(containerId, value, max, color, label) {
    const container = document.getElementById(containerId);
    if (!container) return;

    const pct = Math.min(100, Math.max(0, (value / max) * 100));
    container.innerHTML = `
      <div class="bar-label">${label}: ${Math.round(value)}/${max}</div>
      <div class="bar-track">
        <div class="bar-fill" style="width:${pct}%;background:${color}"></div>
      </div>
    `;
  }

  function renderXpBar(containerId, bodyPartId, state) {
    const container = document.getElementById(containerId);
    if (!container) return;

    const bp = state.bodyParts[bodyPartId] || { xp: 0, lastWorkout: null };
    const progress = Engine.xpProgress(bp.xp);
    const part = DATA.BODY_PARTS.find(p => p.id === bodyPartId);

    // Will decay kick in tomorrow? Decay activates when daysSince > DECAY_GRACE_DAYS.
    // So if the user hasn't trained this body part today (daysSince >= GRACE), decay starts or continues tomorrow.
    let willDecayTomorrow = false;
    if (bp.xp > 0) {
      if (!bp.lastWorkout) {
        willDecayTomorrow = true;
      } else {
        const todayMs = new Date(Store.today()).getTime();
        const lastMs = new Date(bp.lastWorkout).getTime();
        const daysSince = Math.floor((todayMs - lastMs) / 86400000);
        willDecayTomorrow = daysSince >= DATA.DECAY_GRACE_DAYS;
      }
    }

    // Minimum XP to neutralize one day of decay (ceil to avoid rounding to 0)
    const decayAmount = Math.ceil(bp.xp * DATA.DECAY_RATE);
    const decayPctRaw = progress.xpNeeded > 0 ? (decayAmount / progress.xpNeeded) * 100 : 0;
    // Red sits at the right end of green, capped to green's width
    const decayPctCapped = Math.max(0, Math.min(progress.percent, decayPctRaw));
    const decayPct = willDecayTomorrow ? decayPctCapped : 0;
    const decayLeft = willDecayTomorrow ? Math.max(0, progress.percent - decayPct) : 0;

    const titleText = willDecayTomorrow
      ? `Minimum ${decayAmount} XP today to prevent decay tomorrow`
      : `${part ? part.name : bodyPartId}`;

    container.innerHTML = `
      <div class="xp-bar-info">
        <span>${part ? part.name : bodyPartId}</span>
        <span>Lv.${progress.level} (${Math.round(progress.xpIntoLevel)}/${progress.xpNeeded} XP)</span>
      </div>
      <div class="bar-track xp-track" title="${titleText}">
        <div class="bar-fill xp-fill" style="width:${progress.percent}%"></div>
        <div class="bar-fill decay-fill" style="left:${decayLeft}%;width:${decayPct}%"></div>
      </div>
    `;
  }

  // ── SVG helpers ──

  function _el(tag, attrs) {
    const el = document.createElementNS(NS, tag);
    Object.entries(attrs).forEach(([k, v]) => el.setAttribute(k, v));
    return el;
  }

  return { renderRadar, renderBar, renderXpBar };
})();
