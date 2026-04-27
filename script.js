(function(){
  'use strict';

  const LEVEL_META = [
    {
      id: 1,
      name: "Stereo Start",
      difficulty: "Easy",
      desc: "Спокойный темп, простые шипы и одна яма."
    },
    {
      id: 2,
      name: "Neon Rush",
      difficulty: "Normal",
      desc: "Чаще препятствия и выше скорость."
    },
    {
      id: 3,
      name: "Pulse Drive",
      difficulty: "Hard",
      desc: "Плотные шипы + платформы, ошибок почти нельзя."
    }
  ];

  const LEVELS_GAME = {
    1: {
      name: 'Stereo Start',
      speed: 280,
      jumpV: 980,
      gravity: 2100,
      length: 5200,
      blocks: [
        { x: 600, w: 140, h: 42 },
        { x: 980, w: 160, h: 64 },
        { x: 1500, w: 220, h: 44 },
        { x: 2050, w: 180, h: 90 },
        { x: 2600, w: 220, h: 54 },
        { x: 3200, w: 280, h: 44 },
        { x: 3820, w: 220, h: 72 },
        { x: 4380, w: 260, h: 54 }
      ],
      spikes: [
        { x: 820, w: 44, h: 64 },
        { x: 1380, w: 44, h: 64 },
        { x: 2320, w: 44, h: 64 },
        { x: 2960, w: 44, h: 64 },
        { x: 3740, w: 44, h: 64 }
      ]
    },
    2: {
      name: 'Neon Rush',
      speed: 300,
      jumpV: 1060,
      gravity: 2200,
      length: 6100,
      blocks: [
        { x: 520, w: 160, h: 44 },
        { x: 920, w: 140, h: 80 },
        { x: 1280, w: 200, h: 52 },
        { x: 1760, w: 220, h: 60 },
        { x: 2320, w: 200, h: 92 },
        { x: 2860, w: 260, h: 50 },
        { x: 3440, w: 240, h: 76 },
        { x: 4060, w: 240, h: 56 },
        { x: 4720, w: 300, h: 44 },
        { x: 5360, w: 260, h: 70 }
      ],
      spikes: [
        { x: 760, w: 44, h: 64 },
        { x: 1580, w: 44, h: 64 },
        { x: 2200, w: 44, h: 64 },
        { x: 2760, w: 44, h: 64 },
        { x: 3360, w: 44, h: 64 },
        { x: 4540, w: 44, h: 64 }
      ]
    },
    3: {
      name: 'Pulse Drive',
      speed: 320,
      jumpV: 1120,
      gravity: 2300,
      length: 7000,
      blocks: [
        { x: 520, w: 170, h: 56 },
        { x: 900, w: 140, h: 110 },
        { x: 1240, w: 240, h: 54 },
        { x: 1740, w: 240, h: 84 },
        { x: 2240, w: 220, h: 130 },
        { x: 2720, w: 240, h: 64 },
        { x: 3260, w: 260, h: 90 },
        { x: 3840, w: 260, h: 60 },
        { x: 4460, w: 300, h: 70 },
        { x: 5120, w: 320, h: 58 },
        { x: 5820, w: 300, h: 96 },
        { x: 6460, w: 320, h: 64 }
      ],
      spikes: [
        { x: 860, w: 44, h: 64 },
        { x: 1660, w: 44, h: 64 },
        { x: 2200, w: 44, h: 64 },
        { x: 2600, w: 44, h: 64 },
        { x: 3140, w: 44, h: 64 },
        { x: 3820, w: 44, h: 64 },
        { x: 4440, w: 44, h: 64 },
        { x: 5060, w: 44, h: 64 },
        { x: 5720, w: 44, h: 64 },
        { x: 6400, w: 44, h: 64 }
      ]
    }
  };

  const bestKey = (levelId) => `gd_best_${levelId}`;

  function clamp(v, a, b){
    return Math.max(a, Math.min(b, v));
  }

  function initMenu(){
    let selected = 1;

    const $levels = document.getElementById('levels');
    const $lvlLabel = document.getElementById('lvlLabel');
    const $bestBadge = document.getElementById('bestBadge');
    const $diffBadge = document.getElementById('diffBadge');

    function getBest(levelId){
      const v = localStorage.getItem(bestKey(levelId));
      if (!v) return null;
      const n = Number(v);
      return Number.isFinite(n) ? n : null;
    }

    function setBest(levelId, pct){
      const cur = getBest(levelId);
      if (cur === null || pct > cur) localStorage.setItem(bestKey(levelId), String(pct));
    }

    function sync(){
      const url = new URL(location.href);
      url.searchParams.set('level', String(selected));
      history.replaceState(null, '', url.toString());
    }

    function initFromUrl(){
      const url = new URL(location.href);
      const lvl = Number(url.searchParams.get('level') || '1');
      if (LEVEL_META.some(x => x.id === lvl)) selected = lvl;
      sync();
    }

    function render(){
      $levels.innerHTML = '';
      for (const lvl of LEVEL_META){
        const best = getBest(lvl.id);
        const el = document.createElement('div');
        el.className = 'level' + (lvl.id === selected ? ' selected' : '');
        el.tabIndex = 0;
        el.setAttribute('role', 'button');
        el.setAttribute('aria-label', `Уровень ${lvl.id}: ${lvl.name}`);
        el.innerHTML = `
          <div class="row">
            <div class="name">${lvl.id}. ${lvl.name}</div>
            <div class="badge">${best === null ? 'Лучшее: —' : `Лучшее: ${best}%`}</div>
          </div>
          <div class="row">
            <div class="desc">${lvl.desc}</div>
          </div>
        `;

        const pick = () => { selected = lvl.id; sync(); render(); };
        el.addEventListener('click', pick);
        el.addEventListener('keydown', (e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            pick();
          }
        });

        $levels.appendChild(el);
      }

      const lvl = LEVEL_META.find(x => x.id === selected);
      $lvlLabel.textContent = String(selected);
      $diffBadge.textContent = `Сложность: ${lvl.difficulty}`;

      const best = getBest(selected);
      $bestBadge.textContent = best === null ? 'Лучшее: —' : `Лучшее: ${best}%`;
    }

    document.getElementById('playBtn').addEventListener('click', () => {
      location.href = `game.html?level=${encodeURIComponent(String(selected))}`;
    });

    const randomBtn = document.getElementById('randomBtn');
    if (randomBtn){
      randomBtn.addEventListener('click', () => {
        const seed = Math.floor(Math.random() * 1e9);
        location.href = `game.html?random=1&seed=${encodeURIComponent(String(seed))}`;
      });
    }

    document.getElementById('resetBtn').addEventListener('click', () => {
      for (const lvl of LEVEL_META){
        localStorage.removeItem(bestKey(lvl.id));
      }
      render();
    });

    initFromUrl();
    render();

    window.__gd_setBest = setBest;
  }

  function initGame(){
    const canvas = document.getElementById('c');
    const ctx = canvas.getContext('2d');

    const $lvl = document.getElementById('lvl');
    const $pct = document.getElementById('pct');
    const $barFill = document.getElementById('barFill');

    const overlay = document.getElementById('overlay');
    const ovTitle = document.getElementById('ovTitle');
    const ovText = document.getElementById('ovText');
    const resumeBtn = document.getElementById('resumeBtn');
    const restartBtn = document.getElementById('restartBtn');
    const menuBtn = document.getElementById('menuBtn');

    function mulberry32(seed){
      let t = seed >>> 0;
      return function(){
        t += 0x6D2B79F5;
        let r = Math.imul(t ^ (t >>> 15), 1 | t);
        r ^= r + Math.imul(r ^ (r >>> 7), 61 | r);
        return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
      };
    }

    function parseGameParams(){
      const url = new URL(location.href);
      const random = url.searchParams.get('random') === '1';
      const seed = Number(url.searchParams.get('seed') || '0');
      const lvl = Number(url.searchParams.get('level') || '1');
      return {
        random,
        seed: Number.isFinite(seed) ? seed : 0,
        level: LEVELS_GAME[lvl] ? lvl : 1
      };
    }

    function generateRandomLevel(seed){
      const rnd = mulberry32(seed || 1);

      const length = 6200;
      const blocks = [];
      const spikes = [];

      const baseSpeed = 300;
      const speedJitter = 60;

      const speed = baseSpeed + Math.floor(rnd() * speedJitter);
      const gravity = 2150;
      const jumpV = 1040;

      let x = 520;
      while (x < length - 500){
        const roll = rnd();
        const gap = 220 + Math.floor(rnd() * 180);

        if (roll < 0.52){
          const w = 140 + Math.floor(rnd() * 140);
          const h = 44 + Math.floor(rnd() * 70);
          blocks.push({ x, w, h });
        } else {
          const w = 44;
          const h = 64;
          spikes.push({ x, w, h });
        }

        x += gap;
      }

      return {
        name: 'Random',
        speed,
        jumpV,
        gravity,
        length,
        blocks,
        spikes
      };
    }

    let params = parseGameParams();
    let levelId = params.level;
    let level = params.random ? generateRandomLevel(params.seed) : LEVELS_GAME[levelId];

    $lvl.textContent = params.random ? 'RND' : String(levelId);

    function resize(){
      const dpr = Math.max(1, Math.min(2, window.devicePixelRatio || 1));
      canvas.width = Math.floor(innerWidth * dpr);
      canvas.height = Math.floor(innerHeight * dpr);
      ctx.setTransform(dpr,0,0,dpr,0,0);
    }
    addEventListener('resize', resize);
    resize();

    const groundY = () => Math.floor(innerHeight * 0.78);

    const player = {
      x: 180,
      y: 0,
      w: 36,
      h: 36,
      vy: 0,
      rot: 0,
      onGround: false
    };

    const world = {
      scrollX: 0,
      started: false,
      dead: false,
      win: false,
      paused: false,
      t: 0,
      lastTs: 0
    };

    function showOverlay(title, text, resumeLabel){
      ovTitle.textContent = title;
      ovText.textContent = text;
      resumeBtn.textContent = resumeLabel || 'Продолжить';
      overlay.classList.add('show');
    }

    function hideOverlay(){
      overlay.classList.remove('show');
    }

    function setPaused(p){
      world.paused = p;
      if (p){
        showOverlay('Пауза', 'Esc — продолжить, R — рестарт, или вернись в меню.', 'Продолжить');
      } else {
        hideOverlay();
        world.lastTs = 0;
      }
    }

    function rectsOverlap(a, b){
      return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
    }

    function playerRect(){
      return { x: player.x, y: player.y, w: player.w, h: player.h };
    }

    function getProgressPct(){
      const px = clamp(world.scrollX / level.length, 0, 1);
      return Math.floor(px * 100);
    }

    function saveBest(pct){
      const key = bestKey(levelId);
      const cur = Number(localStorage.getItem(key) || '0');
      if (!Number.isFinite(cur) || pct > cur){
        localStorage.setItem(key, String(pct));
      }
    }

    function kill(){
      if (world.dead || world.win) return;
      world.dead = true;
      const pct = getProgressPct();
      saveBest(pct);
      showOverlay('Поражение', `Прогресс: ${pct}%. Нажми рестарт.`, 'Играть дальше');
    }

    function win(){
      if (world.dead || world.win) return;
      world.win = true;
      const pct = 100;
      saveBest(pct);
      showOverlay('Победа', 'Уровень пройден на 100%!', 'Сыграть ещё');
    }

    function reset(){
      params = parseGameParams();
      levelId = params.level;
      level = params.random ? generateRandomLevel(params.seed) : LEVELS_GAME[levelId];
      $lvl.textContent = params.random ? 'RND' : String(levelId);

      world.scrollX = 0;
      world.started = true;
      world.dead = false;
      world.win = false;
      world.paused = false;
      world.t = 0;
      world.lastTs = 0;

      player.y = groundY() - player.h;
      player.vy = 0;
      player.rot = 0;
      player.onGround = true;

      hideOverlay();
    }

    function jump(){
      if (!world.started || world.dead || world.win) return;
      if (world.paused) return;
      if (player.onGround){
        player.vy = -level.jumpV;
        player.onGround = false;
      }
    }

    function handleAction(){
      if (world.dead || world.win){
        reset();
        return;
      }
      if (world.paused){
        setPaused(false);
        return;
      }
      jump();
    }

    addEventListener('keydown', (e) => {
      if (e.key === ' '){ e.preventDefault(); handleAction(); }
      if (e.key === 'ArrowUp'){ e.preventDefault(); handleAction(); }
      if (e.key === 'r' || e.key === 'R'){ e.preventDefault(); reset(); }
      if (e.key === 'Escape'){
        e.preventDefault();
        if (world.dead || world.win) {
          location.href = `index.html?level=${encodeURIComponent(String(levelId))}`;
          return;
        }
        setPaused(!world.paused);
      }
    });

    addEventListener('pointerdown', (e) => {
      e.preventDefault();
      handleAction();
    }, { passive: false });

    resumeBtn.addEventListener('click', () => {
      if (world.dead || world.win) reset();
      else setPaused(false);
    });

    restartBtn.addEventListener('click', () => reset());

    menuBtn.addEventListener('click', () => {
      location.href = `index.html?level=${encodeURIComponent(String(levelId))}`;
    });

    function drawBackground(){
      const w = innerWidth;
      const h = innerHeight;
      ctx.clearRect(0,0,w,h);

      const g0 = ctx.createLinearGradient(0,0,0,h);
      g0.addColorStop(0, '#05060a');
      g0.addColorStop(1, '#0b0b10');
      ctx.fillStyle = g0;
      ctx.fillRect(0,0,w,h);

      const gy = groundY();
      ctx.fillStyle = 'rgba(0,0,0,.25)';
      ctx.fillRect(0, gy, w, h-gy);

      const grid = 48;
      const off = -((world.scrollX*0.35) % grid);
      ctx.strokeStyle = 'rgba(255,255,255,.04)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      for (let x = off; x < w; x += grid){
        ctx.moveTo(x, 0);
        ctx.lineTo(x, h);
      }
      for (let y = (gy % grid); y < h; y += grid){
        ctx.moveTo(0, y);
        ctx.lineTo(w, y);
      }
      ctx.stroke();

      const glow = ctx.createRadialGradient(w*0.2, h*0.25, 0, w*0.2, h*0.25, Math.max(w,h));
      glow.addColorStop(0, 'rgba(255,59,74,.10)');
      glow.addColorStop(1, 'rgba(255,59,74,0)');
      ctx.fillStyle = glow;
      ctx.fillRect(0,0,w,h);

      const glow2 = ctx.createRadialGradient(w*0.8, h*0.2, 0, w*0.8, h*0.2, Math.max(w,h));
      glow2.addColorStop(0, 'rgba(255,138,59,.08)');
      glow2.addColorStop(1, 'rgba(255,138,59,0)');
      ctx.fillStyle = glow2;
      ctx.fillRect(0,0,w,h);
    }

    function drawGround(){
      const w = innerWidth;
      const gy = groundY();
      const tile = 64;
      const off = - (world.scrollX % tile);
      for (let x = off; x < w + tile; x += tile){
        const hue = 190 + ((x + world.scrollX) % 120) * 0.25;
        ctx.fillStyle = `rgba(255,59,74,.${(x/tile)%2===0 ? '10' : '06'})`;
        ctx.fillRect(x, gy, tile-4, 8);
        ctx.fillStyle = `rgba(255,138,59,.07)`;
        ctx.fillRect(x, gy+10, tile-10, 4);
        ctx.fillStyle = `rgba(255,255,255,.05)`;
        ctx.fillRect(x, gy+18, tile-18, 3);
        void(hue);
      }

      ctx.fillStyle = 'rgba(255,255,255,.06)';
      ctx.fillRect(0, gy, w, 2);
    }

    function drawBlock(x, y, w, h){
      const grad = ctx.createLinearGradient(x,y,x+w,y+h);
      grad.addColorStop(0, 'rgba(255,59,74,.24)');
      grad.addColorStop(1, 'rgba(255,138,59,.16)');
      ctx.fillStyle = grad;
      ctx.fillRect(x, y, w, h);
      ctx.strokeStyle = 'rgba(255,255,255,.18)';
      ctx.lineWidth = 1;
      ctx.strokeRect(x+0.5, y+0.5, w-1, h-1);
    }

    function drawSpike(x, baseY, w, h){
      ctx.beginPath();
      ctx.moveTo(x, baseY);
      ctx.lineTo(x + w*0.5, baseY - h);
      ctx.lineTo(x + w, baseY);
      ctx.closePath();
      const g = ctx.createLinearGradient(x, baseY-h, x, baseY);
      g.addColorStop(0, 'rgba(255,77,109,.95)');
      g.addColorStop(1, 'rgba(255,77,109,.45)');
      ctx.fillStyle = g;
      ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,.18)';
      ctx.stroke();
    }

    function drawPlayer(){
      const cx = player.x + player.w/2;
      const cy = player.y + player.h/2;

      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(player.rot);
      const g = ctx.createLinearGradient(-player.w/2, -player.h/2, player.w/2, player.h/2);
      g.addColorStop(0, 'rgba(255,59,74,.96)');
      g.addColorStop(1, 'rgba(255,138,59,.94)');
      ctx.fillStyle = g;
      ctx.fillRect(-player.w/2, -player.h/2, player.w, player.h);

      ctx.strokeStyle = 'rgba(255,255,255,.25)';
      ctx.strokeRect(-player.w/2 + 0.5, -player.h/2 + 0.5, player.w-1, player.h-1);

      ctx.fillStyle = 'rgba(0,0,0,.22)';
      ctx.fillRect(-player.w/2 + 8, -player.h/2 + 10, 8, 8);
      ctx.fillRect(-player.w/2 + 20, -player.h/2 + 10, 8, 8);
      ctx.restore();
    }

    function step(ts){
      requestAnimationFrame(step);

      if (!world.started) reset();

      if (world.paused){
        draw();
        return;
      }

      if (!world.lastTs) world.lastTs = ts;
      const dt = clamp((ts - world.lastTs) / 1000, 0, 0.033);
      world.lastTs = ts;

      if (!world.dead && !world.win){
        world.t += dt;
        world.scrollX += level.speed * dt;

        const gy = groundY();

        player.vy += level.gravity * dt;
        player.y += player.vy * dt;

        const baseY = gy - player.h;
        if (player.y >= baseY){
          player.y = baseY;
          player.vy = 0;
          player.onGround = true;
        } else {
          player.onGround = false;
        }

        if (!player.onGround){
          player.rot += dt * 9.5;
        } else {
          player.rot *= Math.pow(0.001, dt);
        }

        const pr = playerRect();

        for (const b of level.blocks){
          const bx = b.x - world.scrollX;
          const by = gy - b.h;
          const br = { x: bx, y: by, w: b.w, h: b.h };

          if (!rectsOverlap(pr, br)) continue;

          const prevY = player.y - player.vy * dt;
          const prevBottom = prevY + player.h;
          const blockTop = by;

          if (prevBottom <= blockTop + 2 && player.vy > 0){
            player.y = blockTop - player.h;
            player.vy = 0;
            player.onGround = true;
          } else {
            kill();
          }
        }

        for (const s of level.spikes){
          const sx = s.x - world.scrollX;
          const gy2 = gy;
          const sr = { x: sx, y: gy2 - s.h, w: s.w, h: s.h };
          if (rectsOverlap(pr, sr)){
            kill();
            break;
          }
        }

        if (world.scrollX >= level.length){
          win();
        }
      }

      draw();
    }

    function draw(){
      drawBackground();
      drawGround();

      const gy = groundY();
      const w = innerWidth;

      for (const b of level.blocks){
        const x = b.x - world.scrollX;
        if (x + b.w < -80 || x > w + 80) continue;
        drawBlock(x, gy - b.h, b.w, b.h);
      }

      for (const s of level.spikes){
        const x = s.x - world.scrollX;
        if (x + s.w < -80 || x > w + 80) continue;
        drawSpike(x, gy, s.w, s.h);
      }

      drawPlayer();

      const pct = world.win ? 100 : getProgressPct();
      $pct.textContent = pct + '%';
      $barFill.style.width = pct + '%';

      ctx.fillStyle = 'rgba(231,238,255,.14)';
      ctx.font = '12px ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, "Liberation Mono", "Courier New", monospace';
      ctx.fillText(`${level.name}`, 18, innerHeight - 18);
    }

    reset();
    requestAnimationFrame(step);
  }

  document.addEventListener('DOMContentLoaded', () => {
    if (document.body && document.body.dataset && document.body.dataset.page === 'menu') initMenu();
    if (document.body && document.body.dataset && document.body.dataset.page === 'game') initGame();
  });
})();
