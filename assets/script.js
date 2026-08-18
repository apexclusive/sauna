(function () {
  const intro = document.getElementById('intro');
  const site = document.getElementById('site');
  const steamCanvas = document.getElementById('steam-canvas');
  const steamCtx = steamCanvas && steamCanvas.getContext ? steamCanvas.getContext('2d') : null;

  function resizeSteam() {
    if (!steamCanvas) return;
    const hero = document.querySelector('.hero');
    if (!hero) return;
    const rect = hero.getBoundingClientRect();
    steamCanvas.width = Math.max(300, Math.floor(rect.width));
    steamCanvas.height = Math.max(220, Math.floor(rect.height));
    steamCanvas.style.width = rect.width + 'px';
    steamCanvas.style.height = rect.height + 'px';
  }

  resizeSteam();
  window.addEventListener('resize', resizeSteam);

  const steam = [];
  function spawnSteam() {
    if (!steamCtx || !steamCanvas) return;
    const w = steamCanvas.width;
    const h = steamCanvas.height;
    const count = Math.max(6, Math.round(w / 220));
    for (let i = 0; i < count; i++) {
      steam.push({
        x: Math.random() * w,
        y: h + Math.random() * 50,
        r: 30 + Math.random() * 100,
        vx: (Math.random() - 0.5) * 0.7,
        vy: -(0.2 + Math.random() * 0.7),
        life: 250 + Math.random() * 260,
        alpha: 0.04 + Math.random() * 0.16
      });
    }
  }

  function drawSteam() {
    if (!steamCtx || !steamCanvas) return;
    steamCtx.clearRect(0, 0, steamCanvas.width, steamCanvas.height);

    for (let i = steam.length - 1; i >= 0; i--) {
      const s = steam[i];
      s.x += s.vx;
      s.y += s.vy;
      s.life--;
      s.alpha *= 0.9985;

      const g = steamCtx.createRadialGradient(s.x, s.y, 1, s.x, s.y, s.r);
      g.addColorStop(0, 'rgba(255,255,255,' + (s.alpha * 0.8) + ')');
      g.addColorStop(0.35, 'rgba(255,255,255,' + (s.alpha * 0.4) + ')');
      g.addColorStop(1, 'rgba(255,255,255,0)');
      steamCtx.fillStyle = g;
      steamCtx.beginPath();
      steamCtx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      steamCtx.fill();

      if (s.life <= 0 || s.y < -s.r || s.alpha < 0.003) {
        steam.splice(i, 1);
      }
    }

    if (steam.length < Math.max(12, Math.round(steamCanvas.width / 220))) {
      spawnSteam();
    }

    requestAnimationFrame(drawSteam);
  }

  spawnSteam();
  requestAnimationFrame(drawSteam);

  function revealIntro() {
    if (!intro) return;
    intro.classList.add('fade-out');
    setTimeout(function () {
      intro.style.display = 'none';
      site.classList.remove('hidden');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      startHero();
      setTimeout(resizeSteam, 120);
    }, 2000);
  }

  const INTRO_MS = 2000;
  const skipEvents = ['keydown', 'touchstart', 'mousemove', 'click'];
  let skipDone = false;
  skipEvents.forEach(function (eventName) {
    window.addEventListener(eventName, function () {
      if (skipDone) return;
      skipDone = true;
      revealIntro();
    });
  });

  setTimeout(function () {
    if (!skipDone) revealIntro();
  }, INTRO_MS);

  let heroInterval = null;
  function startHero() {
    const slides = Array.from(document.querySelectorAll('.hero-slides .slide'));
    if (!slides.length) return;
    slides.forEach(function (slide) { slide.classList.remove('active'); });
    let idx = 0;
    slides[idx].classList.add('active');
    heroInterval = setInterval(function () {
      slides[idx].classList.remove('active');
      idx = (idx + 1) % slides.length;
      slides[idx].classList.add('active');
    }, 5000);
  }

  function stopHero() {
    if (heroInterval) {
      clearInterval(heroInterval);
      heroInterval = null;
    }
  }

  document.querySelectorAll('a[href^="#"]').forEach(function (link) {
    link.addEventListener('click', function (event) {
      const href = link.getAttribute('href');
      if (!href || href.length <= 1) return;
      event.preventDefault();
      const target = document.querySelector(href);
      if (target) {
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  });

  const heroHeading = document.querySelector('.cinema');
  if (heroHeading) {
    const words = heroHeading.innerText.split(' ');
    heroHeading.innerHTML = '';
    words.forEach(function (word, index) {
      const span = document.createElement('span');
      span.textContent = word;
      span.style.opacity = '0';
      span.style.display = 'inline-block';
      span.style.whiteSpace = 'pre';
      span.style.transform = 'translateY(18px)';
      span.style.marginRight = index < words.length - 1 ? '0.28em' : '0';
      span.style.transition = 'opacity 700ms ease ' + (0.5 + index * 0.04) + 's, transform 900ms cubic-bezier(.2,.9,.3,1) ' + (0.5 + index * 0.04) + 's';
      heroHeading.appendChild(span);
    });

    setTimeout(function () {
      heroHeading.querySelectorAll('span').forEach(function (span) {
        span.style.opacity = '1';
        span.style.transform = 'translateY(0)';
      });
    }, 1200);
  }

  const revealEls = document.querySelectorAll('.reveal');
  const observer = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
      }
    });
  }, { threshold: 0.14 });

  revealEls.forEach(function (el) {
    observer.observe(el);
  });

  document.querySelectorAll('[data-speed]').forEach(function (item) {
    const speed = Number(item.dataset.speed) || 0;
    item.style.transform = 'translate3d(0,0,0)';
    window.addEventListener('scroll', function () {
      const rect = item.getBoundingClientRect();
      const offset = (window.innerHeight - rect.top) * speed * 0.1;
      item.style.transform = 'translate3d(0,' + offset + 'px,0)';
    }, { passive: true });
  });

  const modal = document.getElementById('modal');
  const openModalBtn = document.getElementById('open-modal');
  const modalClose = modal && modal.querySelector('.modal-close');
  const modalForm = document.getElementById('modal-form');

  function openModal() {
    if (!modal) return;
    modal.classList.remove('hidden');
    modal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    stopHero();
  }

  function closeModal() {
    if (!modal) return;
    modal.classList.add('hidden');
    modal.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
    startHero();
  }

  if (openModalBtn) {
    openModalBtn.addEventListener('click', function (event) {
      event.preventDefault();
      openModal();
    });
  }

  if (modalClose) {
    modalClose.addEventListener('click', closeModal);
  }

  if (modal) {
    modal.addEventListener('click', function (event) {
      if (event.target === modal) closeModal();
    });
  }

  if (modalForm) {
    modalForm.addEventListener('submit', function (event) {
      event.preventDefault();
      const btn = modalForm.querySelector('button[type=submit], .btn-primary');
      if (btn) btn.disabled = true;
      setTimeout(function () {
        if (btn) btn.disabled = false;
        closeModal();
        alert('Dank — uw verzoek is ontvangen. (Demo)');
      }, 900);
    });
  }

  const send = document.getElementById('chat-send');
  const input = document.getElementById('chat-input');
  const msgs = document.querySelector('.msgs');

  function addMsg(text, kind) {
    const item = document.createElement('div');
    item.className = 'msg';
    if (kind === 'me') {
      item.style.background = 'linear-gradient(90deg, rgba(26,45,60,0.42), rgba(255,255,255,0.03))';
      item.style.color = '#ecf2ff';
    }
    item.textContent = text;
    msgs.appendChild(item);
    msgs.scrollTop = msgs.scrollHeight;
  }

  if (send && input && msgs) {
    send.addEventListener('click', function () {
      const value = input.value.trim();
      if (!value) return;
      addMsg('U: ' + value, 'me');
      input.value = '';
      setTimeout(function () {
        addMsg('Adviseur: Dank voor uw bericht — wij nemen contact op voor een VIP-offerte. (Demo)');
      }, 900);
    });

    input.addEventListener('keypress', function (event) {
      if (event.key === 'Enter') send.click();
    });
  }

  const floatingChat = document.getElementById('floating-chat');
  const floatingChatInput = document.getElementById('floating-chat-input');
  const floatingChatSend = document.getElementById('floating-chat-send');
  const floatingChatClose = document.querySelector('.floating-chat-close');
  const openChatBtn = document.querySelector('.open-chat');

  function toggleFloatingChat(forceOpen) {
    if (!floatingChat) return;
    const shouldOpen = typeof forceOpen === 'boolean' ? forceOpen : !floatingChat.classList.contains('open');
    floatingChat.classList.toggle('open', shouldOpen);
  }

  if (openChatBtn) {
    openChatBtn.addEventListener('click', function () {
      toggleFloatingChat(true);
      if (floatingChatInput) floatingChatInput.focus();
    });
  }

  if (floatingChatClose) {
    floatingChatClose.addEventListener('click', function () {
      toggleFloatingChat(false);
    });
  }

  function addFloatingMsg(text, kind) {
    if (!floatingChat) return;
    const body = floatingChat.querySelector('.floating-chat-body');
    if (!body) return;
    const item = document.createElement('div');
    item.className = 'msg';
    if (kind === 'me') {
      item.style.background = 'linear-gradient(90deg, rgba(26,45,60,0.42), rgba(255,255,255,0.03))';
      item.style.color = '#ecf2ff';
    }
    item.textContent = text;
    body.appendChild(item);
    body.scrollTop = body.scrollHeight;
  }

  if (floatingChatSend && floatingChatInput) {
    floatingChatSend.addEventListener('click', function () {
      const value = floatingChatInput.value.trim();
      if (!value) return;
      addFloatingMsg('U: ' + value, 'me');
      floatingChatInput.value = '';
      setTimeout(function () {
        addFloatingMsg('Concierge: Wij helpen u graag met een privé spa-oplossing.');
      }, 700);
    });

    floatingChatInput.addEventListener('keypress', function (event) {
      if (event.key === 'Enter') floatingChatSend.click();
    });
  }
})();
