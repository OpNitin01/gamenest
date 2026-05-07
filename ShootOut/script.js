/*
 Neon Shooter - Responsive + Mobile Support
*/

(() => {

    const canvas = document.getElementById('game');
    const gamebox = document.getElementById('gamebox');

    const overlay = document.getElementById('overlay');
    const startMsg = document.getElementById('startMsg');

    const startBtn = document.getElementById('startBtn');

    const scoreEl = document.getElementById('score');
    const levelEl = document.getElementById('level');
    const livesEl = document.getElementById('lives');
    const highscoreEl = document.getElementById('highscore');

    const pauseBtn = document.getElementById('pauseBtn');
    const muteBtn = document.getElementById('muteBtn');
    const restartBtn = document.getElementById('restartBtn');

    // MOBILE BUTTONS
    const leftBtn = document.getElementById('leftBtn');
    const rightBtn = document.getElementById('rightBtn');
    const shootBtn = document.getElementById('shootBtn');

    let ctx, W, H, dpr;

    function resizeCanvas() {

        const rect = gamebox.getBoundingClientRect();

        dpr = window.devicePixelRatio || 1;

        W = Math.floor(rect.width);
        H = Math.floor(rect.height);

        canvas.width = W * dpr;
        canvas.height = H * dpr;

        canvas.style.width = W + 'px';
        canvas.style.height = H + 'px';

        ctx = canvas.getContext('2d');

        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

        if (player) {
            player.y = H - 80;
        }
    }

    window.addEventListener('resize', resizeCanvas);

    /* GAME STATE */

    let running = false;
    let paused = false;
    let muted = false;

    let score = 0;
    let level = 1;
    let lives = 3;

    let highscore = 0;

    let enemies = [];
    let bullets = [];
    let particles = [];

    let lastSpawn = 0;
    let spawnInterval = 1100;

    let keys = {};

    let mouse = {
        x: 0,
        y: 0,
        down: false
    };

    let lastTime = 0;

    let player;

    let killCombo = 0;
    let comboTimeout = 0;

    /* AUDIO */

    let audioCtx = null;

    function playBeep(freq = 440, length = 0.08, type = 'sine', vol = 0.08) {

        if (muted) return;

        if (!audioCtx) {
            audioCtx = new (window.AudioContext || window.webkitAudioContext)();
        }

        const o = audioCtx.createOscillator();
        const g = audioCtx.createGain();

        o.type = type;
        o.frequency.value = freq;

        g.gain.value = vol;

        o.connect(g);
        g.connect(audioCtx.destination);

        o.start();
        o.stop(audioCtx.currentTime + length);
    }

    /* PLAYER */

    function createPlayer() {

        return {
            x: W / 2,
            y: H - 80,
            w: 26,
            h: 36,
            speed: 7,
            cooldown: 0
        };
    }

    /* ENEMY */

    function spawnEnemy() {

        const size = 18 + Math.random() * 24;

        const x = Math.random() * (W - size * 2) + size;

        const y = -size - 20;

        const hp =
            1 +
            Math.floor(level / 3) +
            (Math.random() < 0.15 ? 1 : 0);

        const speed =
            1.2 +
            Math.random() * 1.2 +
            level * 0.12;

        const type =
            Math.random() < 0.12
                ? 'big'
                : 'small';

        enemies.push({
            x,
            y,
            size,
            hp,
            speed,
            rot: Math.random() * Math.PI * 2,
            wobble: Math.random() * 0.8,
            type
        });
    }

    /* BULLETS */

    function createBullet(x, y, dx, dy, owner = 'player') {

        bullets.push({
            x,
            y,
            dx,
            dy,
            owner,
            r: 3,
            life: 180
        });
    }

    /* PARTICLES */

    function createParticles(
        x,
        y,
        color,
        amount = 12,
        str = 1.2
    ) {

        for (let i = 0; i < amount; i++) {

            const a = Math.random() * Math.PI * 2;

            const s =
                (Math.random() * str + 0.6) *
                (Math.random() * 3 + 1);

            particles.push({
                x,
                y,
                vx: Math.cos(a) * s,
                vy: Math.sin(a) * s,
                life: 40 + Math.random() * 30,
                size: 1 + Math.random() * 2,
                color
            });
        }
    }

    /* COLLISION */

    function circleCollide(a, b) {

        const dx = a.x - b.x;
        const dy = a.y - b.y;

        const r =
            (a.r || a.size / 2) +
            (b.r || b.size / 2);

        return dx * dx + dy * dy <= r * r;
    }

    /* STARS */

    let stars = [];

    function createStars() {

        stars = [];

        const count = Math.round((W * H) / 5000);

        for (let i = 0; i < count; i++) {

            stars.push({
                x: Math.random() * W,
                y: Math.random() * H,
                r: Math.random() * 1.4,
                phase: Math.random() * Math.PI * 2
            });
        }
    }

    function updateDrawStars(dt) {

        for (const s of stars) {

            s.phase += dt / 1000 * 0.8;

            const a =
                0.35 +
                (Math.sin(s.phase) + 1) * 0.3;

            ctx.beginPath();

            ctx.fillStyle =
                'rgba(173,216,255,' +
                (a * 0.12).toFixed(3) +
                ')';

            ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);

            ctx.fill();
        }
    }

    /* START */

    function startGame() {

        running = true;
        paused = false;

        score = 0;
        level = 1;
        lives = 3;

        enemies = [];
        bullets = [];
        particles = [];

        lastSpawn = performance.now();

        player = createPlayer();

        createStars();

        startMsg.style.display = 'none';

        overlay.style.pointerEvents = 'none';

        highscore = Math.max(
            highscore,
            Number(localStorage.getItem('neon_high') || 0)
        );

        highscoreEl.textContent = highscore;

        lastTime = performance.now();

        requestAnimationFrame(loop);
    }

    /* GAME OVER */

    function gameOver() {

        running = false;

        overlay.style.pointerEvents = 'auto';

        startMsg.style.display = 'block';

        startMsg.querySelector('.big').textContent = 'GAME OVER';

        startMsg.querySelector('.tiny').textContent =
            `Score: ${score} — Click start to play again`;

        highscore = Math.max(
            highscore,
            score,
            Number(localStorage.getItem('neon_high') || 0)
        );

        localStorage.setItem('neon_high', highscore);

        highscoreEl.textContent = highscore;

        playBeep(120, 0.22, 'sine', 0.12);
    }

    /* SCORE */

    function plusScore(n, x, y) {

        score += n;

        scoreEl.textContent = score;

        playBeep(
            420 + Math.random() * 220,
            0.06,
            'sawtooth',
            0.04
        );

        createParticles(
            x || player.x,
            y || player.y,
            '#39f0ff',
            8
        );
    }

    /* LOOP */

    function loop(now) {

        if (!running) return;

        const dt = Math.min(60, now - lastTime);

        lastTime = now;

        if (paused) {

            drawPaused();

            requestAnimationFrame(loop);

            return;
        }

        update(dt);

        render();

        requestAnimationFrame(loop);
    }

    /* UPDATE */

    function update(dt) {

        if (keys['ArrowLeft'] || keys['a']) {
            player.x -= player.speed;
        }

        if (keys['ArrowRight'] || keys['d']) {
            player.x += player.speed;
        }

        const dx = mouse.x - player.x;

        if (!isNaN(dx)) {
            player.x += dx * 0.08;
        }

        player.x = Math.max(
            18,
            Math.min(W - 18, player.x)
        );

        if ((keys[' '] || mouse.down) && player.cooldown <= 0) {

            shoot();

            player.cooldown = 8;
        }

        if (player.cooldown > 0) {
            player.cooldown -= 1;
        }

        /* SPAWN */

        lastSpawn += dt;

        const adjustedSpawn =
            spawnInterval - Math.min(700, level * 40);

        if (lastSpawn > adjustedSpawn) {

            spawnEnemy();

            lastSpawn = 0;
        }

        /* BULLETS */

        for (let i = bullets.length - 1; i >= 0; i--) {

            const b = bullets[i];

            b.x += b.dx * dt / 16;
            b.y += b.dy * dt / 16;

            b.life -= dt / 16;

            if (
                b.x < -20 ||
                b.x > W + 20 ||
                b.y < -40 ||
                b.y > H + 40 ||
                b.life <= 0
            ) {
                bullets.splice(i, 1);
            }
        }

        /* ENEMIES */

        for (let i = enemies.length - 1; i >= 0; i--) {

            const e = enemies[i];

            e.rot += 0.02;

            e.x +=
                Math.sin(performance.now() / 700 + e.wobble * 30)
                * 0.4
                * (e.wobble + 0.6);

            e.y += e.speed * dt / 16;

            if (e.y > H + 60) {

                enemies.splice(i, 1);

                lives--;

                livesEl.textContent = lives;

                createParticles(e.x, H - 20, '#ff3aff', 16);

                if (lives <= 0) {
                    gameOver();
                    return;
                }
            }
        }

        /* COLLISION */

        for (let i = enemies.length - 1; i >= 0; i--) {

            const e = enemies[i];

            const eobj = {
                x: e.x,
                y: e.y,
                size: e.size
            };

            for (let j = bullets.length - 1; j >= 0; j--) {

                const b = bullets[j];

                if (circleCollide(eobj, b)) {

                    e.hp--;

                    bullets.splice(j, 1);

                    createParticles(b.x, b.y, '#fff', 7);

                    if (e.hp <= 0) {

                        const pts =
                            e.type === 'big'
                                ? 40 + Math.floor(level * 6)
                                : 10 + Math.floor(level * 2);

                        plusScore(pts, e.x, e.y);

                        killCombo++;

                        comboTimeout =
                            performance.now() + 1200;

                        createParticles(
                            e.x,
                            e.y,
                            Math.random() > 0.5
                                ? '#39f0ff'
                                : '#ff3aff',
                            20,
                            2.1
                        );

                        enemies.splice(i, 1);
                    }

                    break;
                }
            }
        }

        /* PLAYER HIT */

        for (let i = enemies.length - 1; i >= 0; i--) {

            const e = enemies[i];

            const dx = e.x - player.x;
            const dy = e.y - player.y;

            const rr =
                e.size / 2 + player.w / 2;

            if (dx * dx + dy * dy < rr * rr) {

                enemies.splice(i, 1);

                createParticles(
                    player.x,
                    player.y,
                    '#ff3aff',
                    26,
                    2.2
                );

                lives--;

                livesEl.textContent = lives;

                if (lives <= 0) {
                    gameOver();
                    return;
                }
            }
        }

        /* PARTICLES */

        for (let i = particles.length - 1; i >= 0; i--) {

            const p = particles[i];

            p.x += p.vx * dt / 16;
            p.y += p.vy * dt / 16;

            p.vy += 0.02 * dt / 16;

            p.life -= dt / 16;

            if (p.life <= 0) {
                particles.splice(i, 1);
            }
        }

        /* COMBO */

        if (
            killCombo > 0 &&
            performance.now() > comboTimeout
        ) {

            if (killCombo >= 3) {

                const bonus = killCombo * 5;

                plusScore(
                    bonus,
                    player.x,
                    player.y - 30
                );
            }

            killCombo = 0;
        }

        /* LEVEL */

        const lvlFromScore =
            1 + Math.floor(score / 200);

        if (lvlFromScore > level) {

            level = lvlFromScore;

            levelEl.textContent = level;

            playBeep(
                520 + level * 20,
                0.14,
                'triangle',
                0.08
            );
        }
    }

    /* RENDER */

    function render() {

        ctx.clearRect(0, 0, W, H);

        const g = ctx.createLinearGradient(0, 0, 0, H);

        g.addColorStop(0, 'rgba(2,6,23,0.75)');
        g.addColorStop(1, 'rgba(2,6,15,0.72)');

        ctx.fillStyle = g;

        ctx.fillRect(0, 0, W, H);

        updateDrawStars(16);

        drawShip(player.x, player.y);

        for (const b of bullets) {
            drawBullet(b);
        }

        for (const e of enemies) {
            drawEnemy(e);
        }

        for (const p of particles) {

            ctx.save();

            ctx.globalAlpha =
                Math.max(0, Math.min(1, p.life / 60));

            ctx.fillStyle = p.color;

            ctx.beginPath();

            ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);

            ctx.fill();

            ctx.restore();
        }
    }

    /* SHIP */

    function drawShip(x, y) {

        ctx.save();

        ctx.translate(x, y);

        ctx.strokeStyle = '#39f0ff';

        ctx.lineWidth = 2;

        ctx.shadowBlur = 18;

        ctx.shadowColor = '#39f0ff';

        ctx.beginPath();

        ctx.moveTo(0, -18);
        ctx.lineTo(-13, 18);
        ctx.lineTo(13, 18);

        ctx.closePath();

        ctx.stroke();

        ctx.restore();
    }

    /* BULLET */

    function drawBullet(b) {

        ctx.save();

        ctx.shadowBlur = 18;

        ctx.shadowColor = '#39f0ff';

        ctx.fillStyle = '#39f0ff';

        ctx.beginPath();

        ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);

        ctx.fill();

        ctx.restore();
    }

    /* ENEMY */

    function drawEnemy(e) {

        ctx.save();

        ctx.translate(e.x, e.y);

        const sz = e.size;

        ctx.shadowBlur =
            e.type === 'big'
                ? 28
                : 12;

        ctx.shadowColor =
            e.type === 'big'
                ? '#ff3aff'
                : '#39f0ff';

        ctx.fillStyle =
            e.type === 'big'
                ? '#ff3aff'
                : '#39f0ff';

        ctx.beginPath();

        ctx.moveTo(0, -sz * 0.7);
        ctx.lineTo(-sz * 0.8, sz * 0.6);
        ctx.lineTo(sz * 0.8, sz * 0.6);

        ctx.closePath();

        ctx.fill();

        ctx.restore();
    }

    /* PAUSE */

    function drawPaused() {

        ctx.save();

        ctx.fillStyle = 'rgba(2,6,23,0.5)';

        ctx.fillRect(0, 0, W, H);

        ctx.fillStyle = '#fff';

        ctx.font = '700 28px Arial';

        ctx.textAlign = 'center';

        ctx.fillText('PAUSED', W / 2, H / 2);

        ctx.restore();
    }

    /* SHOOT */

    function shoot() {

        const spread =
            Math.min(3, 1 + Math.floor(level / 6));

        const speed =
            10 + Math.min(8, level);

        for (let i = 0; i < spread; i++) {

            const off =
                (i - (spread - 1) / 2) * 0.14;

            const dx =
                Math.cos(-Math.PI / 2 + off) * speed;

            const dy =
                Math.sin(-Math.PI / 2 + off) * speed;

            createBullet(
                player.x,
                player.y - 18,
                dx,
                dy
            );
        }

        playBeep(
            720 + Math.random() * 120,
            0.03,
            'square',
            0.06
        );
    }

    /* MOUSE */

    canvas.addEventListener('mousemove', (e) => {

        const r = canvas.getBoundingClientRect();

        mouse.x = e.clientX - r.left;
        mouse.y = e.clientY - r.top;
    });

    canvas.addEventListener('mousedown', () => {
        mouse.down = true;
    });

    canvas.addEventListener('mouseup', () => {
        mouse.down = false;
    });

    /* TOUCH */

    canvas.addEventListener('touchmove', (e) => {

        const r = canvas.getBoundingClientRect();

        const touch = e.touches[0];

        mouse.x = touch.clientX - r.left;
        mouse.y = touch.clientY - r.top;

    }, { passive: true });

    /* KEYBOARD */

    window.addEventListener('keydown', (e) => {

        if (e.key === ' ') {
            e.preventDefault();
        }

        keys[e.key] = true;

        if (!running && e.key === 'Enter') {
            startGame();
        }

        if (e.key === 'p' || e.key === 'P') {
            togglePause();
        }
    });

    window.addEventListener('keyup', (e) => {
        keys[e.key] = false;
    });

    /* MOBILE BUTTONS */

    function holdButton(btn, key) {

        btn.addEventListener('touchstart', (e) => {
            e.preventDefault();
            keys[key] = true;
        });

        btn.addEventListener('touchend', () => {
            keys[key] = false;
        });

        btn.addEventListener('mousedown', () => {
            keys[key] = true;
        });

        btn.addEventListener('mouseup', () => {
            keys[key] = false;
        });
    }

    holdButton(leftBtn, 'ArrowLeft');
    holdButton(rightBtn, 'ArrowRight');

    shootBtn.addEventListener('touchstart', (e) => {
        e.preventDefault();
        mouse.down = true;
    });

    shootBtn.addEventListener('touchend', () => {
        mouse.down = false;
    });

    shootBtn.addEventListener('mousedown', () => {
        mouse.down = true;
    });

    shootBtn.addEventListener('mouseup', () => {
        mouse.down = false;
    });

    /* BUTTONS */

    startBtn.addEventListener('click', () => {

        startMsg.querySelector('.big').textContent = 'NEON SHOOTER';

        startMsg.querySelector('.tiny').textContent =
            'Desktop: Mouse / Keyboard | Mobile: Touch Controls';

        startGame();
    });

    pauseBtn.addEventListener('click', togglePause);

    restartBtn.addEventListener('click', () => {

        running = false;

        startGame();
    });

    muteBtn.addEventListener('click', () => {

        muted = !muted;

        muteBtn.textContent =
            muted
                ? 'Unmute'
                : 'Mute';
    });

    function togglePause() {

        if (!running) return;

        paused = !paused;

        pauseBtn.textContent =
            paused
                ? 'Resume'
                : 'Pause';

        if (paused) {

            overlay.style.pointerEvents = 'auto';

            startMsg.style.display = 'block';

            startMsg.querySelector('.big').textContent = 'PAUSED';

            startMsg.querySelector('.tiny').textContent =
                'Click Resume or press P to continue';

        } else {

            overlay.style.pointerEvents = 'none';

            startMsg.style.display = 'none';

            lastTime = performance.now();

            requestAnimationFrame(loop);
        }
    }

    /* INIT */

    resizeCanvas();

    createStars();

    highscore =
        Number(localStorage.getItem('neon_high') || 0);

    highscoreEl.textContent = highscore;

})();