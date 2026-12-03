/* Giovanna Crisafulli · Like a Wave — script essenziale */
(function () {
  'use strict';

  var header = document.querySelector('.header');
  var toggle = document.querySelector('.nav-toggle');
  var nav = document.getElementById('site-nav');
  var mq = window.matchMedia('(max-width: 999px)');

  /* Header: bordo leggero dopo lo scroll */
  function onScroll() { header.classList.toggle('is-scrolled', window.scrollY > 8); }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* Altezza header reale -> scroll-padding */
  function syncHeaderHeight() {
    document.documentElement.style.setProperty('--header-h', header.offsetHeight + 'px');
  }
  window.addEventListener('resize', syncHeaderHeight);
  syncHeaderHeight();

  /* Menu mobile */
  function setMenu(open) {
    toggle.setAttribute('aria-expanded', String(open));
    toggle.querySelector('.visually-hidden').textContent = open ? 'Chiudi il menu' : 'Apri il menu';
    nav.classList.toggle('is-open', open);
  }
  toggle.addEventListener('click', function () {
    setMenu(toggle.getAttribute('aria-expanded') !== 'true');
  });
  nav.addEventListener('click', function (e) {
    if (e.target.closest('a') && mq.matches) setMenu(false);
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && nav.classList.contains('is-open')) { setMenu(false); toggle.focus(); }
  });
  document.addEventListener('click', function (e) {
    if (nav.classList.contains('is-open') && !header.contains(e.target)) setMenu(false);
  });
  mq.addEventListener('change', function () { setMenu(false); });

  /* Voce di menu attiva */
  var links = Array.prototype.slice.call(document.querySelectorAll('.nav__list a'));
  var map = {};
  links.forEach(function (a) { map[a.getAttribute('href').slice(1)] = a; });
  if ('IntersectionObserver' in window) {
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting && map[entry.target.id]) {
          links.forEach(function (l) { l.classList.remove('is-active'); });
          map[entry.target.id].classList.add('is-active');
        }
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    Object.keys(map).forEach(function (id) {
      var el = document.getElementById(id);
      if (el) spy.observe(el);
    });
  }

  /* Apparizione delicata dei contenuti */
  var reveals = document.querySelectorAll('.reveal, [data-flow]');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) { entry.target.classList.add('is-visible'); io.unobserve(entry.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.05 });
    reveals.forEach(function (el) { io.observe(el); });
  } else {
    reveals.forEach(function (el) { el.classList.add('is-visible'); });
  }

  /* Come funziona: la linea si riempie con lo scroll e i passi si illuminano */
  var journey = document.querySelector('[data-journey]');
  if (journey) {
    var steps = journey.querySelectorAll('.journey__step');
    var vertical = window.matchMedia('(max-width: 900px)');
    var ticking = false;
    var updateJourney = function () {
      ticking = false;
      var r = journey.getBoundingClientRect();
      var vh = window.innerHeight;
      var start = vh * 0.78;
      var span = vertical.matches ? Math.max(r.height - 56, 1) : vh * 0.38;
      var p = Math.min(Math.max((start - r.top - (vertical.matches ? 28 : 36)) / span, 0), 1);
      journey.style.setProperty('--p', p.toFixed(3));
      steps.forEach(function (step, i) {
        var threshold = steps.length > 1 ? i / (steps.length - 1) : 0;
        step.classList.toggle('is-active', p >= threshold - 0.001 && r.top < vh * 0.9);
      });
    };
    var requestJourney = function () {
      if (!ticking) { ticking = true; window.requestAnimationFrame(updateJourney); }
    };
    window.addEventListener('scroll', requestJourney, { passive: true });
    window.addEventListener('resize', requestJourney);
    updateJourney();
  }

  /* FAQ accordion (tutte le tendine partono chiuse) */
  document.querySelectorAll('.faq__q button').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var open = btn.getAttribute('aria-expanded') === 'true';
      btn.setAttribute('aria-expanded', String(!open));
      document.getElementById(btn.getAttribute('aria-controls')).classList.toggle('is-open', !open);
    });
  });

  /* Modulo contatti
     L'invio avviene solo se data-endpoint contiene l'URL di un servizio configurato
     (es. Formspree, Netlify Forms, script PHP) collegato al recapito autorizzato.
     Senza endpoint nessun dato viene inviato e non viene mostrata alcuna falsa conferma. */
  var form = document.getElementById('contact-form');
  if (form) {
    var status = form.querySelector('.form__status');
    var submit = form.querySelector('.form__submit');

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      status.textContent = '';

      var invalid = null;
      form.querySelectorAll('[required]').forEach(function (field) {
        var ok = field.type === 'checkbox' ? field.checked : field.checkValidity() && field.value.trim() !== '';
        field.setAttribute('aria-invalid', ok ? 'false' : 'true');
        if (!ok && !invalid) invalid = field;
      });
      if (invalid) {
        status.textContent = 'Completa i campi obbligatori e accetta l’informativa privacy.';
        invalid.focus();
        return;
      }

      var endpoint = form.getAttribute('data-endpoint');
      if (!endpoint) {
        status.innerHTML = 'L’invio tramite modulo non è ancora disponibile: la tua richiesta <strong>non è stata inviata</strong>. Puoi contattarmi su <a href="https://www.instagram.com/giovanna__crisafulli/" target="_blank" rel="noopener">Instagram</a>.';
        return;
      }

      submit.disabled = true;
      fetch(endpoint, { method: 'POST', body: new FormData(form), headers: { Accept: 'application/json' } })
        .then(function (res) {
          if (!res.ok) throw new Error(res.status);
          form.reset();
          status.textContent = 'Grazie, la tua richiesta è stata inviata. Ti risponderò al più presto.';
        })
        .catch(function () {
          status.innerHTML = 'Si è verificato un problema durante l’invio. Riprova più tardi oppure scrivimi su <a href="https://www.instagram.com/giovanna__crisafulli/" target="_blank" rel="noopener">Instagram</a>.';
        })
        .finally(function () { submit.disabled = false; });
    });

    form.addEventListener('input', function (e) {
      if (e.target.getAttribute('aria-invalid') === 'true') e.target.setAttribute('aria-invalid', 'false');
    });
  }

  /* Copyright dinamico */
  var year = document.getElementById('year');
  if (year) year.textContent = new Date().getFullYear();
})();
