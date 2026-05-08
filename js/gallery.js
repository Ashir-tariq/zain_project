/* ── gallery.js — Task 4: JSON-driven 3x3 image grid with lightbox ── */

let galleryData = [];

async function loadGallery() {
  const grid = document.getElementById('galleryGrid');
  if (!grid) return;

  try {
    const res  = await fetch('data/images.json');
    const data = await res.json();
    galleryData = data.images;

    grid.innerHTML = '';

    data.images.forEach((item, index) => {
      const div = document.createElement('div');
      div.className = 'gallery-item fade-up';
      div.style.transitionDelay = `${index * 0.06}s`;

      // Start with emoji placeholder — swapped out once real image loads
      div.innerHTML = `
        <div class="placeholder" style="background:${item.bg}; font-size: 3.5rem;">
          ${item.emoji}
        </div>
        <div class="overlay">
          <p>${item.caption}</p>
        </div>
      `;

      // Try loading the real image in the background
      const img = new Image();
      img.alt = item.title;

      img.onload = () => {
        // Replace placeholder with the real image, keep overlay
        const placeholder = div.querySelector('.placeholder');
        if (placeholder) {
          img.style.cssText = 'width:100%;height:100%;object-fit:cover;display:block;';
          placeholder.replaceWith(img);
        }
      };

      // If image fails to load, the emoji placeholder stays — no crash
      img.onerror = () => {};

      // Set src AFTER handlers are attached
      img.src = item.url || item.thumb || item.src || '';

      div.setAttribute('role', 'button');
      div.setAttribute('tabindex', '0');
      div.setAttribute('aria-label', `View: ${item.title}`);

      div.addEventListener('click', () => openLightbox(index));
      div.addEventListener('keydown', e => {
        if (e.key === 'Enter' || e.key === ' ') openLightbox(index);
      });

      grid.appendChild(div);
    });

    // Trigger fade-up after mount
    requestAnimationFrame(() => {
      document.querySelectorAll('#galleryGrid .fade-up').forEach(el =>
        el.classList.add('visible')
      );
    });

  } catch (err) {
    console.error('Gallery load error:', err);
    if (grid) grid.innerHTML = '<p style="padding:24px;color:#6B7483;">Could not load gallery data.</p>';
  }
}

// ── Lightbox ──
let lightboxIndex = 0;

function openLightbox(index) {
  lightboxIndex = index;
  renderLightbox();
  document.getElementById('lightbox').classList.add('open');
  document.body.style.overflow = 'hidden';
}

function closeLightbox() {
  document.getElementById('lightbox').classList.remove('open');
  document.body.style.overflow = '';
}

function renderLightbox() {
  const item    = galleryData[lightboxIndex];
  const content = document.getElementById('lightboxContent');
  const caption = document.getElementById('lightboxCaption');
  const counter = document.getElementById('lightboxCounter');

  // Try real image first; fall back to emoji placeholder
  const imgSrc = item.url || item.thumb || item.src || '';

  content.innerHTML = `
    <div style="width:480px;max-width:90vw;aspect-ratio:1;display:flex;align-items:center;
                justify-content:center;background:${item.bg};border-radius:16px;overflow:hidden;
                font-size:8rem;" id="lb-media">
      ${item.emoji}
    </div>`;

  if (imgSrc) {
    const img = new Image();
    img.alt = item.title;
    img.style.cssText = 'width:100%;height:100%;object-fit:contain;display:block;border-radius:16px;';
    img.onload = () => {
      const box = document.getElementById('lb-media');
      if (box) box.replaceWith(img);
    };
    img.src = imgSrc;
  }

  caption.innerHTML = `<strong>${item.title}</strong> — ${item.caption}`;
  counter.textContent = `${lightboxIndex + 1} / ${galleryData.length}`;
}

function lightboxNext() {
  lightboxIndex = (lightboxIndex + 1) % galleryData.length;
  renderLightbox();
}
function lightboxPrev() {
  lightboxIndex = (lightboxIndex - 1 + galleryData.length) % galleryData.length;
  renderLightbox();
}

// Close on backdrop click + keyboard navigation
document.addEventListener('DOMContentLoaded', () => {
  const lb = document.getElementById('lightbox');
  if (lb) {
    lb.addEventListener('click', e => { if (e.target === lb) closeLightbox(); });
  }
  document.addEventListener('keydown', e => {
    if (!lb || !lb.classList.contains('open')) return;
    if (e.key === 'ArrowRight') lightboxNext();
    if (e.key === 'ArrowLeft')  lightboxPrev();
    if (e.key === 'Escape')     closeLightbox();
  });

  loadGallery();
});