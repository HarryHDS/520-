/**
 * Memory card matching game - flip hearts to find pairs
 */
(function() {
  var board = document.getElementById('gameBoard');
  var movesEl = document.getElementById('gameMoves');
  var pairsEl = document.getElementById('gamePairs');
  var resetBtn = document.getElementById('gameReset');

  if (!board) return;

  var emojis = ['💕', '💖', '💗', '💝', '💌', '💓', '🩷', '🌹'];
  var cards = [];
  var flippedCards = [];
  var moves = 0;
  var matchedPairs = 0;
  var totalPairs = emojis.length;
  var canFlip = true;

  function shuffle(arr) {
    var a = arr.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var tmp = a[i]; a[i] = a[j]; a[j] = tmp;
    }
    return a;
  }

  function createBoard() {
    var pairs = [];
    emojis.forEach(function(emoji) {
      pairs.push(emoji, emoji);
    });
    var shuffled = shuffle(pairs);
    cards = shuffled.map(function(emoji, index) {
      return { emoji: emoji, id: index, matched: false, flipped: false };
    });

    board.innerHTML = '';
    flippedCards = [];
    moves = 0;
    matchedPairs = 0;
    canFlip = true;

    if (movesEl) movesEl.textContent = '0';
    if (pairsEl) pairsEl.textContent = '0 / ' + totalPairs;

    cards.forEach(function(card, index) {
      var cardEl = document.createElement('div');
      cardEl.className = 'game-card';
      cardEl.dataset.index = index;
      cardEl.innerHTML =
        '<div class="card-face card-front">' + card.emoji + '</div>' +
        '<div class="card-face card-back">💝</div>';
      cardEl.addEventListener('click', function() { flipCard(index, cardEl); });
      board.appendChild(cardEl);
    });
  }

  function flipCard(index, cardEl) {
    if (!canFlip) return;
    if (cards[index].flipped || cards[index].matched) return;
    if (flippedCards.length >= 2) return;

    cards[index].flipped = true;
    cardEl.classList.add('flipped');
    flippedCards.push({ index: index, el: cardEl });

    if (flippedCards.length === 2) {
      moves++;
      if (movesEl) movesEl.textContent = moves;
      checkMatch();
    }
  }

  function checkMatch() {
    canFlip = false;
    var first = flippedCards[0];
    var second = flippedCards[1];

    if (cards[first.index].emoji === cards[second.index].emoji) {
      cards[first.index].matched = true;
      cards[second.index].matched = true;
      first.el.classList.add('matched');
      second.el.classList.add('matched');
      matchedPairs++;
      if (pairsEl) pairsEl.textContent = matchedPairs + ' / ' + totalPairs;
      flippedCards = [];
      canFlip = true;

      if (matchedPairs === totalPairs) {
        setTimeout(function() {
          showWin();
        }, 600);
      }
    } else {
      setTimeout(function() {
        cards[first.index].flipped = false;
        cards[second.index].flipped = false;
        first.el.classList.remove('flipped');
        second.el.classList.remove('flipped');
        flippedCards = [];
        canFlip = true;
      }, 800);
    }
  }

  function showWin() {
    var congrats = document.createElement('div');
    congrats.style.cssText =
      'text-align:center;padding:24px;animation:scaleIn 0.5s ease;';
    congrats.innerHTML =
      '<div style="font-size:3rem;margin-bottom:8px;">🎉</div>' +
      '<p style="font-family:var(--font-serif);font-size:1.3rem;color:var(--pink-500);">太棒了！全部找到啦！</p>' +
      '<p style="color:var(--text-light);margin-top:8px;">共用了 ' + moves + ' 步</p>' +
      '<p style="color:var(--text-muted);font-size:0.9rem;margin-top:4px;">你们的心有灵犀一点通 💕</p>';
    board.innerHTML = '';
    board.appendChild(congrats);
  }

  if (resetBtn) {
    resetBtn.addEventListener('click', createBoard);
  }

  createBoard();
})();
