const cfg = window.HIKMA_CONFIG || {};

document.getElementById('year').textContent = new Date().getFullYear();
const subtitle = document.getElementById('player-subtitle');
if (subtitle) {
  subtitle.textContent = cfg.stationTagline || 'مساحة للصوت والمعنى';
}
const nowPlaying = document.getElementById('now-playing');
if (nowPlaying) {
  nowPlaying.textContent = cfg.nowPlaying || 'إذاعة حِكمة';
}

// Feedback form opens a prefilled email; no backend or database is required.
const suggestionForm = document.getElementById('suggestion-form');
if (suggestionForm) {
  suggestionForm.addEventListener('submit', (event) => {
    event.preventDefault();
    const formData = new FormData(suggestionForm);
    const name = (formData.get('name') || '').toString().trim();
    const type = (formData.get('type') || 'اقتراح').toString();
    const message = (formData.get('message') || '').toString().trim();
    const subject = encodeURIComponent(`اقتراح لحِكمة - ${type}`);
    const body = encodeURIComponent(`الاسم: ${name || 'غير محدد'}\nنوع الاقتراح: ${type}\n\nالاقتراح:\n${message}`);
    window.location.href = `mailto:marwansabra21@gmail.com?subject=${subject}&body=${body}`;
  });
}
