/* Ensan Çelik — etkileşimler */
(() => {
  'use strict';

  // Teklif formunun gönderileceği adres. Boş bırakılırsa form "demo" modunda çalışır
  // ve hiçbir yere veri göndermez. Örn: 'teklif@alanadiniz.com'
  const CONTACT_EMAIL = 'alperenates@ensancelik.com.tr';

  document.documentElement.classList.add('js');
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---- Üst menü ---- */
  const header = document.getElementById('header');
  const nav = document.getElementById('nav');
  const burger = document.getElementById('burger');


  const setMenu = (open) => {
    nav.classList.toggle('is-open', open);
    burger.setAttribute('aria-expanded', String(open));
    burger.setAttribute('aria-label', open ? 'Menüyü kapat' : 'Menüyü aç');
  };
  burger.addEventListener('click', () => setMenu(!nav.classList.contains('is-open')));
  nav.addEventListener('click', (e) => { if (e.target.closest('a')) setMenu(false); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') setMenu(false); });

  /* ---- Kaydırınca belirme ---- */
  const reveals = document.querySelectorAll('.reveal');
  // Aynı ızgaradaki kardeş öğeler sırayla gelsin
  document.querySelectorAll('.cards, .steps, .areas, .gallery').forEach((group) => {
    [...group.children].forEach((el, i) => el.style.setProperty('--d', `${i * 70}ms`));
  });

  if ('IntersectionObserver' in window && !reduceMotion) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-in');
        io.unobserve(entry.target);
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    reveals.forEach((el) => io.observe(el));
  } else {
    reveals.forEach((el) => el.classList.add('is-in'));
  }

  /* ---- Sayaçlar ---- */
  const fmt = new Intl.NumberFormat('tr-TR');
  const counters = document.querySelectorAll('[data-count]');
  const runCounter = (el) => {
    const target = Number(el.dataset.count);
    const duration = 1600;
    const start = performance.now();
    const tick = (now) => {
      const t = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - t, 4);
      el.textContent = fmt.format(Math.round(target * eased));
      if (t < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  };
  if ('IntersectionObserver' in window && !reduceMotion) {
    const co = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        runCounter(entry.target);
        co.unobserve(entry.target);
      });
    }, { threshold: 0.6 });
    counters.forEach((el) => co.observe(el));
  }

  /* ---- Teklif formu ---- */
  const form = document.getElementById('teklif');
  const status = document.getElementById('durum');

  form.addEventListener('input', (e) => e.target.classList.remove('is-invalid'));
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    status.className = 'form__status';

    let firstInvalid = null;
    form.querySelectorAll('[required], [type="email"]').forEach((field) => {
      const bad = !field.checkValidity();
      field.classList.toggle('is-invalid', bad);
      if (bad && !firstInvalid) firstInvalid = field;
    });
    if (firstInvalid) {
      status.textContent = 'Lütfen işaretli alanları kontrol edin.';
      status.classList.add('err');
      firstInvalid.focus();
      return;
    }

    const data = Object.fromEntries(new FormData(form));
    if (!CONTACT_EMAIL) {
      status.textContent = 'Form demo modunda: henüz bir e-posta adresine bağlı değil.';
      status.classList.add('err');
      return;
    }

    const body = [
      `Ad Soyad: ${data.ad}`,
      `Firma: ${data.firma || '-'}`,
      `E-posta: ${data.eposta}`,
      `Telefon: ${data.telefon || '-'}`,
      `Proje türü: ${data.tur}`,
      '',
      data.mesaj,
    ].join('\n');
    window.location.href = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent('Teklif talebi — ' + data.tur)}&body=${encodeURIComponent(body)}`;
    status.textContent = 'E-posta uygulamanız açılıyor; gönder’e basarak talebinizi iletebilirsiniz.';
    status.classList.add('ok');
  });

  document.getElementById('yil').textContent = new Date().getFullYear();
})();
