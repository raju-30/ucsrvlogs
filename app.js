// Main Landing Page Controller

// Function to add a video to the Continue Watching list in localStorage
function addToContinueWatching(videoId) {
  let continueList = JSON.parse(localStorage.getItem('continueWatching')) || [];
  
  // Remove if already exists to move to the front of the list
  continueList = continueList.filter(id => id !== videoId);
  
  // Add to the beginning
  continueList.unshift(videoId);
  
  // Limit to 10 items
  if (continueList.length > 10) {
    continueList.pop();
  }
  
  localStorage.setItem('continueWatching', JSON.stringify(continueList));
}

document.addEventListener('DOMContentLoaded', () => {
  // Hide loader
  const loader = document.querySelector('.loader-wrapper');
  if (loader) {
    setTimeout(() => {
      loader.style.opacity = '0';
      setTimeout(() => loader.style.display = 'none', 400);
    }, 400);
  }

  // Header Scroll Effect
  const header = document.querySelector('header');
  window.addEventListener('scroll', () => {
    if (window.scrollY > 50) {
      header.classList.add('scrolled');
    } else {
      header.classList.remove('scrolled');
    }
  });

  // Mobile Navigation Toggle
  const menuToggle = document.querySelector('.menu-toggle');
  const navMenu = document.querySelector('.nav-menu');
  if (menuToggle && navMenu) {
    menuToggle.addEventListener('click', () => {
      menuToggle.classList.toggle('active');
      navMenu.classList.toggle('active');
    });

    // Close menu when clicking a link
    navMenu.querySelectorAll('a').forEach(link => {
      link.addEventListener('click', () => {
        menuToggle.classList.remove('active');
        navMenu.classList.remove('active');
      });
    });
  }

  // Ripple Effect on Buttons
  document.addEventListener('click', (e) => {
    if (e.target.classList.contains('btn') || e.target.closest('.btn')) {
      const button = e.target.classList.contains('btn') ? e.target : e.target.closest('.btn');
      
      const circle = document.createElement('span');
      const diameter = Math.max(button.clientWidth, button.clientHeight);
      const radius = diameter / 2;
      
      const rect = button.getBoundingClientRect();
      circle.style.width = circle.style.height = `${diameter}px`;
      circle.style.left = `${e.clientX - rect.left - radius}px`;
      circle.style.top = `${e.clientY - rect.top - radius}px`;
      circle.classList.add('ripple');
      
      const ripple = button.querySelector('.ripple');
      if (ripple) {
        ripple.remove();
      }
      
      button.appendChild(circle);
    }
  });

  // Helper: Extract YouTube video ID
  const getYoutubeId = (url) => {
    if (!url) return '';
    let id = '';
    if (url.includes('youtu.be/')) {
      id = url.split('youtu.be/')[1].split('?')[0];
    } else if (url.includes('shorts/')) {
      id = url.split('shorts/')[1].split('?')[0];
    } else if (url.includes('v=')) {
      id = url.split('v=')[1].split('&')[0];
    } else if (url.includes('embed/')) {
      id = url.split('embed/')[1].split('?')[0];
    }
    return id;
  };

  // Load Hero Banner (Channel Intro Video)
  const heroSection = document.getElementById('hero-section');
  if (heroSection) {
    const introUrl = 'https://youtube.com/shorts/0wgmLSh6KuM?feature=share';
    const introYtId = getYoutubeId(introUrl);

    heroSection.innerHTML = `
      <div class="hero-bg">
        <iframe
          id="hero-intro-iframe"
          src="https://www.youtube.com/embed/${introYtId}?autoplay=1&mute=1&loop=1&playlist=${introYtId}&playsinline=1&controls=0&showinfo=0&rel=0&modestbranding=1&enablejsapi=1"
          title="UCSR Vlogs Intro"
          frameborder="0"
          allow="autoplay; encrypted-media; picture-in-picture"
          allowfullscreen
          style="width: 100%; height: 100%; border: none; pointer-events: none;">
        </iframe>
      </div>
      <div class="hero-overlay"></div>
      <button class="hero-mute-btn" id="hero-sound-btn" type="button" aria-label="Unmute intro video" title="Unmute">
        <i class="fas fa-volume-mute"></i>
      </button>
    `;

    const soundBtn = document.getElementById('hero-sound-btn');
    const introIframe = document.getElementById('hero-intro-iframe');
    let isMuted = true;
    if (soundBtn && introIframe) {
      soundBtn.addEventListener('click', () => {
        isMuted = !isMuted;
        const command = isMuted ? 'mute' : 'unMute';
        introIframe.contentWindow?.postMessage(
          JSON.stringify({ event: 'command', func: command, args: [] }),
          '*'
        );
        soundBtn.innerHTML = isMuted
          ? '<i class="fas fa-volume-mute"></i>'
          : '<i class="fas fa-volume-up"></i>';
        soundBtn.setAttribute('aria-label', isMuted ? 'Unmute intro video' : 'Mute intro video');
        soundBtn.setAttribute('title', isMuted ? 'Unmute' : 'Mute');
      });
    }
  }

  // Helper: Card Generator
  const generateCardHTML = (video) => {
    const isUploadingSoon = video.views === 'Uploading Soon';
    const badgeText = isUploadingSoon 
      ? 'Soon' 
      : (video.season && video.season > 1 ? `S${video.season}` : (video.totalSeasons && video.totalSeasons > 1 ? `${video.totalSeasons} Seasons` : (video.episode ? `E${video.episode}` : '')));
    const badgeHTML = badgeText ? `<span class="card-badge" style="${isUploadingSoon ? 'background-color: #f39c12;' : ''}">${badgeText}</span>` : '';
    const playBtnHTML = isUploadingSoon ? '<i class="fas fa-clock"></i>' : '<i class="fas fa-play"></i>';
    const viewsHTML = isUploadingSoon 
      ? `<span><i class="fas fa-clock"></i> Uploading Soon</span>`
      : `<span class="card-meta-views"><i class="far fa-eye"></i> ${video.views}</span>`;
    const durationHTML = (isUploadingSoon || !video.duration)
      ? ''
      : `<span class="card-meta-duration"><i class="far fa-clock"></i> ${video.duration}</span>`;
    
    return `
      <div class="video-card ${isUploadingSoon ? 'soon-card' : ''}" onclick="location.href='watch.html?id=${video.id}'">
        <div class="video-card-inner">
          <div class="card-img-wrapper">
            <img src="${video.thumbnail}" alt="${video.title}" loading="lazy">
          </div>
          <div class="card-play-btn">
            ${playBtnHTML}
          </div>
          ${badgeHTML}
          <div class="card-info-overlay">
            <h3 class="card-title">${video.title}</h3>
            <div class="card-meta">
              <span class="card-meta-category">${video.category}</span>
              ${viewsHTML}
              ${durationHTML}
            </div>
          </div>
        </div>
      </div>
    `;
  };

  // Helper: Row Generator
  const renderRow = (sectionId, title, icon, videoList) => {
    const targetElement = document.getElementById(sectionId);
    if (!targetElement || videoList.length === 0) {
      if (targetElement) targetElement.style.display = 'none';
      return;
    }

    targetElement.style.display = 'block';
    targetElement.innerHTML = `
      <div class="category-header">
        <h2 class="category-title">${icon ? icon + ' ' : ''}${title}</h2>
      </div>
      <div class="slider-container-wrapper">
        <button class="slider-arrow slider-arrow-left"><i class="fas fa-chevron-left"></i></button>
        <div class="slider-container">
          ${videoList.map(v => generateCardHTML(v)).join('')}
        </div>
        <button class="slider-arrow slider-arrow-right"><i class="fas fa-chevron-right"></i></button>
      </div>
    `;
  };

  // Render Rows
  
  // Newly Uploaded (from newlyUploadedVideos array if defined)
  if (typeof newlyUploadedVideos !== 'undefined') {
    renderRow('newly-uploaded-section', 'Newly Uploaded', '', newlyUploadedVideos);
  }

  // Featured Vlog Compact Spotlight (after Newly Uploaded)
  const featuredSection = document.getElementById('featured-vlog-section');
  if (featuredSection) {
    const featuredVideo = videos.find(v => v.featured) || videos.find(v => v.id === 5);
    if (featuredVideo) {
      const ytId = getYoutubeId(featuredVideo.youtube);
      const playerHTML = ytId
        ? `<iframe
             src="https://www.youtube.com/embed/${ytId}?autoplay=1&mute=1&loop=1&playlist=${ytId}&playsinline=1&controls=1&rel=0&modestbranding=1"
             title="${featuredVideo.title}"
             frameborder="0"
             allow="autoplay; encrypted-media; picture-in-picture"
             allowfullscreen>
           </iframe>`
        : `<img src="${featuredVideo.thumbnail}" alt="${featuredVideo.title}" loading="lazy">`;

      featuredSection.innerHTML = `
        <div class="category-header">
          <h2 class="category-title">Featured Vlog</h2>
        </div>
        <div class="featured-spotlight-card">
          <div class="featured-spotlight-player">
            ${playerHTML}
          </div>
          <div class="featured-spotlight-info">
            <span class="featured-spotlight-badge"><i class="fas fa-crown"></i> Featured Vlog</span>
            <h3 class="featured-spotlight-title">${featuredVideo.title}</h3>
            <div class="featured-spotlight-meta">
              <span><i class="fas fa-folder"></i> ${featuredVideo.category}</span>
              <span><i class="far fa-eye"></i> ${featuredVideo.views} views</span>
              ${featuredVideo.duration ? `<span><i class="far fa-clock"></i> ${featuredVideo.duration}</span>` : ''}
            </div>
            <p class="featured-spotlight-desc">${featuredVideo.description || ''}</p>
            <div class="featured-spotlight-actions">
              <button class="btn btn-primary" id="featured-watch-btn" type="button">
                <i class="fas fa-play"></i> Watch Now
              </button>
              <a class="btn btn-secondary" href="watch.html?id=${encodeURIComponent(featuredVideo.id)}">
                <i class="fas fa-info-circle"></i> More Info
              </a>
            </div>
          </div>
        </div>
      `;

      const featuredWatchBtn = document.getElementById('featured-watch-btn');
      if (featuredWatchBtn) {
        featuredWatchBtn.addEventListener('click', () => {
          addToContinueWatching(featuredVideo.id);
          window.open(featuredVideo.youtube, '_blank');
        });
      }
    } else {
      featuredSection.style.display = 'none';
    }
  }

  // Upcoming (views: "Uploading Soon") — placed right after Featured Vlog
  const getUpcomingTimestamp = (v) => {
    if (v.expectedDate) {
      if (/third\s+week\s+of\s+december\s+2026/i.test(v.expectedDate)) return Date.parse('2026-12-18');
      if (/(?:last|fourth)\s+week\s+of\s+december\s+2026/i.test(v.expectedDate)) return Date.parse('2026-12-28');
      if (/december\s+2026/i.test(v.expectedDate)) return Date.parse('2026-12-28');
      if (/january\s+2027/i.test(v.expectedDate)) return Date.parse('2027-01-14');
      const parsed = Date.parse(v.expectedDate);
      if (!Number.isNaN(parsed)) return parsed;
    }
    return Number.MAX_SAFE_INTEGER;
  };
  const upcomingVideos = videos
    .filter(v => v.views === 'Uploading Soon' && !v.hideFromUpcoming)
    .sort((a, b) => getUpcomingTimestamp(a) - getUpcomingTimestamp(b));
  renderRow('upcoming-section', 'Upcoming', '', upcomingVideos);

  // 1. Most Watched (mostViewed: true)
  const mostWatched = videos.filter(v => v.mostViewed);
  renderRow('most-watched-section', 'Most Watched', '', mostWatched);

  // 2. Devotional
  const devotional = videos.filter(v => {
    if (v.category !== 'Devotional' && v.section !== 'Devotional') return false;
    // Keep other season entries grouped while showing explicitly featured devotional continuations.
    if (v.season && v.season > 1 && v.section !== 'Devotional') return false;
    return true;
  });
  renderRow('devotional-section', 'Devotional', '', devotional);

  // 3. Adventure
  const adventure = videos.filter(v => v.category === 'Adventure');
  renderRow('adventure-section', 'Adventure', '', adventure);

  // 4. Food
  const food = videos.filter(v => v.category === 'Food');
  renderRow('food-section', 'Food', '', food);

  // 5. Short Films
  const shortFilms = videos.filter(v => v.category === 'Short Films');
  renderRow('short-films-section', 'Short Films', '', shortFilms);

  // 6. Timepass
  const timepass = videos.filter(v => v.category === 'Timepass');
  renderRow('timepass-section', 'Timepass', '', timepass);

  // 7. Reviews
  const reviews = videos.filter(v => v.category === 'Reviews');
  renderRow('reviews-section', 'Reviews', '', reviews);

  // 8. All Thumbnails Auto-Sliding Carousel (after Reviews, sorted by date)
  const thumbnailCarouselSection = document.getElementById('thumbnail-carousel-section');
  if (thumbnailCarouselSection && videos.length > 0) {
    const getSortTimestamp = (v) => {
      if (v.id === 10) return -1; // Karthika Deepostavam-1 2024 always first
      if (v.dateAdded) {
        const ts = Date.parse(v.dateAdded);
        if (!Number.isNaN(ts)) return ts;
      }
      if (v.expectedDate) return getUpcomingTimestamp(v);
      return Number.MAX_SAFE_INTEGER;
    };

    const sortedThumbVideos = [...videos]
      .filter(v => v.thumbnail)
      .sort((a, b) => getSortTimestamp(a) - getSortTimestamp(b));

    const thumbItemsHTML = sortedThumbVideos
      .map(v => `
        <a class="thumb-carousel-item" href="watch.html?id=${encodeURIComponent(v.id)}" aria-label="${v.title}">
          <img src="${v.thumbnail}" alt="${v.title}" loading="lazy">
        </a>
      `)
      .join('');

    thumbnailCarouselSection.innerHTML = `
      <div class="thumb-carousel-viewport">
        <div class="thumb-carousel-track">
          ${thumbItemsHTML}
          ${thumbItemsHTML}
        </div>
      </div>
    `;
  }

  // Dropdown toggle for mobile/click interaction
  const dropdownToggles = document.querySelectorAll('.dropdown-toggle');
  dropdownToggles.forEach(toggle => {
    toggle.addEventListener('click', (e) => {
      e.preventDefault();
      const parent = toggle.closest('.nav-dropdown');
      if (parent) parent.classList.toggle('active');
    });
  });

  // Initialize Sliders Scroll controls
  if (typeof window.initSliders === 'function') {
    window.initSliders();
  }

  // Scroll Fade-in Intersection Observer
  const fadeSections = document.querySelectorAll('.fade-in-section');
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver((entries, observer) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    }, {
      threshold: 0.1,
      rootMargin: '0px 0px -50px 0px'
    });

    fadeSections.forEach(section => {
      observer.observe(section);
    });
  } else {
    // Fallback for older browsers
    fadeSections.forEach(section => section.classList.add('is-visible'));
  }
});
