/**
 * Draw & Guess mini game
 */
(function() {
  var canvas = document.getElementById('drawCanvas');
  var ctx;
  var promptEl = document.getElementById('guessPromptEmoji');
  var hintEl = document.getElementById('guessHint');
  var guessInput = document.getElementById('guessInput');
  var guessBtn = document.getElementById('guessBtn');
  var feedbackEl = document.getElementById('guessFeedback');
  var clearBtn = document.getElementById('drawClear');
  var newPromptBtn = document.getElementById('drawNewPrompt');

  if (!canvas) return;

  // Resize canvas for sharp rendering
  function resizeCanvas() {
    var rect = canvas.parentElement.getBoundingClientRect();
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    var w = rect.width;
    canvas.width = w * dpr;
    canvas.height = w * 0.6 * dpr;
    canvas.style.width = w + 'px';
    canvas.style.height = (w * 0.6) + 'px';
    if (ctx) {
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.scale(dpr, dpr);
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
    }
  }

  ctx = canvas.getContext('2d');
  resizeCanvas();
  window.addEventListener('resize', resizeCanvas);

  // Drawing state
  var isDrawing = false;
  var currentColor = '#ec4899';
  var lineWidth = 4;
  var lastX = 0;
  var lastY = 0;

  // Prompts
  var prompts = [
    { emoji: '💕', hint: '两颗心在一起' },
    { emoji: '🌹', hint: '爱情的象征' },
    { emoji: '💍', hint: '一生的承诺' },
    { emoji: '🎁', hint: '精心准备的惊喜' },
    { emoji: '💌', hint: '写满爱意的信' },
    { emoji: '🌙', hint: '夜晚的浪漫' },
    { emoji: '🦋', hint: '心动的感觉' },
    { emoji: '🎵', hint: '只属于我们的歌' },
    { emoji: '🏠', hint: '一起筑造的未来' },
    { emoji: '💋', hint: '甜蜜的表达' },
    { emoji: '🌈', hint: '遇见你后的世界' },
    { emoji: '🧸', hint: '软软的陪伴' },
  ];

  var currentPrompt = null;
  var guessAttempts = 0;
  var STORAGE_KEY = 'valentine_drawings';

  function pickPrompt() {
    currentPrompt = prompts[Math.floor(Math.random() * prompts.length)];
    if (promptEl) promptEl.textContent = currentPrompt.emoji;
    if (hintEl) hintEl.textContent = '???';
    if (feedbackEl) {
      feedbackEl.textContent = '';
      feedbackEl.className = 'guess-feedback';
    }
    if (guessInput) guessInput.value = '';
    guessAttempts = 0;
  }

  function getPos(e) {
    var rect = canvas.getBoundingClientRect();
    var clientX, clientY;
    if (e.touches) {
      clientX = e.touches[0].clientX;
      clientY = e.touches[0].clientY;
    } else {
      clientX = e.clientX;
      clientY = e.clientY;
    }
    return {
      x: clientX - rect.left,
      y: clientY - rect.top,
    };
  }

  function startDraw(e) {
    e.preventDefault();
    isDrawing = true;
    var pos = getPos(e);
    lastX = pos.x;
    lastY = pos.y;
  }

  function draw(e) {
    if (!isDrawing) return;
    e.preventDefault();
    var pos = getPos(e);
    ctx.beginPath();
    ctx.moveTo(lastX, lastY);
    ctx.lineTo(pos.x, pos.y);
    ctx.strokeStyle = currentColor;
    ctx.lineWidth = lineWidth;
    ctx.stroke();
    lastX = pos.x;
    lastY = pos.y;
  }

  function stopDraw() {
    isDrawing = false;
    saveDrawing();
  }

  canvas.addEventListener('mousedown', startDraw);
  canvas.addEventListener('mousemove', draw);
  canvas.addEventListener('mouseup', stopDraw);
  canvas.addEventListener('mouseleave', stopDraw);
  canvas.addEventListener('touchstart', startDraw, { passive: false });
  canvas.addEventListener('touchmove', draw, { passive: false });
  canvas.addEventListener('touchend', stopDraw);

  function saveDrawing() {
    try {
      var dataUrl = canvas.toDataURL();
      var drawings = [];
      var saved = localStorage.getItem(STORAGE_KEY);
      if (saved) drawings = JSON.parse(saved);
      drawings.push({ date: new Date().toISOString(), data: dataUrl });
      if (drawings.length > 10) drawings = drawings.slice(-10);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(drawings));
    } catch (e) { /* ignore storage full */ }
  }

  // Clear canvas
  if (clearBtn) {
    clearBtn.addEventListener('click', function() {
      var w = canvas.width / (Math.min(window.devicePixelRatio || 1, 2));
      var h = canvas.height / (Math.min(window.devicePixelRatio || 1, 2));
      ctx.clearRect(0, 0, w, h);
    });
  }

  // New prompt
  if (newPromptBtn) {
    newPromptBtn.addEventListener('click', pickPrompt);
  }

  // Color pickers
  var colorBtns = document.querySelectorAll('.draw-color');
  colorBtns.forEach(function(btn) {
    btn.addEventListener('click', function() {
      currentColor = this.dataset.color;
      colorBtns.forEach(function(b) { b.classList.remove('active'); });
      this.classList.add('active');
    });
  });

  // Line width tools
  var toolBtns = document.querySelectorAll('.draw-tool[data-size]');
  toolBtns.forEach(function(btn) {
    btn.addEventListener('click', function() {
      lineWidth = parseInt(this.dataset.size);
      toolBtns.forEach(function(b) { b.classList.remove('active'); });
      this.classList.add('active');
    });
  });

  // Guess
  function checkGuess() {
    if (!currentPrompt) return;
    var guess = guessInput.value.trim();
    if (!guess) return;

    guessAttempts++;
    var lowered = guess.toLowerCase();
    var hintLowered = currentPrompt.hint.toLowerCase();

    if (lowered === hintLowered || lowered.includes(hintLowered) || hintLowered.includes(lowered)) {
      if (feedbackEl) {
        feedbackEl.textContent = '猜对了！就是「' + currentPrompt.hint + '」💕';
        feedbackEl.className = 'guess-feedback correct';
      }
      if (hintEl) hintEl.textContent = currentPrompt.hint;
    } else if (guessAttempts >= 3) {
      if (feedbackEl) {
        feedbackEl.textContent = '提示：答案是「' + currentPrompt.hint + '」';
        feedbackEl.className = 'guess-feedback wrong';
      }
      if (hintEl) hintEl.textContent = currentPrompt.hint;
    } else {
      if (feedbackEl) {
        feedbackEl.textContent = '不太对哦，再试一次～（' + guessAttempts + '/3）';
        feedbackEl.className = 'guess-feedback wrong';
      }
    }
  }

  if (guessBtn) {
    guessBtn.addEventListener('click', checkGuess);
  }

  if (guessInput) {
    guessInput.addEventListener('keydown', function(e) {
      if (e.key === 'Enter') checkGuess();
    });
  }

  // Init
  pickPrompt();
})();
