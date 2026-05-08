/* ── carousel.js — Task 5: Hand-built carousel with autoplay ── */

let carouselData = [];
let currentSlide = 0;
let autoplayTimer = null;
let isAutoplay   = false;

async function loadCarousel() {
  const wrap = document.getElementById('carouselWrap');
  if (!wrap) return;

  try {
    const res  = await fetch('data/images.json');
    const data = await res.json();
    carouselData = data.images;

    renderSlides();
    renderDots();
    updateCarousel();

  } catch (err) {
    console.error('Carousel load error:', err);
  }
}

function renderSlides() {
  const slidesEl = document.getElementById('carouselSlides');
  if (!slidesEl) return;
  slidesEl.innerHTML = '';

  carouselData.forEach((item, i) => {
    const slide = document.createElement('div');
    slide.className = 'carousel-slide' + (i === 0 ? ' active' : '');

    // Emoji placeholder shown immediately
    slide.innerHTML = `
      <div class="carousel-slide-img" style="background:${item.bg};" data-slide-img>
        <span style="font-size:5rem;">${item.emoji}</span>
      </div>
      <div class="carousel-info">
        <h3>${item.title}</h3>
        <p>${item.caption}</p>
      </div>
    `;

    // Try loading the real image — swap it in on success
    const imgSrc = item.url || item.thumb || item.src || '';
    if (imgSrc) {
      const img = new Image();
      img.alt = item.title;
      img.style.cssText = 'width:100%;height:100%;object-fit:cover;display:block;';

      img.onload = () => {
        const box = slide.querySelector('[data-slide-img]');
        if (box) {
          box.innerHTML = '';        // clear emoji
          box.style.padding = '0';  // remove any centering padding
          box.appendChild(img);
        }
      };

      img.onerror = () => {}; // keep emoji on failure — no crash

      img.src = imgSrc; // set AFTER handlers
    }

    slidesEl.appendChild(slide);
  });
}

function renderDots() {
  const dotsEl = document.getElementById('carouselDots');
  if (!dotsEl) return;
  dotsEl.innerHTML = '';

  carouselData.forEach((_, i) => {
    const dot = document.createElement('div');
    dot.className = 'dot' + (i === 0 ? ' active' : '');
    dot.setAttribute('aria-label', `Go to slide ${i + 1}`);
    dot.addEventListener('click', () => goToSlide(i));
    dotsEl.appendChild(dot);
  });
}

function updateCarousel() {
  // Update slides
  const slides = document.querySelectorAll('.carousel-slide');
  slides.forEach((s, i) => {
    s.classList.toggle('active', i === currentSlide);
  });

  // Update dots
  const dots = document.querySelectorAll('#carouselDots .dot');
  dots.forEach((d, i) => {
    d.classList.toggle('active', i === currentSlide);
  });

  // Update counter
  const counter = document.getElementById('slideCounter');
  if (counter) {
    counter.textContent = `${currentSlide + 1} / ${carouselData.length}`;
  }
}

function nextSlide() {
  currentSlide = (currentSlide + 1) % carouselData.length;
  updateCarousel();
}

function prevSlide() {
  currentSlide = (currentSlide - 1 + carouselData.length) % carouselData.length;
  updateCarousel();
}

function goToSlide(index) {
  currentSlide = index;
  updateCarousel();
}

// ── Autoplay ──
function toggleAutoplay() {
  isAutoplay = !isAutoplay;
  const btn  = document.getElementById('autoplayBtn');

  if (isAutoplay) {
    autoplayTimer = setInterval(nextSlide, 3000);
    if (btn) btn.innerHTML = '⏸ Pause';
  } else {
    clearInterval(autoplayTimer);
    if (btn) btn.innerHTML = '▶ Auto-play';
  }
}

// Wire up buttons
document.addEventListener('DOMContentLoaded', () => {
  const nextBtn = document.getElementById('nextBtn');
  const prevBtn = document.getElementById('prevBtn');
  const apBtn   = document.getElementById('autoplayBtn');

  if (nextBtn) nextBtn.addEventListener('click', nextSlide);
  if (prevBtn) prevBtn.addEventListener('click', prevSlide);
  if (apBtn)   apBtn.addEventListener('click', toggleAutoplay);

  // Keyboard: arrow keys when carousel is focused
  document.addEventListener('keydown', e => {
    const wrap = document.getElementById('carouselWrap');
    if (!wrap) return;
    if (e.key === 'ArrowRight') nextSlide();
    if (e.key === 'ArrowLeft')  prevSlide();
  });

  loadCarousel();
});