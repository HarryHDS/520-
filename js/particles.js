/**
 * Heart particle animation using Canvas
 */
(function() {
  const canvas = document.getElementById('particlesCanvas');
  if (!canvas) return;

  const ctx = canvas.getContext('2d');
  let particles = [];
  let animationId;
  let mouseX = -1000;
  let mouseY = -1000;

  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const rect = canvas.parentElement.getBoundingClientRect();
    canvas.width = rect.width * dpr;
    canvas.height = rect.height * dpr;
    canvas.style.width = rect.width + 'px';
    canvas.style.height = rect.height + 'px';
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.scale(dpr, dpr);
  }

  function heartPath(x, y, size) {
    ctx.beginPath();
    var s = size * 0.4;
    ctx.moveTo(x, y + s * 0.3);
    ctx.bezierCurveTo(x, y, x - s, y, x - s, y + s * 0.3);
    ctx.bezierCurveTo(x - s, y + s * 0.8, x, y + s * 1.2, x, y + s * 1.5);
    ctx.bezierCurveTo(x, y + s * 1.2, x + s, y + s * 0.8, x + s, y + s * 0.3);
    ctx.bezierCurveTo(x + s, y, x, y, x, y + s * 0.3);
  }

  var colors = [
    'rgba(236,72,153,',
    'rgba(244,114,182,',
    'rgba(251,207,232,',
    'rgba(253,224,71,',
    'rgba(244,63,94,',
    'rgba(249,168,212,',
  ];

  function createParticle() {
    var w = canvas.width / (Math.min(window.devicePixelRatio || 1, 2));
    var h = canvas.height / (Math.min(window.devicePixelRatio || 1, 2));
    return {
      x: Math.random() * w,
      y: h + 20,
      size: 6 + Math.random() * 14,
      speedY: -0.3 - Math.random() * 1.2,
      speedX: (Math.random() - 0.5) * 0.6,
      opacity: 0.15 + Math.random() * 0.45,
      color: colors[Math.floor(Math.random() * colors.length)],
      rotation: Math.random() * Math.PI * 2,
      rotSpeed: (Math.random() - 0.5) * 0.02,
      wobble: Math.random() * Math.PI * 2,
      wobbleSpeed: 0.01 + Math.random() * 0.03,
      wobbleAmp: 0.3 + Math.random() * 0.7,
      life: 1,
      decay: 0.001 + Math.random() * 0.003,
    };
  }

  function updateParticle(p) {
    var w = canvas.width / (Math.min(window.devicePixelRatio || 1, 2));
    var h = canvas.height / (Math.min(window.devicePixelRatio || 1, 2));
    p.y += p.speedY;
    p.x += p.speedX + Math.sin(p.wobble) * p.wobbleAmp;
    p.wobble += p.wobbleSpeed;
    p.rotation += p.rotSpeed;
    p.life -= p.decay;

    // Mouse repulsion
    var dx = p.x - mouseX;
    var dy = p.y - mouseY;
    var dist = Math.sqrt(dx * dx + dy * dy);
    if (dist < 80 && dist > 0) {
      var force = (80 - dist) / 80 * 1.5;
      p.x += (dx / dist) * force;
      p.y += (dy / dist) * force;
    }

    return p.life > 0 && p.y > -40 && p.x > -40 && p.x < w + 40;
  }

  function drawParticle(p) {
    ctx.save();
    ctx.globalAlpha = p.opacity * p.life;
    ctx.translate(p.x, p.y);
    ctx.rotate(p.rotation);

    if (Math.random() < 0.7) {
      // Draw heart
      heartPath(0, 0, p.size);
      ctx.fillStyle = p.color + (p.opacity * p.life) + ')';
      ctx.fill();
    } else {
      // Draw sparkle
      var s = p.size * 0.5;
      ctx.fillStyle = p.color + (p.opacity * p.life * 1.2) + ')';
      ctx.beginPath();
      for (var i = 0; i < 5; i++) {
        var angle = (i * 2 * Math.PI) / 5 - Math.PI / 2;
        var outerX = Math.cos(angle) * s;
        var outerY = Math.sin(angle) * s;
        var innerX = Math.cos(angle + Math.PI / 5) * s * 0.4;
        var innerY = Math.sin(angle + Math.PI / 5) * s * 0.4;
        if (i === 0) ctx.moveTo(outerX, outerY);
        else ctx.lineTo(outerX, outerY);
        ctx.lineTo(innerX, innerY);
      }
      ctx.closePath();
      ctx.fill();
    }

    ctx.restore();
  }

  function animate() {
    var w = canvas.width / (Math.min(window.devicePixelRatio || 1, 2));
    var h = canvas.height / (Math.min(window.devicePixelRatio || 1, 2));
    ctx.clearRect(0, 0, w, h);

    // Spawn new particles
    if (particles.length < 80 && Math.random() < 0.4) {
      particles.push(createParticle());
    }

    particles = particles.filter(function(p) {
      var alive = updateParticle(p);
      if (alive) drawParticle(p);
      return alive;
    });

    animationId = requestAnimationFrame(animate);
  }

  canvas.addEventListener('mousemove', function(e) {
    var rect = canvas.getBoundingClientRect();
    mouseX = e.clientX - rect.left;
    mouseY = e.clientY - rect.top;
  });

  canvas.addEventListener('mouseleave', function() {
    mouseX = -1000;
    mouseY = -1000;
  });

  // Touch support
  canvas.addEventListener('touchmove', function(e) {
    e.preventDefault();
    var rect = canvas.getBoundingClientRect();
    mouseX = e.touches[0].clientX - rect.left;
    mouseY = e.touches[0].clientY - rect.top;
  }, { passive: false });

  canvas.addEventListener('touchend', function() {
    mouseX = -1000;
    mouseY = -1000;
  });

  window.addEventListener('resize', function() {
    cancelAnimationFrame(animationId);
    resize();
    animate();
  });

  resize();
  animate();
})();
