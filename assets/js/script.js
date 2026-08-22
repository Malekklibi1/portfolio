'use strict';

// ============================================================
// BOOT SEQUENCE
// ============================================================
const bootScreen = document.getElementById('boot-screen');
const bootLines = document.querySelectorAll('.boot-line');
const bootBar = document.querySelector('.boot-progress-bar');

function runBoot() {
  setTimeout(() => bootBar.classList.add('active'), 100);
  bootLines.forEach(line => {
    const delay = parseInt(line.dataset.delay);
    setTimeout(() => line.classList.add('visible'), delay);
  });
  setTimeout(() => {
    bootScreen.classList.add('done');
    document.body.classList.add('loaded');
    initParticles();
    triggerAchievement('system-online', 'SYSTEM ONLINE', 'trophy-outline');
  }, 2400);
}
runBoot();

// ============================================================
// CUSTOM CURSOR (desktop only)
// ============================================================
const cursor = document.getElementById('cursor');
const cursorDot = document.getElementById('cursor-dot');
let cursorX = 0, cursorY = 0, dotX = 0, dotY = 0;

if (!matchMedia('(pointer: coarse)').matches) {
  document.addEventListener('mousemove', (e) => {
    cursorX = e.clientX;
    cursorY = e.clientY;
    cursorDot.style.left = e.clientX + 'px';
    cursorDot.style.top = e.clientY + 'px';
    if (!cursor.classList.contains('visible')) {
      cursor.classList.add('visible');
      cursorDot.classList.add('visible');
    }
  });

  function animateCursor() {
    dotX += (cursorX - dotX) * 0.15;
    dotY += (cursorY - dotY) * 0.15;
    cursor.style.left = dotX + 'px';
    cursor.style.top = dotY + 'px';
    requestAnimationFrame(animateCursor);
  }
  animateCursor();

  document.querySelectorAll('a, button, .project-item > a, .tag, .social-link').forEach(el => {
    el.addEventListener('mouseenter', () => cursor.classList.add('hover'));
    el.addEventListener('mouseleave', () => cursor.classList.remove('hover'));
  });

  document.body.style.cursor = 'none';
  document.querySelectorAll('a, button').forEach(el => el.style.cursor = 'none');
}

// ============================================================
// ACHIEVEMENT SYSTEM
// ============================================================
const achievements = new Set();
const achievementContainer = document.getElementById('achievement-container');

function triggerAchievement(id, title, icon) {
  if (achievements.has(id)) return;
  achievements.add(id);

  const el = document.createElement('div');
  el.className = 'achievement';
  el.innerHTML = `
    <ion-icon name="${icon}" class="achievement-icon"></ion-icon>
    <div class="achievement-info">
      <span class="achievement-label">Achievement Unlocked</span>
      <span class="achievement-title">${title}</span>
    </div>
  `;
  achievementContainer.appendChild(el);
  setTimeout(() => el.classList.add('show'), 50);
  playSound('achievement');
  setTimeout(() => {
    el.classList.remove('show');
    setTimeout(() => el.remove(), 400);
  }, 3500);
}

// ============================================================
// PAGE TRANSITIONS + NAVIGATION
// ============================================================
const navLinks = document.querySelectorAll('[data-nav-link]');
const pages = document.querySelectorAll('[data-page]');
const pageTransition = document.getElementById('page-transition');
let visitedPages = new Set(['about']);

function navigateTo(pageName) {
  pageTransition.classList.add('active');
  playSound('transition');

  setTimeout(() => {
    pages.forEach(page => page.classList.toggle('active', page.dataset.page === pageName));
    navLinks.forEach(link => link.classList.toggle('active', link.textContent.toLowerCase() === pageName));
    window.scrollTo({ top: 0, behavior: 'smooth' });
    pageTransition.classList.remove('active');

    if (!visitedPages.has(pageName)) {
      visitedPages.add(pageName);
      if (pageName === 'projects') triggerAchievement('explorer', 'Explorer', 'compass-outline');
      if (pageName === 'resume') triggerAchievement('reader', 'Background Check', 'document-text-outline');
      if (pageName === 'contact') triggerAchievement('connector', 'Making Contact', 'chatbubble-outline');
      if (visitedPages.size === 4) triggerAchievement('completionist', 'Completionist', 'ribbon-outline');
    }
  }, 300);
}

