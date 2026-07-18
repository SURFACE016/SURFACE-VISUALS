/* ================================================================
   SURFACE VISUALS — SCRIPT
   Modular, no dependencies. Each feature has its own init function,
   all called once from init() at the bottom.
   ================================================================ */

'use strict';

/* ----------------------------------------------------------------
   PORTFOLIO DATA
   Add/remove projects here — cards are generated automatically.
   ratio: the video's natural aspect ratio, used by the lightbox
   so portrait clips stay portrait and landscape clips stay landscape.
---------------------------------------------------------------- */
const PORTFOLIO_ITEMS = [
  {
    title: 'GRAIN',
    subtitle: 'Brand Content',
    category: 'Content',
    video: 'LASTAKEONGRAIN.mp4',
    ratio: '9/16'
  },
  {
    title: 'FARHATUL EID ',
    subtitle: 'EVENT EDIT',
    category: 'Edit',
    video: 'ENTFINAL.mp4',
    ratio: '9/16'
  },
  {
    title: 'GRAIN',
    subtitle: 'Brand content',
    category: 'Content',
    video: 'GRAIN 4.mp4',
    ratio: '9/16'
  },
  {
    title: 'Talking Head Sample',
    subtitle: 'Podcast / interview edit',
    category: 'Talking Head',
    video: 'videos/sample-4.mp4',
    ratio: '9/16'
  },
  {
    title: 'MCA',
    subtitle: 'APPLICATION VIDEO',
    category: 'Edit',
    video: 'MCA.mp4',
    ratio: '9/16'
  },
  {
    title: 'BTS',
    subtitle: 'BEHIND THE SCENES',
    category: 'Edit',
    video: 'bts.mp4',
    ratio: '9/16'
  }
];

/* ----------------------------------------------------------------
   MOBILE NAVIGATION
---------------------------------------------------------------- */
function initMobileNav() {
  const toggle = document.getElementById('navToggle');
  const links = document.getElementById('navLinks');
  if (!toggle || !links) return;

  toggle.addEventListener('click', () => {
    const isOpen = links.classList.toggle('open');
    toggle.setAttribute('aria-expanded', String(isOpen));
  });

  // Close menu after tapping a link (mobile UX)
  links.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => {
      links.classList.remove('open');
      toggle.setAttribute('aria-expanded', 'false');
    });
  });
}

/* ----------------------------------------------------------------
   SCROLL REVEAL ANIMATIONS
---------------------------------------------------------------- */
function initScrollReveal() {
  const targets = document.querySelectorAll('.reveal');
  if (!('IntersectionObserver' in window) || targets.length === 0) {
    targets.forEach(el => el.classList.add('is-visible'));
    return;
  }
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.15 });

  targets.forEach(el => observer.observe(el));
}

/* ----------------------------------------------------------------
   HERO LIVE TIMECODE (cosmetic)
---------------------------------------------------------------- */
function initHeroTimecode() {
  const el = document.getElementById('heroTimecode');
  if (!el) return;
  let frame = 0;
  const pad = n => String(n).padStart(2, '0');

  setInterval(() => {
    frame++;
    const f = frame % 24;
    const totalSeconds = Math.floor(frame / 24);
    const s = totalSeconds % 60;
    const m = Math.floor(totalSeconds / 60) % 60;
    const h = Math.floor(totalSeconds / 3600);
    el.textContent = `${pad(h)}:${pad(m)}:${pad(s)}:${pad(f)}`;
  }, 1000 / 24);
}

