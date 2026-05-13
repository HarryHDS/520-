/**
 * Love timeline - interactive memories
 */
(function() {
  var container = document.getElementById('timeline');
  var addBtn = document.getElementById('timelineAddBtn');
  var form = document.getElementById('timelineForm');
  var saveBtn = document.getElementById('timelineSave');
  var cancelBtn = document.getElementById('timelineCancel');

  if (!container) return;

  var STORAGE_KEY = 'valentine_timeline';

  // Default memories
  var defaultMemories = [
    { date: '2024-05-20', title: '初次相遇', desc: '那一天，遇见了生命中最美好的你' },
    { date: '2024-06-01', title: '第一次约会', desc: '心跳加速，手心出汗，却假装很镇定' },
    { date: '2024-08-14', title: '在一起的日子', desc: '终于鼓起勇气说出那句话，你点头的那一刻，世界都亮了' },
    { date: '2024-12-25', title: '第一个圣诞节', desc: '雪花和礼物都不及你的笑容温暖' },
  ];

  function loadMemories() {
    try {
      var saved = localStorage.getItem(STORAGE_KEY);
      if (saved) return JSON.parse(saved);
    } catch (e) { /* ignore */ }
    return defaultMemories.slice();
  }

  function saveMemories(memories) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(memories));
  }

  function renderTimeline() {
    var memories = loadMemories();
    container.innerHTML = '';

    memories.forEach(function(mem, index) {
      var item = document.createElement('div');
      item.className = 'timeline-item';
      item.style.transitionDelay = (index * 0.1) + 's';
      item.innerHTML =
        '<div class="timeline-dot"></div>' +
        '<div class="timeline-content">' +
          '<div class="timeline-date">' + escapeHTML(mem.date) + '</div>' +
          '<div class="timeline-title">' + escapeHTML(mem.title) + '</div>' +
          '<div class="timeline-desc">' + escapeHTML(mem.desc) + '</div>' +
        '</div>';
      container.appendChild(item);

      // Trigger animation after a short delay
      setTimeout(function() { item.classList.add('visible'); }, 100);
    });
  }

  function escapeHTML(str) {
    var div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
  }

  // Add button
  if (addBtn) {
    addBtn.addEventListener('click', function() {
      form.classList.toggle('show');
    });
  }

  // Cancel
  if (cancelBtn) {
    cancelBtn.addEventListener('click', function() {
      form.classList.remove('show');
      document.getElementById('tlDate').value = '';
      document.getElementById('tlTitle').value = '';
      document.getElementById('tlDesc').value = '';
    });
  }

  // Save
  if (saveBtn) {
    saveBtn.addEventListener('click', function() {
      var date = document.getElementById('tlDate').value.trim();
      var title = document.getElementById('tlTitle').value.trim();
      var desc = document.getElementById('tlDesc').value.trim();

      if (!date || !title) return;

      var memories = loadMemories();
      memories.push({ date: date, title: title, desc: desc });
      memories.sort(function(a, b) { return a.date.localeCompare(b.date); });
      saveMemories(memories);

      document.getElementById('tlDate').value = '';
      document.getElementById('tlTitle').value = '';
      document.getElementById('tlDesc').value = '';
      form.classList.remove('show');
      renderTimeline();
    });
  }

  // Scroll animation
  function handleScroll() {
    var items = container.querySelectorAll('.timeline-item');
    items.forEach(function(item) {
      var rect = item.getBoundingClientRect();
      if (rect.top < window.innerHeight * 0.85) {
        item.classList.add('visible');
      }
    });
  }

  window.addEventListener('scroll', handleScroll);

  // Init
  renderTimeline();
  // Trigger initial visibility check
  setTimeout(handleScroll, 300);
})();