navLinks.forEach(link => {
  link.addEventListener('click', () => navigateTo(link.textContent.toLowerCase()));
});

document.querySelectorAll('[data-nav-link-to]').forEach(btn => {
  btn.addEventListener('click', (e) => {
    e.preventDefault();
    navigateTo(btn.dataset.navLinkTo);
  });
});

// ============================================================
// SIDEBAR
// ============================================================
const sidebar = document.querySelector('[data-sidebar]');
const sidebarBtn = document.querySelector('[data-sidebar-btn]');
sidebarBtn.addEventListener('click', () => sidebar.classList.toggle('active'));

// ============================================================
// PROJECT FILTER
// ============================================================
const filterSelect = document.querySelector('[data-select]');
const selectValue = document.querySelector('[data-select-value]');
const selectItems = document.querySelectorAll('[data-select-item]');
const projectItems = document.querySelectorAll('[data-filter-item]');

if (filterSelect) {
  filterSelect.addEventListener('click', () => filterSelect.classList.toggle('active'));
  selectItems.forEach(item => {
    item.addEventListener('click', () => {
      const value = item.textContent.toLowerCase();
      selectValue.textContent = item.textContent;
      filterSelect.classList.remove('active');
      filterProjects(value);
    });
  });
}

function filterProjects(category) {
  projectItems.forEach(item => {
    if (category === 'all' || item.dataset.category === category) {
      item.classList.add('active');
    } else {
      item.classList.remove('active');
    }
  });
}

// ============================================================
// 3D TILT on PROJECT CARDS (desktop)
// ============================================================
if (!matchMedia('(pointer: coarse)').matches) {
  document.querySelectorAll('.project-item > a').forEach(card => {
    card.addEventListener('mousemove', (e) => {
      const rect = card.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width - 0.5;
      const y = (e.clientY - rect.top) / rect.height - 0.5;
      card.style.transform = `perspective(600px) rotateY(${x * 8}deg) rotateX(${-y * 6}deg) translateY(-4px)`;
    });
    card.addEventListener('mouseleave', () => { card.style.transform = ''; });
  });
}

// ============================================================
// PROJECT MODAL
// ============================================================
const modalContainer = document.querySelector('[data-modal-container]');
const modalCloseBtn = document.querySelector('[data-modal-close-btn]');
const modalImg = document.querySelector('[data-modal-img]');
const modalTitle = document.querySelector('[data-modal-title]');
const modalCategory = document.querySelector('[data-modal-category]');
const modalText = document.querySelector('[data-modal-text]');
const modalTech = document.querySelector('[data-modal-tech]');
const modalButtons = document.querySelector('[data-modal-buttons]');
const modalVideoContainer = document.querySelector('[data-modal-video-container]');
const modalVideoThumb = document.querySelector('[data-modal-video-thumb]');
const modalVideoLink = document.querySelector('[data-modal-video-link]');
const modalDemoContainer = document.querySelector('[data-modal-demo-container]');
const modalDemoIframe = document.querySelector('[data-modal-demo-iframe]');
let projectsViewed = new Set();

document.querySelectorAll('[data-project-item]').forEach(item => {
  item.addEventListener('click', (e) => {
    e.preventDefault();
    openModal(item);
  });
});