/* ----------------------------------------------------------------
   VIDEO LIGHTBOX (shared by all portfolio cards)
---------------------------------------------------------------- */
function initVideoLightbox() {
  const lightbox = document.getElementById('videoLightbox');
  const frame = document.getElementById('videoLightboxFrame');
  const closeBtn = document.getElementById('videoLightboxClose');
  if (!lightbox || !frame || !closeBtn) return null;

  function ratioToDecimal(ratioStr) {
    const [w, h] = ratioStr.split('/').map(Number);
    return w / h;
  }

  function open(src, ratio) {
    frame.style.setProperty('--vlb-ratio', ratioToDecimal(ratio || '16/9'));
    frame.innerHTML = '';
    const video = document.createElement('video');
    video.src = src;
    video.controls = true;
    video.autoplay = true;
    video.playsInline = true;
    frame.appendChild(video);
    lightbox.classList.add('open');
    lightbox.setAttribute('aria-hidden', 'false');
    closeBtn.focus();
  }

  function close() {
    const video = frame.querySelector('video');
    if (video) { video.pause(); video.currentTime = 0; }
    lightbox.classList.remove('open');
    frame.innerHTML = '';
  }

  closeBtn.addEventListener('click', close);
  lightbox.addEventListener('click', e => { if (e.target === lightbox) close(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') close(); });

  return { open, close };
}

/* ----------------------------------------------------------------
   PORTFOLIO GRID (Reels-style cards, hover preview, click to open)
---------------------------------------------------------------- */


function initPortfolio(videoLightbox) {
  const grid = document.getElementById('portfolioGrid');
  if (!grid) return;

  PORTFOLIO_ITEMS.forEach(item => {
    const card = document.createElement('article');
    card.className = 'portfolio-card';
    card.setAttribute('role', 'listitem');
    card.setAttribute('tabindex', '0');
    card.setAttribute('aria-label', `${item.title} — ${item.subtitle}. Press Enter to play.`);

    card.innerHTML = `
      <div class="portfolio-card-media">
        <video src="${item.video}" muted loop playsinline preload="none"></video>
      </div>
      <div class="portfolio-card-overlay">
        <span class="portfolio-badge">${item.category}</span>
        <div class="portfolio-text">
          <h3>${item.title}</h3>
          <p>${item.subtitle}</p>
        </div>
      </div>
      <div class="portfolio-play" aria-hidden="true">
        <svg viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z"/></svg>
      </div>
    `;

    const previewVideo = card.querySelector('video');

    // Hover preview: play silently, reset on leave
    card.addEventListener('mouseenter', () => {
      previewVideo.currentTime = 0;
      previewVideo.play().catch(() => {});
    });
    card.addEventListener('mouseleave', () => {
      previewVideo.pause();
      previewVideo.currentTime = 0;
    });

    // Click or keyboard activation opens the full lightbox
    function activate() {
      if (videoLightbox) videoLightbox.open(item.video, item.ratio);
    }
    card.addEventListener('click', activate);
    card.addEventListener('keydown', e => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        activate();
      }
    });

    grid.appendChild(card);
  });
}

/* ----------------------------------------------------------------
   AKYS PHOTO SLIDESHOW
---------------------------------------------------------------- */
function initSlideshow() {
  const slideshow = document.getElementById('akysSlideshow');
  if (!slideshow) return;

  const slides = Array.from(slideshow.querySelectorAll('.slide'));
  const thumbs = Array.from(slideshow.querySelectorAll('.slide-thumb'));
  const prevBtn = slideshow.querySelector('.slide-prev');
  const nextBtn = slideshow.querySelector('.slide-next');
  const counterCurrent = document.getElementById('slideCounterCurrent');
  const total = slides.length;
  const AUTOPLAY_MS = 5000;
  let current = 0;
  let timer = null;

  function goTo(index) {
    current = (index + total) % total;
    slides.forEach((s, i) => s.classList.toggle('active', i === current));
    thumbs.forEach((t, i) => t.classList.toggle('active', i === current));

    // Restart the Ken Burns animation on the newly active slide
    const activeImg = slides[current].querySelector('img');
    activeImg.style.animation = 'none';
    void activeImg.offsetWidth; // force reflow
    activeImg.style.animation = '';

    if (counterCurrent) counterCurrent.textContent = String(current + 1).padStart(2, '0');
    const thumbsContainer = slideshow.querySelector('.slide-thumbs');
const activeThumb = thumbs[current];
if (thumbsContainer && activeThumb) {
  const targetLeft =
    activeThumb.offsetLeft - (thumbsContainer.clientWidth / 2) + (activeThumb.clientWidth / 2);
  thumbsContainer.scrollTo({ left: targetLeft, behavior: 'smooth' });
}
  }

  function start() { stop(); timer = setInterval(() => goTo(current + 1), AUTOPLAY_MS); }
  function stop() { if (timer) clearInterval(timer); }

  nextBtn.addEventListener('click', () => { goTo(current + 1); start(); });
  prevBtn.addEventListener('click', () => { goTo(current - 1); start(); });
  thumbs.forEach((thumb, i) => thumb.addEventListener('click', () => { goTo(i); start(); }));

  slideshow.addEventListener('mouseenter', stop);
  slideshow.addEventListener('mouseleave', start);

  goTo(0);
  start();
}

/* ----------------------------------------------------------------
   FOOTAGE UPLOAD BOX (client-side UI only)
---------------------------------------------------------------- */
function initUploadBox() {
  const uploadBox = document.getElementById('uploadBox');
  const fileInput = document.getElementById('fileInput');
  const browseBtn = document.getElementById('browseBtn');
  const fileList = document.getElementById('fileList');
  if (!uploadBox || !fileInput || !browseBtn || !fileList) return;

  function handleFiles(files) {
    fileList.innerHTML = '';
    Array.from(files).forEach(file => {
      const li = document.createElement('li');
      const sizeMB = (file.size / (1024 * 1024)).toFixed(1);
      li.innerHTML = `<span>${file.name}</span><span>${sizeMB} MB</span>`;
      fileList.appendChild(li);
    });
    // NOTE: files are only listed here for now. To actually receive them,
    // connect this function to a storage service (Cloudinary, Firebase,
    // Google Drive API, etc.) and upload the FileList there.
  }

  browseBtn.addEventListener('click', () => fileInput.click());
  fileInput.addEventListener('change', e => handleFiles(e.target.files));

  ['dragover', 'dragenter'].forEach(evt =>
    uploadBox.addEventListener(evt, e => { e.preventDefault(); uploadBox.classList.add('dragover'); })
  );
  ['dragleave', 'drop'].forEach(evt =>
    uploadBox.addEventListener(evt, e => { e.preventDefault(); uploadBox.classList.remove('dragover'); })
  );
  uploadBox.addEventListener('drop', e => { e.preventDefault(); handleFiles(e.dataTransfer.files); });
}

/* ----------------------------------------------------------------
   CONTACT FORM (client-side only — wire to EmailJS/Formspree)
---------------------------------------------------------------- */
function initContactForm() {
  const form = document.getElementById('contactForm');
  const note = document.getElementById('formNote');
  if (!form || !note) return;

  form.addEventListener('submit', async e => {
    e.preventDefault();
    note.textContent = 'Sending...';

    try {
      const formData = new FormData(form);
      await fetch('/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: new URLSearchParams(formData).toString()
      });
      note.textContent = "Message sent — I'll get back to you soon. You can also reach me directly via WhatsApp or email below.";
      form.reset();
    } catch (err) {
      note.textContent = "Something went wrong sending that. Please reach out directly via WhatsApp or email below instead.";
    }
  });
}

/* ----------------------------------------------------------------
   FOOTER YEAR
---------------------------------------------------------------- */
function initFooterYear() {
  const el = document.getElementById('year');
  if (el) el.textContent = new Date().getFullYear();
}

/* ----------------------------------------------------------------
   INIT
---------------------------------------------------------------- */
function init() {
  initMobileNav();
  initScrollReveal();
  initHeroTimecode();
  const videoLightbox = initVideoLightbox();
  initPortfolio(videoLightbox);
  initSlideshow();
  initUploadBox();
  initContactForm();
  initFooterYear();
}

document.addEventListener('DOMContentLoaded', init);