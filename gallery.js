// Gallery Page Controller

const gallerySections = [
  {
    place: 'Ponnur',
    images: [
      'https://apisgp1.pcloud.com/getpubthumb?code=XZsm0sJZvojtW5NQ8JyeWuEpibOguVOE75dk&fileid=96994414482&size=1600x1200&crop=0&type=jpg',
      'https://apisgp1.pcloud.com/getpubthumb?code=XZQh0sJZcD2fjgubJoJs3FBoCG1lHu3t0IWk&fileid=96994975241&size=1600x1200&crop=0&type=jpg',
      'https://apisgp1.pcloud.com/getpubthumb?code=XZbh0sJZloY7BL43SeSRbv1wP8q59Fug0Uz7&fileid=96994974945&size=1600x1200&crop=0&type=jpg'
    ]
  },
  {
    place: 'Annavaram',
    images: [
      'https://apisgp1.pcloud.com/getpubthumb?code=XZfsKsJZNgdUTGGL5uSDtsF9zgGfVXm4fv5y&fileid=97083966472&size=1600x1200&crop=0&type=jpg'
    ]
  },
  {
    place: 'Amaravati',
    aspectRatio: '3280 / 1476',
    wide: true,
    images: [
      'https://apisgp1.pcloud.com/getpubthumb?code=XZdtfDJZ5MeQiTrtLoLPMcIvtY9fUubGFKsk&fileid=97314785064&size=3280x1476&crop=0&type=jpg'
    ]
  }
];

document.addEventListener('DOMContentLoaded', () => {
  // Hide loader
  const loader = document.querySelector('.loader-wrapper');
  if (loader) {
    setTimeout(() => {
      loader.style.opacity = '0';
      setTimeout(() => {
        loader.style.display = 'none';
      }, 400);
    }, 350);
  }

  // Header Scroll Effect
  const header = document.querySelector('header');
  if (header) {
    window.addEventListener('scroll', () => {
      if (window.scrollY > 50) {
        header.classList.add('scrolled');
      } else {
        header.classList.remove('scrolled');
      }
    });
  }

  // Mobile Navigation Toggle
  const menuToggle = document.querySelector('.menu-toggle');
  const navMenu = document.querySelector('.nav-menu');
  if (menuToggle && navMenu) {
    menuToggle.addEventListener('click', () => {
      menuToggle.classList.toggle('active');
      navMenu.classList.toggle('active');
    });

    navMenu.querySelectorAll('a:not(.dropdown-toggle)').forEach(link => {
      link.addEventListener('click', () => {
        menuToggle.classList.remove('active');
        navMenu.classList.remove('active');
      });
    });
  }

  // Dropdown toggle
  document.querySelectorAll('.dropdown-toggle').forEach(toggle => {
    toggle.addEventListener('click', (e) => {
      e.preventDefault();
      const parent = toggle.closest('.nav-dropdown');
      if (parent) parent.classList.toggle('active');
    });
  });

  const escapeHTML = (value) => String(value ?? '').replace(/[&<>"']/g, ch => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;'
  })[ch]);

  const container = document.getElementById('gallery-grid');
  const lightbox = document.getElementById('gallery-lightbox');
  const lightboxImg = document.getElementById('lightbox-img');
  const lightboxCaption = document.getElementById('lightbox-caption');
  const lightboxClose = document.getElementById('lightbox-close');

  const closeLightbox = () => {
    if (!lightbox) return;
    lightbox.classList.remove('open');
    lightbox.setAttribute('aria-hidden', 'true');
  };

  if (container) {
    // Flatten items for lightbox indexing while rendering grouped by place heading
    const flatItems = [];
    container.className = 'gallery-sections';

    container.innerHTML = gallerySections.map(section => {
      const slug = section.place.toLowerCase().replace(/[^a-z0-9]+/g, '-');
      const cardClass = section.wide ? 'gallery-card gallery-card-wide' : 'gallery-card';
      const cardStyle = section.aspectRatio ? ` style="aspect-ratio: ${escapeHTML(section.aspectRatio)};"` : '';
      const cardsHTML = section.images.map(imgUrl => {
        const idx = flatItems.length;
        flatItems.push({ place: section.place, image: imgUrl });
        return `
          <figure class="${cardClass}"${cardStyle} data-index="${idx}" tabindex="0" role="button" aria-label="${escapeHTML(section.place)}">
            <img src="${escapeHTML(imgUrl)}" alt="${escapeHTML(section.place)}" loading="lazy">
            <span class="gallery-expand-icon" aria-hidden="true"><i class="fas fa-expand"></i></span>
          </figure>
        `;
      }).join('');

      return `
        <section class="gallery-place-section" id="${escapeHTML(slug)}">
          <h2 class="gallery-place-heading">
            <i class="fas fa-map-marker-alt"></i> ${escapeHTML(section.place)}
          </h2>
          <div class="gallery-grid">
            ${cardsHTML}
          </div>
        </section>
      `;
    }).join('');

    const openItem = (idx) => {
      const item = flatItems[idx];
      if (!item || !lightbox || !lightboxImg || !lightboxCaption) return;
      lightboxImg.src = item.image;
      lightboxImg.alt = item.place;
      lightboxCaption.textContent = item.place;
      lightbox.classList.add('open');
      lightbox.setAttribute('aria-hidden', 'false');
    };

    container.querySelectorAll('.gallery-card').forEach(card => {
      const idx = Number(card.getAttribute('data-index'));
      card.addEventListener('click', () => openItem(idx));
      card.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          openItem(idx);
        }
      });
    });
  }

  if (lightboxClose) {
    lightboxClose.addEventListener('click', closeLightbox);
  }
  if (lightbox) {
    lightbox.addEventListener('click', (e) => {
      if (e.target === lightbox) closeLightbox();
    });
  }
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeLightbox();
  });
});
