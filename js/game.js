// FUCKASS FLAPPY BIRD BY ME
(() => {
  const canvas = document.getElementById('game');
  const ctx = canvas.getContext('2d');
  const W = canvas.width;
  const H = canvas.height;

  // HUD -thank you Marc we love the HUD-
  const scoreEl = document.getElementById('score');
  const highEl = document.getElementById('highscore');
  const msg = document.getElementById('message');

  // Game state
  let frames = 0;
  let score = 0;
  let high = Number(localStorage.getItem('flappy_high') || 0);
  highEl.textContent = 'High: ' + high;

  const bird = {
    x: 80,
    y: H/2,
    r: 14,
    vel: 0,
    gravity: 0.5,
    jump: -8,
    rotation: 0
  };

  const pipes = [];
  const gap = 300;
  const pipeW = 70;
  const speed = 2.5;

  let running = false;
  let gameover = false;

  function reset(){
    frames = 0; score = 0; pipes.length = 0;
    bird.y = H/2; bird.vel = 0; gameover = false; running = false;
    scoreEl.textContent = 'Score: 0';
    msg.textContent = 'Press Space to start';
  }

  function spawnPipe(){
    const top = Math.random()*(H - gap - 160) + 40;
    pipes.push({x: W, top: top, passed:false});
  }

  function update(){
    frames++;
    // bird cruise controlz
    bird.vel += bird.gravity;
    bird.y += bird.vel;
    bird.rotation = Math.min(Math.max(bird.vel / 10, -0.6), 1.2);

    if (running){
      if (frames % 100 === 0) spawnPipe();
      // move pipes
      for (let i = pipes.length-1; i >= 0; i--){
        const p = pipes[i];
        p.x -= speed;
        // scoring
        if (!p.passed && p.x + pipeW < bird.x - bird.r){ p.passed = true; score++; scoreEl.textContent = 'Score: ' + score; }
        // remove off-screen
        if (p.x + pipeW < -10) pipes.splice(i,1);
      }
    }

    // collisions
    if (bird.y + bird.r >= H - 20){
      endGame();
    }

    // pipe collision
    for (const p of pipes){
      const inX = bird.x + bird.r > p.x && bird.x - bird.r < p.x + pipeW;
      if (inX){
        if (bird.y - bird.r < p.top || bird.y + bird.r > p.top + gap){
          endGame();
        }
      }
    }
  }

  function endGame(){
    if (!gameover){
      gameover = true; running = false;
      msg.textContent = 'YOU EXPLODED INTO SMITHEREENS— Press Space to restart';
      if (score > high){ high = score; localStorage.setItem('flappy_high', high); highEl.textContent = 'High: ' + high; }
    }
  }

  function draw(){
    // background
    ctx.clearRect(0,0,W,H);
    
    ctx.fillStyle = '#ff8120ff';
    ctx.fillRect(0,H-20,W,20);

    // pipes
    ctx.fillStyle = '#ab4728ff';
    for (const p of pipes){
      // top
      ctx.fillRect(p.x, 0, pipeW, p.top);
      // bottom
      ctx.fillRect(p.x, p.top + gap, pipeW, H - (p.top + gap) - 20);
    }

    // bird
    ctx.save();
    ctx.translate(bird.x, bird.y);
    ctx.rotate(bird.rotation);
    // body
    ctx.fillStyle = '#131313ff';
    ctx.beginPath(); ctx.arc(0,0,bird.r,0,Math.PI*2); ctx.fill();
    // eye
    ctx.fillStyle = '#f6f6f6ff'; ctx.beginPath(); ctx.arc(6,-5,3,0,Math.PI*2); ctx.fill();
    // beak
    ctx.fillStyle = '#ffea2fff'; ctx.beginPath(); ctx.moveTo(bird.r-2,0); ctx.lineTo(bird.r+8,4); ctx.lineTo(bird.r+8,-4); ctx.closePath(); ctx.fill();
    ctx.restore();

   
  }

  function loop(){
    update();
    draw();
    requestAnimationFrame(loop);
  }

  // controls
  function flap(){
    if (gameover){ reset(); return; }
    if (!running){ running = true; msg.textContent = ''; spawnPipe(); }
    bird.vel = bird.jump; 
  }

  window.addEventListener('keydown', (e)=>{ if (e.code === 'Space') { e.preventDefault(); flap(); } });
  canvas.addEventListener('click', ()=>flap());
  document.addEventListener('visibilitychange', ()=>{ if (document.hidden) running = false; });

  // start loop
  reset();
  loop();

})();
