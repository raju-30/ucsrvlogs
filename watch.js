// Watch Page Controller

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
  }

  // Helper: Extract YouTube video ID
  const getYoutubeId = (url) => {
    if (!url) return '';
    let id = '';
    if (url.includes('youtu.be/')) {
      id = url.split('youtu.be/')[1].split('?')[0];
    } else if (url.includes('v=')) {
      id = url.split('v=')[1].split('&')[0];
    } else if (url.includes('embed/')) {
      id = url.split('embed/')[1].split('?')[0];
    }
    return id;
  };

  // Generate Card HTML helper for recommendations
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

  // Main Render Watch Page Controller
  function renderWatchPage(currentVideo, updateHistory = true) {
    if (!currentVideo) return;

    if (updateHistory) {
      history.pushState({ id: currentVideo.id }, '', `watch.html?id=${currentVideo.id}`);
    }

    // Add immediately to Continue Watching
    addToContinueWatching(currentVideo.id);

    // Update Page Title
    document.title = `${currentVideo.title} - Watch Vlog | UCSR Vlogs`;

    // Hydrate Player Simulator
    const playerContainer = document.getElementById('player-container');
    const isUploadingSoon = currentVideo.views === 'Uploading Soon';

    if (playerContainer) {
      if (isUploadingSoon) {
        playerContainer.innerHTML = `
          <div class="player-simulator soon-player" id="play-trigger" style="cursor: default;">
            <img src="${currentVideo.thumbnail}" alt="${currentVideo.title}" class="player-poster">
            <div class="player-overlay">
              <div class="player-status-badge">
                <i class="fas fa-clock"></i> Uploading Soon
              </div>
            </div>
          </div>
        `;
      } else {
        const isYoutube = currentVideo.youtube && (currentVideo.youtube.includes('youtube.com') || currentVideo.youtube.includes('youtu.be'));
        
        if (isYoutube) {
          const ytId = getYoutubeId(currentVideo.youtube);
          playerContainer.innerHTML = `
            <iframe 
              src="https://www.youtube.com/embed/${ytId}?autoplay=1&mute=1" 
              title="${currentVideo.title}" 
              frameborder="0" 
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" 
              allowfullscreen
              style="width: 100%; height: 100%; aspect-ratio: 16/9; border-radius: 12px; border: none; box-shadow: 0 10px 30px rgba(0,0,0,0.5);">
            </iframe>
          `;
        } else {
          // Playbook links: display simulator and do not autoplay
          playerContainer.innerHTML = `
            <div class="player-simulator" id="play-trigger">
              <img src="${currentVideo.thumbnail}" alt="${currentVideo.title}" class="player-poster">
              <div class="player-overlay">
                <div class="player-play-btn">
                  <i class="fas fa-play"></i>
                </div>
              </div>
            </div>
          `;

          const playTrigger = document.getElementById('play-trigger');
          if (playTrigger) {
            playTrigger.addEventListener('click', () => {
              window.open(currentVideo.youtube, '_blank');
            });
          }
        }
      }
    }

    // Hydrate Details Information
    const detailsContainer = document.getElementById('details-container');
    if (detailsContainer) {
      const seriesLabel = currentVideo.series 
        ? `<div class="video-series-title">${currentVideo.series}</div>`
        : `<div class="video-series-title">${currentVideo.category} Vlog</div>`;
      
      const seasonBadge = currentVideo.season
        ? `<span class="meta-badge"><i class="fas fa-layer-group"></i> Season ${currentVideo.season}</span>`
        : '';

      const episodeBadge = currentVideo.episode 
        ? `<span class="meta-badge">Episode ${currentVideo.episode} of ${currentVideo.totalEpisodes || 1}</span>`
        : '';

      const viewsHTML = isUploadingSoon
        ? `<span><i class="fas fa-clock"></i> Uploading Soon</span>`
        : `<span><i class="far fa-eye"></i> ${currentVideo.views} views</span>`;

      const durationHTML = (isUploadingSoon || !currentVideo.duration)
        ? ''
        : `<span><i class="far fa-clock"></i> ${currentVideo.duration}</span>`;

      const isYoutube = currentVideo.youtube && (currentVideo.youtube.includes('youtube.com') || currentVideo.youtube.includes('youtu.be'));

      const watchButtonHTML = isUploadingSoon
        ? `<button class="btn btn-secondary" id="watch-now-btn" style="padding: 14px 35px; font-size: 16px; opacity: 0.6; cursor: not-allowed;" disabled>
             <i class="fas fa-clock"></i> Uploading Soon
           </button>`
        : `<button class="btn btn-primary" id="watch-now-btn" style="padding: 14px 35px; font-size: 16px;">
             <i class="fas ${isYoutube ? 'fa-external-link-alt' : 'fa-play'}"></i> Watch on ${isYoutube ? 'YouTube' : 'Playbook'}
           </button>`;

      detailsContainer.innerHTML = `
        <div class="watch-info">
          ${seriesLabel}
          <h1 class="video-detail-title">${currentVideo.title}</h1>
          <div class="video-detail-meta">
            <span class="meta-badge">${currentVideo.category}</span>
            ${seasonBadge}
            ${episodeBadge}
            ${viewsHTML}
            ${durationHTML}
            <span><i class="far fa-calendar-alt"></i> ${currentVideo.expectedDate ? `Expected release: ${currentVideo.expectedDate}` : (currentVideo.dateAdded || 'Recently Added')}</span>
          </div>
          <p class="video-detail-desc">${currentVideo.description}</p>
          <div class="watch-actions">
            ${watchButtonHTML}
          </div>
        </div>
      `;

      if (!isUploadingSoon) {
        const watchNowBtn = document.getElementById('watch-now-btn');
        if (watchNowBtn) {
          watchNowBtn.addEventListener('click', () => {
            window.open(currentVideo.youtube, '_blank');
          });
        }
      }
    }

    // Hydrate Episodes and Seasons List if series is present
    const episodesSection = document.getElementById('episodes-section');

    if (currentVideo.series && episodesSection) {
      // Find all episodes/seasons in this series
      const seriesVideos = videos.filter(v => v.series === currentVideo.series);
      const hasSeasons = seriesVideos.some(v => v.season !== undefined);

      if (hasSeasons) {
        episodesSection.style.display = 'block';

        // Extract available seasons
        const seasons = [...new Set(seriesVideos.map(v => v.season || 1))].sort((a, b) => a - b);
        const activeSeason = currentVideo.season || 1;
        const currentSeasonEpisodes = seriesVideos
          .filter(v => (v.season || 1) === activeSeason)
          .sort((a, b) => a.episode - b.episode);

        episodesSection.innerHTML = `
          <div class="episodes-header-row">
            <h3 class="episodes-title"><i class="fas fa-layer-group"></i> Available Seasons</h3>
            <div class="season-tabs" id="season-tabs">
              ${seasons.map(s => `
                <button class="season-tab ${s === activeSeason ? 'active' : ''}" data-season="${s}">
                  <i class="fas fa-tv"></i> Season ${s}
                </button>
              `).join('')}
            </div>
          </div>
          <div class="episodes-list" id="episodes-list">
            ${currentSeasonEpisodes.map(ep => {
              const isActive = ep.id === currentVideo.id ? 'active' : '';
              const playBtnHTML = ep.id === currentVideo.id 
                ? `<i class="fas fa-volume-up" style="color: var(--accent-color);"></i>`
                : `<i class="fas fa-play"></i>`;

              return `
                <div class="episode-item ${isActive}" data-id="${ep.id}">
                  <div class="episode-num">
                    ${ep.id === currentVideo.id ? 'NOW PLAYING' : 'EPISODE ' + ep.episode}
                  </div>
                  <div class="episode-thumbnail">
                    <img src="${ep.thumbnail}" alt="${ep.title}">
                    <div class="episode-play-icon">${playBtnHTML}</div>
                  </div>
                  <div class="episode-title">${ep.title}</div>
                  <div class="episode-duration">
                    <i class="far fa-clock"></i> ${ep.expectedDate ? `Expected ${ep.expectedDate}` : (ep.duration || 'Uploading Soon')}
                  </div>
                </div>
              `;
            }).join('')}
          </div>
        `;

        // Event listener for season tabs switching
        episodesSection.querySelectorAll('.season-tab').forEach(btn => {
          btn.addEventListener('click', () => {
            const selectedSeason = parseInt(btn.getAttribute('data-season'));
            if (selectedSeason !== activeSeason) {
              const targetVideo = seriesVideos.find(v => (v.season || 1) === selectedSeason);
              if (targetVideo) {
                renderWatchPage(targetVideo, true);
              }
            }
          });
        });

        // Event listener for episode item clicks
        episodesSection.querySelectorAll('.episode-item').forEach(item => {
          item.addEventListener('click', () => {
            const epId = parseInt(item.getAttribute('data-id'));
            if (epId && epId !== currentVideo.id) {
              const targetVideo = seriesVideos.find(v => v.id === epId);
              if (targetVideo) {
                renderWatchPage(targetVideo, true);
              }
            }
          });
        });

      } else if (seriesVideos.length > 1) {
        episodesSection.style.display = 'block';
        const sortedEpisodes = seriesVideos.sort((a, b) => a.episode - b.episode);

        episodesSection.innerHTML = `
          <h3 class="episodes-title"><i class="fas fa-list-ol"></i> Episodes in this Series</h3>
          <div class="episodes-list" id="episodes-list">
            ${sortedEpisodes.map(ep => {
              const isActive = ep.id === currentVideo.id ? 'active' : '';
              const playBtnHTML = ep.id === currentVideo.id 
                ? `<i class="fas fa-volume-up" style="color: var(--accent-color);"></i>`
                : `<i class="fas fa-play"></i>`;

              return `
                <div class="episode-item ${isActive}" data-id="${ep.id}">
                  <div class="episode-num">
                    ${ep.id === currentVideo.id ? 'NOW PLAYING' : 'EPISODE ' + ep.episode}
                  </div>
                  <div class="episode-thumbnail">
                    <img src="${ep.thumbnail}" alt="${ep.title}">
                    <div class="episode-play-icon">${playBtnHTML}</div>
                  </div>
                  <div class="episode-title">${ep.title}</div>
                  <div class="episode-duration">
                    <i class="far fa-clock"></i> ${ep.expectedDate ? `Expected ${ep.expectedDate}` : (ep.duration || 'Uploading Soon')}
                  </div>
                </div>
              `;
            }).join('')}
          </div>
        `;

        // Event listener for episode clicks
        episodesSection.querySelectorAll('.episode-item').forEach(item => {
          item.addEventListener('click', () => {
            const epId = parseInt(item.getAttribute('data-id'));
            if (epId && epId !== currentVideo.id) {
              const targetVideo = seriesVideos.find(v => v.id === epId);
              if (targetVideo) {
                renderWatchPage(targetVideo, true);
              }
            }
          });
        });
      } else {
        episodesSection.style.display = 'none';
      }
    }

    // Hydrate "More Like This" Recommendations (same category, excluding this entire series)
    const moreLikeThisGrid = document.getElementById('more-like-this-grid');
    if (moreLikeThisGrid) {
      const matchingVideos = videos.filter(v => 
        v.category === currentVideo.category && 
        v.id !== currentVideo.id &&
        (!currentVideo.series || v.series !== currentVideo.series)
      );

      if (matchingVideos.length > 0) {
        document.getElementById('more-like-this-section').style.display = 'block';
        moreLikeThisGrid.innerHTML = matchingVideos
          .slice(0, 4) // Show maximum of 4
          .map(v => generateCardHTML(v))
          .join('');
      } else {
        document.getElementById('more-like-this-section').style.display = 'none';
      }
    }

    // Hydrate "Watch More" Recommendations (randomised from other categories)
    const watchMoreGrid = document.getElementById('watch-more-grid');
    if (watchMoreGrid) {
      const otherVideos = videos.filter(v => v.category !== currentVideo.category && v.id !== currentVideo.id);

      if (otherVideos.length > 0) {
        // Shuffle otherVideos using Fisher-Yates algorithm
        const shuffled = [...otherVideos];
        for (let i = shuffled.length - 1; i > 0; i--) {
          const j = Math.floor(Math.random() * (i + 1));
          [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
        }

        document.getElementById('watch-more-section').style.display = 'block';
        watchMoreGrid.innerHTML = shuffled
          .slice(0, 4) // Show 4 random ones
          .map(v => generateCardHTML(v))
          .join('');
      } else {
        document.getElementById('watch-more-section').style.display = 'none';
      }
    }
  }

  // Parse URL ID
  const urlParams = new URLSearchParams(window.location.search);
  const videoId = parseInt(urlParams.get('id'));

  if (isNaN(videoId)) {
    // If invalid ID, redirect to home
    window.location.href = 'index.html';
    return;
  }

  // Find video in videos data
  const initialVideo = videos.find(v => v.id === videoId);

  if (!initialVideo) {
    // If video not found, redirect to home
    window.location.href = 'index.html';
    return;
  }

  // Render Initial Watch Page
  renderWatchPage(initialVideo, false);

  // Handle browser back and forward navigation
  window.addEventListener('popstate', () => {
    const params = new URLSearchParams(window.location.search);
    const popId = parseInt(params.get('id'));
    const targetVideo = videos.find(v => v.id === popId);
    if (targetVideo) {
      renderWatchPage(targetVideo, false);
    }
  });

  // Hide loader spinner
  const loader = document.querySelector('.loader-wrapper');
  if (loader) {
    setTimeout(() => {
      loader.style.opacity = '0';
      setTimeout(() => loader.style.display = 'none', 400);
    }, 400);
  }
});
