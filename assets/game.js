(() => {
    'use strict';

    // ---------- Konstanta dunia ----------
    const W = 960, H = 420;
    const GROUND_Y = 360;
    const GRAVITY = 0.6, MAX_FALL = 14;
    const SPEED = 3.6, JUMP_V = -13;
    const BLOCK_W = 150, BLOCK_H = 50, BLOCK_Y = 250, BLOCK_GAP = 50;
    const STEP = 1000 / 60;

    const canvas = document.getElementById('game');
    const ctx = canvas.getContext('2d');

    const $ = (id) => document.getElementById(id);
    const el = {
        topic: $('hudTopic'), number: $('hudNumber'), lives: $('hudLives'), score: $('hudScore'),
        qTitle: $('qTitle'), qText: $('qText'), qCode: $('qCode'),
        start: $('overlayStart'), feedback: $('overlayFeedback'), end: $('overlayEnd'),
        fbTitle: $('fbTitle'), fbText: $('fbText'), fbNext: $('fbNext'),
        endTitle: $('endTitle'), endText: $('endText'), endRestart: $('endRestart'),
    };

    // ---------- State ----------
    // 'menu' | 'playing' | 'locked' (menunggu server) | 'feedback' | 'end'
    let state = 'menu';
    let mode = 'semua';
    let lastResult = null;
    let blocks = [];
    const player = { x: 30, y: GROUND_Y - 44, w: 28, h: 44, vx: 0, vy: 0, onGround: false, dir: 1, walk: 0 };
    const keys = { left: false, right: false, jump: false };
    const ground = { x: -50, y: GROUND_Y, w: W + 100, h: H - GROUND_Y };
    let particles = [];

    // ---------- API ----------
    async function api(action, data = {}) {
        const body = new URLSearchParams({ action, ...data });
        const res = await fetch('api.php', { method: 'POST', body });
        return res.json();
    }

    // ---------- Alur game ----------
    async function startGame(selectedMode) {
        mode = selectedMode;
        const r = await api('start', { mode });
        if (r.error) { alert(r.error); return; }
        el.start.hidden = true;
        el.end.hidden = true;
        await loadQuestion();
    }

    async function loadQuestion() {
        const q = await api('question');
        if (q.error) { alert(q.error); return; }
        updateHud(q);
        if (q.finished) { showEnd(q); return; }

        el.topic.textContent = q.topic;
        el.qTitle.textContent = q.title;
        el.qText.textContent = q.question;
        if (q.code) {
            el.qCode.textContent = q.code;
            el.qCode.hidden = false;
        } else {
            el.qCode.hidden = true;
        }

        buildBlocks(q.options);
        resetPlayer();
        el.feedback.hidden = true;
        state = 'playing';
    }

    function updateHud(d) {
        el.number.textContent = `Soal ${d.number}/${d.total}`;
        el.lives.textContent = '♥'.repeat(Math.max(0, d.lives)) || '-';
        el.score.textContent = `Skor ${d.score}`;
    }

    function buildBlocks(options) {
        const n = options.length;
        const total = n * BLOCK_W + (n - 1) * BLOCK_GAP;
        const x0 = Math.round((W - total) / 2) + 40;
        blocks = options.map((label, i) => ({
            index: i, label,
            x: x0 + i * (BLOCK_W + BLOCK_GAP), y: BLOCK_Y, w: BLOCK_W, h: BLOCK_H,
            bump: 0, status: 'idle', // idle | correct | wrong
        }));
    }

    function resetPlayer() {
        Object.assign(player, { x: 30, y: GROUND_Y - player.h, vx: 0, vy: 0, onGround: true, dir: 1 });
    }

    
    async function onBlockHit(block) {
        if (state !== 'playing') {
            return;
        }

        state = 'locked';
        block.bump = 1;

        const r = await api('answer', {
            choice: block.index
        });

        if (r.error) {
            alert(r.error);
            state = 'playing';
            return;
        }

        lastResult = r;

        if (block.index === r.correctIndex) {
            block.status = 'correct';
        } 
        else {
            block.status = 'wrong';
        }

        if (r.correct) {
            burst(
                block.x + block.w / 2,
                block.y + block.h,
                '#22c55e'
            );
        } 
        else if (r.wrong){
            burst(
                block.x + block.w / 2,
                block.y + block.h,
                '#ef4444'
            );
        }

        el.lives.textContent =
            '♥'.repeat(Math.max(0, r.lives)) || '-';

        el.score.textContent = 'Skor ' + r.score;

        setTimeout(function () {
            showFeedback(r);
        }, 650);
    }


    function showFeedback(r) {
        state = 'feedback';
        const card = el.feedback.querySelector('.card');
        card.className = 'card ' + (r.correct ? 'good' : 'bad');
        el.fbTitle.textContent = r.correct ? 'Benar! +100' : 'Kurang tepat';
        el.fbText.textContent = r.explanation;
        el.fbNext.textContent = r.finished ? 'Lihat hasil (Enter)' : 'Lanjut (Enter)';
        el.feedback.hidden = false;
    }

    function nextAfterFeedback() {
        if (state !== 'feedback') return;
        el.feedback.hidden = true;
        if (lastResult && lastResult.finished) {
            showEnd({ ...lastResult, number: lastResult.total });
        } else {
            loadQuestion();
        }
    }

    function showEnd(d) {
        state = 'end';
        const max = d.total * 100;
        el.endTitle.textContent = d.won ? 'Level Selesai!' : 'Game Over';
        el.endText.textContent = d.won
            ? `Skor akhir kamu ${d.score} dari ${max}. Coba mode lain atau ulangi untuk skor sempurna!`
            : `Nyawa habis. Skor kamu ${d.score} dari ${max}. Baca penjelasan tiap soal dan coba lagi!`;
        el.end.hidden = false;
    }

    // ---------- Input ----------
    const keyMap = {
        ArrowLeft: 'left', KeyA: 'left',
        ArrowRight: 'right', KeyD: 'right',
        ArrowUp: 'jump', KeyW: 'jump', Space: 'jump',
    };
    window.addEventListener('keydown', (e) => {
        if (e.code === 'Enter' && state === 'feedback') { nextAfterFeedback(); return; }
        const k = keyMap[e.code];
        if (k) { keys[k] = true; if (state !== 'menu') e.preventDefault(); }
    });
    window.addEventListener('keyup', (e) => {
        const k = keyMap[e.code];
        if (k) keys[k] = false;
    });
    window.addEventListener('blur', () => { keys.left = keys.right = keys.jump = false; });

    document.querySelectorAll('.touch button').forEach((btn) => {
        const k = btn.dataset.key;
        btn.addEventListener('pointerdown', (e) => { e.preventDefault(); keys[k] = true; });
        ['pointerup', 'pointerleave', 'pointercancel'].forEach((ev) =>
            btn.addEventListener(ev, () => { keys[k] = false; }));
    });

    document.querySelectorAll('[data-mode]').forEach((b) =>
        b.addEventListener('click', () => startGame(b.dataset.mode)));
    el.fbNext.addEventListener('click', nextAfterFeedback);
    el.endRestart.addEventListener('click', () => { el.end.hidden = true; el.start.hidden = false; state = 'menu'; });

    // ---------- Fisika ----------
    const overlaps = (a, b) => a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;

    function update() {
        for (const b of blocks) if (b.bump > 0) b.bump = Math.max(0, b.bump - 0.07);
        particles = particles.filter((p) => (p.life -= 1) > 0);
        particles.forEach((p) => { p.x += p.vx; p.y += p.vy; p.vy += 0.25; });

        const active = state === 'playing';
        const dirInput = active ? (keys.right ? 1 : 0) - (keys.left ? 1 : 0) : 0;

        // Percepatan horizontal halus
        player.vx += (dirInput * SPEED - player.vx) * 0.3;
        if (Math.abs(player.vx) < 0.05) player.vx = 0;
        if (dirInput) player.dir = dirInput;

        if (active && keys.jump && player.onGround) { player.vy = JUMP_V; player.onGround = false; }
        if (!keys.jump && player.vy < -5) player.vy = -5; // lompat pendek jika tombol dilepas
        player.vy = Math.min(player.vy + GRAVITY, MAX_FALL);

        const solids = [ground, ...blocks];

        // Sumbu X
        player.x += player.vx;
        for (const s of solids) {
            if (!overlaps(player, s)) continue;
            player.x = player.vx > 0 ? s.x - player.w : s.x + s.w;
            player.vx = 0;
        }
        player.x = Math.max(0, Math.min(W - player.w, player.x));

        // Sumbu Y
        player.y += player.vy;
        player.onGround = false;
        for (const s of solids) {
            if (!overlaps(player, s)) continue;
            if (player.vy > 0) {
                player.y = s.y - player.h;
                player.onGround = true;
            } else if (player.vy < 0) {
                player.y = s.y + s.h; // kepala membentur sisi bawah balok
                if (s.index !== undefined) onBlockHit(s);
            }
            player.vy = 0;
        }

        if (player.onGround && Math.abs(player.vx) > 0.5) player.walk += Math.abs(player.vx) * 0.12;
    }

    function burst(x, y, color) {
        for (let i = 0; i < 18; i++) {
            particles.push({
                x, y, vx: (Math.random() - 0.5) * 6, vy: -Math.random() * 5 - 1,
                life: 35 + Math.random() * 15, color,
            });
        }
    }

    // ---------- Render ----------
    function drawBackground(t) {
        const g = ctx.createLinearGradient(0, 0, 0, GROUND_Y);
        g.addColorStop(0, '#60a5fa');
        g.addColorStop(1, '#bae6fd');
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, W, H);

        // Bukit
        ctx.fillStyle = '#86efac';
        [[160, 150], [520, 200], [860, 130]].forEach(([cx, r]) => {
            ctx.beginPath(); ctx.ellipse(cx, GROUND_Y, r, r * 0.45, 0, Math.PI, 0); ctx.fill();
        });

        // Awan bergerak pelan
        ctx.fillStyle = 'rgba(255,255,255,.9)';
        [[100, 60, 0.15], [420, 40, 0.1], [740, 80, 0.2]].forEach(([x0, y, sp]) => {
            const x = ((x0 + t * sp * 0.06) % (W + 160)) - 80;
            ctx.beginPath();
            ctx.ellipse(x, y, 38, 16, 0, 0, Math.PI * 2);
            ctx.ellipse(x + 26, y - 8, 28, 16, 0, 0, Math.PI * 2);
            ctx.ellipse(x - 26, y - 4, 24, 13, 0, 0, Math.PI * 2);
            ctx.fill();
        });
    }

    function drawGround() {
        ctx.fillStyle = '#a16207';
        ctx.fillRect(0, GROUND_Y, W, H - GROUND_Y);
        ctx.fillStyle = '#854d0e';
        for (let x = 0; x < W; x += 40) {
            for (let y = GROUND_Y + 20; y < H; y += 20) {
                ctx.fillRect(x + ((y / 20) % 2) * 20, y, 18, 2);
            }
        }
        ctx.fillStyle = '#22c55e';
        ctx.fillRect(0, GROUND_Y, W, 12);
        ctx.fillStyle = '#15803d';
        ctx.fillRect(0, GROUND_Y + 12, W, 3);
    }

    function fitText(text, maxWidth, size) {
        let s = size;
        ctx.font = `bold ${s}px ui-monospace, Consolas, monospace`;
        while (ctx.measureText(text).width > maxWidth && s > 10) {
            s -= 1;
            ctx.font = `bold ${s}px ui-monospace, Consolas, monospace`;
        }
    }

    function drawBlock(b) {
        const oy = -Math.sin(b.bump * Math.PI) * 12;
        const x = b.x, y = b.y + oy;
        const palette = {
            idle: ['#fbbf24', '#b45309', '#fde68a'],
            correct: ['#4ade80', '#166534', '#bbf7d0'],
            wrong: ['#f87171', '#991b1b', '#fecaca'],
        }[b.status];

        ctx.fillStyle = palette[1];
        ctx.fillRect(x - 3, y - 3, b.w + 6, b.h + 6);
        ctx.fillStyle = palette[0];
        ctx.fillRect(x, y, b.w, b.h);
        ctx.fillStyle = palette[2];
        ctx.fillRect(x, y, b.w, 4);
        // Paku keling
        ctx.fillStyle = palette[1];
        [[x + 6, y + 6], [x + b.w - 10, y + 6], [x + 6, y + b.h - 10], [x + b.w - 10, y + b.h - 10]]
            .forEach(([rx, ry]) => ctx.fillRect(rx, ry, 4, 4));

        ctx.fillStyle = '#1c1100';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        fitText(b.label, b.w - 28, 22);
        ctx.fillText(b.label, x + b.w / 2, y + b.h / 2 + 1);

        // Huruf pilihan di atas balok
        ctx.fillStyle = '#0f172a';
        ctx.font = 'bold 16px system-ui, sans-serif';
        ctx.fillText(String.fromCharCode(65 + b.index), x + b.w / 2, y - 16);
    }

    function drawPlayer() {
        const p = player;
        const cx = p.x + p.w / 2;
        ctx.save();
        ctx.translate(cx, p.y);
        ctx.scale(p.dir, 1);
        const swing = p.onGround ? Math.sin(player.walk) * 5 : 4;

        // Kaki
        ctx.fillStyle = '#1e3a8a';
        ctx.fillRect(-11, 30, 9, 14 - Math.max(0, swing) * 0.2);
        ctx.fillRect(2, 30, 9, 14 + Math.min(0, swing) * 0.2);
        ctx.fillStyle = '#78350f';
        ctx.fillRect(-13 + swing * 0.4, 40, 12, 4);
        ctx.fillRect(1 - swing * 0.4, 40, 12, 4);
        // Badan
        ctx.fillStyle = '#dc2626';
        ctx.fillRect(-12, 16, 24, 16);
        ctx.fillStyle = '#1d4ed8';
        ctx.fillRect(-12, 22, 24, 10);
        ctx.fillRect(-9, 16, 4, 8);
        ctx.fillRect(5, 16, 4, 8);
        // Kepala
        ctx.fillStyle = '#fcd9b6';
        ctx.fillRect(-10, 3, 20, 15);
        ctx.fillStyle = '#1f2937';
        ctx.fillRect(3, 7, 3, 5);       // mata
        ctx.fillRect(-4, 14, 12, 3);    // kumis
        // Topi
        ctx.fillStyle = '#dc2626';
        ctx.fillRect(-11, -1, 22, 7);
        ctx.fillRect(2, 3, 12, 3);
        ctx.restore();
    }

    function drawParticles() {
        particles.forEach((p) => {
            ctx.globalAlpha = Math.min(1, p.life / 20);
            ctx.fillStyle = p.color;
            ctx.fillRect(p.x, p.y, 5, 5);
        });
        ctx.globalAlpha = 1;
    }

    function render(t) {
        drawBackground(t);
        drawGround();
        blocks.forEach(drawBlock);
        drawPlayer();
        drawParticles();
    }

    // ---------- Loop (langkah tetap 60 fps) ----------
    let last = performance.now(), acc = 0;
    function frame(now) {
        acc += Math.min(now - last, 100);
        last = now;
        while (acc >= STEP) { update(); acc -= STEP; }
        render(now);
        requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
})();
