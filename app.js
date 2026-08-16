(() => {
  const root = document.documentElement;
  const languageButton = document.getElementById('languageButton');
  const shareButton = document.getElementById('shareButton');
  const copyButton = document.getElementById('copyButton');
  const toast = document.getElementById('toast');
  let language = localStorage.getItem('ga-card-language') || 'ar';
  let toastTimer;

  const labels = {
    ar: { share: 'مشاركة البطاقة', copied: 'تم نسخ رابط البطاقة', shared: 'تمت مشاركة البطاقة', unavailable: 'تعذرت المشاركة؛ تم نسخ الرابط', switcher: 'Switch to English' },
    en: { share: 'Share card', copied: 'Card link copied', shared: 'Card shared', unavailable: 'Sharing unavailable; link copied', switcher: 'التبديل إلى العربية' }
  };

  function showToast(message) {
    clearTimeout(toastTimer);
    toast.textContent = message;
    toast.classList.add('show');
    toastTimer = setTimeout(() => toast.classList.remove('show'), 2400);
  }

  function setLanguage(next) {
    language = next;
    root.lang = next;
    root.dir = next === 'ar' ? 'rtl' : 'ltr';
    document.querySelectorAll('[data-ar][data-en]').forEach((node) => {
      node.textContent = node.dataset[next];
    });
    languageButton.querySelector('span').textContent = next === 'ar' ? 'EN' : 'AR';
    languageButton.setAttribute('aria-label', labels[next].switcher);
    shareButton.setAttribute('aria-label', labels[next].share);
    localStorage.setItem('ga-card-language', next);
  }

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(location.href.split('#')[0]);
      showToast(labels[language].copied);
    } catch (_) {
      const input = document.createElement('input');
      input.value = location.href.split('#')[0];
      document.body.appendChild(input);
      input.select();
      document.execCommand('copy');
      input.remove();
      showToast(labels[language].copied);
    }
  }

  languageButton.addEventListener('click', () => setLanguage(language === 'ar' ? 'en' : 'ar'));
  copyButton.addEventListener('click', copyLink);
  shareButton.addEventListener('click', async () => {
    const shareData = {
      title: 'Hassan ALBALUSHI | Golden Angles',
      text: language === 'ar' ? 'البطاقة الرقمية لحسن ألبالوشي — الزوايا الذهبية' : 'Hassan ALBALUSHI — Golden Angles digital business card',
      url: location.href.split('#')[0]
    };
    if (navigator.share) {
      try { await navigator.share(shareData); showToast(labels[language].shared); return; }
      catch (error) { if (error && error.name === 'AbortError') return; }
    }
    await copyLink();
  });

  document.querySelectorAll('.service > button').forEach((button) => {
    button.addEventListener('click', () => {
      const article = button.closest('.service');
      const wasActive = article.classList.contains('active');
      document.querySelectorAll('.service').forEach((item) => {
        item.classList.remove('active');
        item.querySelector('button').setAttribute('aria-expanded', 'false');
      });
      if (!wasActive) {
        article.classList.add('active');
        button.setAttribute('aria-expanded', 'true');
      }
    });
  });

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => { if (entry.isIntersecting) entry.target.classList.add('visible'); });
  }, { threshold: 0.14 });
  document.querySelectorAll('.reveal').forEach((node) => observer.observe(node));

  setLanguage(language);
})();