function openModal(item) {
  const { title, category, description, tech, image, video, demo } = item.dataset;

  modalTitle.textContent = title;
  modalCategory.textContent = category;
  modalText.textContent = description;
  modalTech.textContent = tech ? `Tech: ${tech}` : '';

  if (video && video.trim() !== '') {
    const videoId = video.match(/embed\/([a-zA-Z0-9_-]+)/)?.[1];
    if (videoId) {
      modalVideoThumb.src = `https://img.youtube.com/vi/${videoId}/hqdefault.jpg`;
      modalVideoLink.href = `https://www.youtube.com/watch?v=${videoId}`;
      modalVideoContainer.style.display = 'block';
      modalImg.parentElement.style.display = 'none';
    } else {
      modalVideoContainer.style.display = 'none';
      modalImg.src = image; modalImg.alt = title;
      modalImg.parentElement.style.display = 'block';
    }
  } else {
    modalVideoContainer.style.display = 'none';
    modalImg.src = image; modalImg.alt = title;
    modalImg.parentElement.style.display = 'block';
  }

  if (demo && demo.trim() !== '') {
    modalDemoContainer.style.display = 'block';
    modalDemoIframe.src = demo;
  } else {
    modalDemoContainer.style.display = 'none';
    modalDemoIframe.src = '';
  }

  const itch = item.dataset.itch;
  let buttonsHTML = '';
  if (video && video.trim() !== '') {
    const videoId = video.match(/embed\/([a-zA-Z0-9_-]+)/)?.[1];
    if (videoId) {
      buttonsHTML += `<a href="https://www.youtube.com/watch?v=${videoId}" class="modal-btn" target="_blank" rel="noopener"><ion-icon name="logo-youtube"></ion-icon> Watch Video</a>`;
    }
  }
  if (demo && demo.trim() !== '') {
    buttonsHTML += `<button class="modal-btn" onclick="document.querySelector('[data-modal-demo-iframe]').requestFullscreen()"><ion-icon name="expand-outline"></ion-icon> Fullscreen</button>`;
  }
  if (itch && itch.trim() !== '') {
    buttonsHTML += `<a href="${itch}" class="modal-btn" target="_blank" rel="noopener"><ion-icon name="game-controller-outline"></ion-icon> itch.io</a>`;
  }
  modalButtons.innerHTML = buttonsHTML;

  modalContainer.classList.add('active');
  document.body.style.overflow = 'hidden';
  playSound('click');

  projectsViewed.add(title);
  if (projectsViewed.size === 1) triggerAchievement('first-look', 'First Look', 'eye-outline');
  if (projectsViewed.size === 6) triggerAchievement('all-projects', 'Seen It All', 'star-outline');
}

function closeModal() {
  modalContainer.classList.remove('active');
  document.body.style.overflow = '';
  modalDemoIframe.src = '';
}

modalCloseBtn.addEventListener('click', closeModal);
modalContainer.addEventListener('click', (e) => { if (e.target === modalContainer) closeModal(); });
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && modalContainer.classList.contains('active')) closeModal();
});

// ============================================================
// CONTACT FORM
// ============================================================
const form = document.querySelector('[data-form]');
const formInputs = document.querySelectorAll('[data-form-input]');
const formBtn = document.querySelector('[data-form-btn]');

if (form && formBtn) {
  formInputs.forEach(input => {
    input.addEventListener('input', () => { formBtn.disabled = !form.checkValidity(); });
  });
}

