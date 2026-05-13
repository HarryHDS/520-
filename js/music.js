/**
 * Background music manager
 * Uses Web Audio API to generate a simple romantic melody
 * since we cannot include audio files
 */
(function() {
  var toggle = document.getElementById('musicToggle');
  if (!toggle) return;

  var audioCtx = null;
  var isPlaying = false;
  var gainNode = null;
  var melodyInterval = null;

  // A simple pentatonic melody in C major
  var notes = [
    { freq: 523.25, dur: 0.4 },  // C5
    { freq: 587.33, dur: 0.3 },  // D5
    { freq: 659.25, dur: 0.5 },  // E5
    { freq: 523.25, dur: 0.3 },  // C5
    { freq: 659.25, dur: 0.4 },  // E5
    { freq: 783.99, dur: 0.6 },  // G5
    { freq: 659.25, dur: 0.3 },  // E5
    { freq: 587.33, dur: 0.3 },  // D5
    { freq: 523.25, dur: 0.5 },  // C5
    { freq: 440.00, dur: 0.3 },  // A4
    { freq: 523.25, dur: 0.5 },  // C5
    { freq: 659.25, dur: 0.5 },  // E5
    { freq: 587.33, dur: 0.4 },  // D5
    { freq: 523.25, dur: 0.8 },  // C5
    null,                         // rest
    { freq: 587.33, dur: 0.3 },  // D5
    { freq: 659.25, dur: 0.4 },  // E5
    { freq: 783.99, dur: 0.6 },  // G5
    { freq: 880.00, dur: 0.5 },  // A5
    { freq: 783.99, dur: 0.3 },  // G5
    { freq: 659.25, dur: 0.4 },  // E5
    { freq: 523.25, dur: 0.6 },  // C5
    { freq: 659.25, dur: 0.5 },  // E5
    { freq: 587.33, dur: 0.3 },  // D5
    { freq: 523.25, dur: 0.8 },  // C5
  ];

  var noteIndex = 0;

  function initAudio() {
    if (audioCtx) return;
    try {
      audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      gainNode = audioCtx.createGain();
      gainNode.gain.value = 0.08;
      gainNode.connect(audioCtx.destination);
    } catch (e) {
      console.log('Audio not supported');
    }
  }

  function playNote(freq, duration, startTime) {
    if (!audioCtx || !gainNode) return;
    var osc = audioCtx.createOscillator();
    var noteGain = audioCtx.createGain();

    osc.type = 'sine';
    osc.frequency.value = freq;

    noteGain.gain.setValueAtTime(0, startTime);
    noteGain.gain.linearRampToValueAtTime(0.6, startTime + 0.05);
    noteGain.gain.exponentialRampToValueAtTime(0.01, startTime + duration);

    osc.connect(noteGain);
    noteGain.connect(gainNode);

    osc.start(startTime);
    osc.stop(startTime + duration + 0.05);
  }

  function playMelody() {
    if (!audioCtx || !isPlaying) return;
    var now = audioCtx.currentTime;
    var note = notes[noteIndex];
    if (note) {
      playNote(note.freq, note.dur, now);
    }
    var gap = note ? note.dur + 0.08 : 0.2;
    noteIndex = (noteIndex + 1) % notes.length;

    melodyInterval = setTimeout(playMelody, gap * 1000);
  }

  function startMusic() {
    initAudio();
    if (audioCtx && audioCtx.state === 'suspended') {
      audioCtx.resume();
    }
    isPlaying = true;
    toggle.classList.add('playing');
    toggle.textContent = '🎵';
    noteIndex = 0;
    playMelody();
    localStorage.setItem('valentine_music', 'on');
  }

  function stopMusic() {
    isPlaying = false;
    toggle.classList.remove('playing');
    toggle.textContent = '🔇';
    if (melodyInterval) {
      clearTimeout(melodyInterval);
      melodyInterval = null;
    }
    localStorage.setItem('valentine_music', 'off');
  }

  function toggleMusic() {
    if (isPlaying) {
      stopMusic();
    } else {
      startMusic();
    }
  }

  toggle.addEventListener('click', toggleMusic);

  // Auto-start (browsers require user interaction, so we try on first click anywhere)
  var autoStarted = false;
  function tryAutoStart() {
    if (autoStarted) return;
    var pref = localStorage.getItem('valentine_music');
    if (pref !== 'off') {
      startMusic();
    }
    autoStarted = true;
  }

  document.addEventListener('click', tryAutoStart, { once: false });

  // Stop after the first click if user clicks toggle
  if (localStorage.getItem('valentine_music') === 'off') {
    toggle.textContent = '🔇';
  }
})();
