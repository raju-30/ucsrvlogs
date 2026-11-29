// Live Search Feature Overlay
function initSearch() {
  const searchBtn = document.querySelector('.search-btn');
  const searchOverlay = document.getElementById('search-overlay');
  const searchCloseBtn = document.getElementById('search-close-btn');
  const searchInput = document.getElementById('search-input');
  const searchResultsGrid = document.getElementById('search-results-grid');
  const searchResultsCarousel = document.querySelector('.search-results-carousel');
  const searchResultsTitle = document.querySelector('.search-results-title');
  const previousButton = document.getElementById('search-scroll-left');
  const nextButton = document.getElementById('search-scroll-right');

  if (!searchBtn || !searchOverlay || !searchCloseBtn || !searchInput || !searchResultsGrid) return;

  let autoplayTimer;
  let resumeTimer;
  let pointerIsOver = false;
  let userPaused = false;
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const stopAutoplay = () => {
    window.clearInterval(autoplayTimer);
    autoplayTimer = undefined;
  };

  const startAutoplay = () => {
    stopAutoplay();
    if (reduceMotion || pointerIsOver || userPaused ||
        searchResultsGrid.scrollWidth <= searchResultsGrid.clientWidth) return;

    autoplayTimer = window.setInterval(() => {
      const atEnd = searchResultsGrid.scrollLeft + searchResultsGrid.clientWidth >=
        searchResultsGrid.scrollWidth - 4;
      if (atEnd) {
        searchResultsGrid.scrollTo({ left: 0, behavior: 'smooth' });
      } else {
        const card = searchResultsGrid.querySelector('.search-result-card');
        const gap = parseFloat(getComputedStyle(searchResultsGrid).columnGap) || 0;
        searchResultsGrid.scrollBy({
          left: (card ? card.getBoundingClientRect().width : searchResultsGrid.clientWidth * 0.8) + gap,
          behavior: 'smooth'
        });
      }
    }, 3000);
  };

  const pauseForInteraction = () => {
    userPaused = true;
    stopAutoplay();
    window.clearTimeout(resumeTimer);
    resumeTimer = window.setTimeout(() => {
      userPaused = false;
      startAutoplay();
    }, 3500);
  };

  const escapeHTML = value => String(value ?? '').replace(/[&<>"']/g, character => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;'
  })[character]);

  const createVideoCardHTML = video => {
    const isUploadingSoon = video.views === 'Uploading Soon';
    const seasonHTML = video.season ? `Season ${video.season}` : '';
    const viewsHTML = isUploadingSoon
      ? '<span><i class="fas fa-clock"></i> Uploading Soon</span>'
      : `<span><i class="far fa-eye"></i> ${escapeHTML(video.views)} views</span>`;
    const releaseHTML = video.expectedDate
      ? `<span><i class="far fa-calendar-alt"></i> Expected ${escapeHTML(video.expectedDate)}</span>`
      : (video.duration ? `<span><i class="far fa-clock"></i> ${escapeHTML(video.duration)}</span>` : '');
    const description = video.description || '';

    return `
      <a class="search-result-card" href="watch.html?id=${encodeURIComponent(video.id)}" role="listitem">
        <div class="search-result-thumbnail">
          <img src="${escapeHTML(video.thumbnail)}" alt="${escapeHTML(video.title)}" loading="lazy">
          <span class="search-result-play" aria-hidden="true">
            <i class="fas ${isUploadingSoon ? 'fa-clock' : 'fa-play'}"></i>
          </span>
          ${seasonHTML ? `<span class="card-badge">${escapeHTML(seasonHTML)}</span>` : ''}
        </div>
        <div class="search-result-info">
          <h3>${escapeHTML(video.title)}</h3>
          <div class="search-result-meta">
            <span class="card-meta-category">${escapeHTML(video.category)}</span>
            ${viewsHTML}
            ${releaseHTML}
          </div>
          ${description ? `<p>${escapeHTML(description)}</p>` : ''}
        </div>
      </a>
    `;
  };

  const renderResults = query => {
    const normalizedQuery = query.toLocaleLowerCase().trim();
    const matchedVideos = videos.filter(video => {
      const searchableText = [
        video.title,
        video.category,
        video.section,
        video.series,
        video.description,
        video.expectedDate,
        video.searchTerms
      ].filter(Boolean).join(' ').toLocaleLowerCase();
      return !normalizedQuery || searchableText.includes(normalizedQuery);
    });

    if (searchResultsTitle) {
      searchResultsTitle.textContent = normalizedQuery
        ? `${matchedVideos.length} ${matchedVideos.length === 1 ? 'result' : 'results'}`
        : 'Explore videos';
    }

    searchResultsGrid.innerHTML = matchedVideos.length
      ? matchedVideos.map(createVideoCardHTML).join('')
      : '<p class="search-empty-message">No videos found.</p>';
    searchResultsGrid.scrollTo({ left: 0, behavior: 'auto' });
    window.requestAnimationFrame(startAutoplay);
  };

  const closeSearch = () => {
    searchOverlay.classList.remove('active');
    document.body.style.overflow = 'auto';
    searchInput.value = '';
    searchResultsGrid.innerHTML = '';
    stopAutoplay();
    window.clearTimeout(resumeTimer);
    pointerIsOver = false;
    userPaused = false;
  };

  searchBtn.addEventListener('click', () => {
    searchOverlay.classList.add('active');
    document.body.style.overflow = 'hidden';
    renderResults(searchInput.value);
    window.setTimeout(() => searchInput.focus(), 100);
  });

  searchCloseBtn.addEventListener('click', closeSearch);
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && searchOverlay.classList.contains('active')) closeSearch();
  });
  searchInput.addEventListener('input', event => renderResults(event.target.value));

  const carouselInteractionTarget = searchResultsCarousel || searchResultsGrid;
  carouselInteractionTarget.addEventListener('pointerenter', () => {
    pointerIsOver = true;
    stopAutoplay();
  });
  carouselInteractionTarget.addEventListener('pointerleave', () => {
    pointerIsOver = false;
    startAutoplay();
  });
  searchResultsGrid.addEventListener('focusin', stopAutoplay);
  searchResultsGrid.addEventListener('focusout', event => {
    if (!searchResultsGrid.contains(event.relatedTarget)) startAutoplay();
  });
  ['wheel', 'touchstart', 'pointerdown'].forEach(eventName => {
    searchResultsGrid.addEventListener(eventName, pauseForInteraction, { passive: true });
  });

  if (previousButton) {
    previousButton.addEventListener('click', () => {
      pauseForInteraction();
      searchResultsGrid.scrollBy({ left: -searchResultsGrid.clientWidth * 0.75, behavior: 'smooth' });
    });
  }
  if (nextButton) {
    nextButton.addEventListener('click', () => {
      pauseForInteraction();
      searchResultsGrid.scrollBy({ left: searchResultsGrid.clientWidth * 0.75, behavior: 'smooth' });
    });
  }

  window.addEventListener('resize', startAutoplay);
}

document.addEventListener('DOMContentLoaded', initSearch);