// ============================================================
// SCROLL REVEAL
// ============================================================
const revealElements = document.querySelectorAll('.service-item, .timeline-item, .skills-item, .project-item');
const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach((entry, i) => {
    if (entry.isIntersecting) {
      setTimeout(() => {
        entry.target.style.opacity = '1';
        entry.target.style.transform = 'translateY(0)';
      }, i * 60);
      revealObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.1 });

revealElements.forEach(el => {
  el.style.opacity = '0';
  el.style.transform = 'translateY(20px)';
  el.style.transition = 'opacity 0.6s ease, transform 0.6s cubic-bezier(0.4, 0, 0.2, 1)';
  revealObserver.observe(el);
});

// ============================================================
// KONAMI CODE EASTER EGG
// ============================================================
const konamiSequence = ['ArrowUp','ArrowUp','ArrowDown','ArrowDown','ArrowLeft','ArrowRight','ArrowLeft','ArrowRight','b','a'];
let konamiIndex = 0;

document.addEventListener('keydown', (e) => {
  if (e.key === konamiSequence[konamiIndex]) {
    konamiIndex++;
    if (konamiIndex === konamiSequence.length) {
      konamiIndex = 0;
      activateEasterEgg();
    }
  } else {
    konamiIndex = 0;
  }
});

function activateEasterEgg() {
  document.body.classList.add('shake');
  setTimeout(() => document.body.classList.remove('shake'), 400);
  triggerAchievement('konami', 'Cheat Code Activated!', 'game-controller-outline');
  burstParticles(window.innerWidth / 2, window.innerHeight / 2, 40);
  playSound('achievement');
}

// ============================================================
// SOUND SYSTEM
// ============================================================
const soundToggle = document.getElementById('sound-toggle');
const soundIcon = document.getElementById('sound-icon');
let soundEnabled = false;

const audioCtx = new (window.AudioContext || window.webkitAudioContext)();

function playSound(type) {
  if (!soundEnabled) return;
  const osc = audioCtx.createOscillator();
  const gain = audioCtx.createGain();
  osc.connect(gain);
  gain.connect(audioCtx.destination);

  switch (type) {
    case 'click':
      osc.frequency.value = 800;
      gain.gain.value = 0.05;
      osc.type = 'sine';
      osc.start(); osc.stop(audioCtx.currentTime + 0.05);
      break;
    case 'transition':
      osc.frequency.value = 200;
      osc.frequency.linearRampToValueAtTime(600, audioCtx.currentTime + 0.15);
      gain.gain.value = 0.04;
      osc.type = 'sawtooth';
      osc.start(); osc.stop(audioCtx.currentTime + 0.15);
      break;
    case 'achievement':
      osc.frequency.value = 523;
      gain.gain.value = 0.06;
      osc.type = 'sine';
      osc.start();
      setTimeout(() => osc.frequency.value = 659, 100);
      setTimeout(() => osc.frequency.value = 784, 200);
      osc.stop(audioCtx.currentTime + 0.35);
      break;
    case 'hover':
      osc.frequency.value = 1200;
      gain.gain.value = 0.02;
      osc.type = 'sine';
      osc.start(); osc.stop(audioCtx.currentTime + 0.02);
      break;
  }
}

soundToggle.addEventListener('click', () => {
  soundEnabled = !soundEnabled;
  soundToggle.classList.toggle('active', soundEnabled);
  soundIcon.name = soundEnabled ? 'volume-high-outline' : 'volume-mute-outline';
  if (soundEnabled) {
    audioCtx.resume();
    playSound('achievement');
  }
});

// Hover sounds on interactive elements
document.querySelectorAll('.navbar-link, .btn, .social-link, .project-item > a').forEach(el => {
  el.addEventListener('mouseenter', () => playSound('hover'));
});

// ============================================================
// FLOATING PARTICLES
// ============================================================
const canvas = document.getElementById('particle-canvas');
const ctx = canvas.getContext('2d');
let particles = [];
let animFrame;

function resizeCanvas() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
}

function initParticles() {
  resizeCanvas();
  particles = [];
  const count = Math.min(50, Math.floor(window.innerWidth / 30));
  for (let i = 0; i < count; i++) {
    particles.push({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      size: Math.random() * 1.5 + 0.5,
      speedX: (Math.random() - 0.5) * 0.3,
      speedY: (Math.random() - 0.5) * 0.3,
      opacity: Math.random() * 0.4 + 0.1,
      life: 1
    });
  }
  animateParticles();
}

function animateParticles() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  particles.forEach((p, i) => {
    p.x += p.speedX;
    p.y += p.speedY;
    if (p.x < 0) p.x = canvas.width;
    if (p.x > canvas.width) p.x = 0;
    if (p.y < 0) p.y = canvas.height;
    if (p.y > canvas.height) p.y = 0;

    if (p.life < 1) {
      p.life -= 0.02;
      if (p.life <= 0) { particles.splice(i, 1); return; }
    }

    ctx.beginPath();
    ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(255, 69, 0, ${p.opacity * (p.life < 1 ? p.life : 1)})`;
    ctx.fill();
  });
  animFrame = requestAnimationFrame(animateParticles);
}

function burstParticles(x, y, count) {
  for (let i = 0; i < count; i++) {
    const angle = (Math.PI * 2 / count) * i;
    const speed = Math.random() * 3 + 1;
    particles.push({
      x, y,
      size: Math.random() * 3 + 1,
      speedX: Math.cos(angle) * speed,
      speedY: Math.sin(angle) * speed,
      opacity: 1,
      life: 0.99
    });
  }
}

// Click burst particles
document.addEventListener('click', (e) => {
  burstParticles(e.clientX, e.clientY, 8);
});

window.addEventListener('resize', resizeCanvas);
