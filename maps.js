// Interactive Vlog Maps Controller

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

  // Dropdown toggle for mobile/click interaction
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

  const allVideos = typeof videos !== 'undefined' && Array.isArray(videos) ? videos : [];
  const rawDestinations = typeof vlogDestinations !== 'undefined' && Array.isArray(vlogDestinations) ? vlogDestinations : [];

  // Enrich destinations dynamically from `videos`
  const enrichedDestinations = rawDestinations
    .map(dest => {
      const matchedVideos = getVideosForDestination(dest, allVideos);
      const totalViews = matchedVideos.reduce((sum, v) => sum + parseViewCount(v.views), 0);
      const seasonsSet = new Set(
        matchedVideos
          .map(v => v.season)
          .filter(s => s !== undefined && s !== null)
      );
      const seasonList = seasonsSet.size > 0
        ? Array.from(seasonsSet).sort((a, b) => a - b).map(s => `Season ${s}`)
        : (matchedVideos.length > 0 ? ['Season 1'] : []);

      const photos = Array.isArray(dest.photos) ? dest.photos : [];

      return {
        ...dest,
        videos: matchedVideos,
        photos,
        totalViews,
        seasons: seasonList,
        coverImage: dest.image || (matchedVideos[0] ? matchedVideos[0].thumbnail : (photos[0] || ''))
      };
    })
    .filter(dest => dest.videos.length > 0 || dest.photos.length > 0);

  // Summary Pills
  const summaryPillsEl = document.getElementById('maps-summary-pills');
  if (summaryPillsEl) {
    const uniqueVideoIds = new Set();
    enrichedDestinations.forEach(d => d.videos.forEach(v => uniqueVideoIds.add(v.id)));
    summaryPillsEl.innerHTML = `
      <span class="summary-pill"><i class="fas fa-map-marker-alt"></i> ${enrichedDestinations.length} Destinations</span>
      <span class="summary-pill"><i class="fas fa-film"></i> ${uniqueVideoIds.size} Vlogs Mapped</span>
    `;
  }

  let activeFilter = 'all';
  let selectedDestinationId = enrichedDestinations[0] ? enrichedDestinations[0].id : null;
  let map = null;
  const markersById = new Map();

  const panelEl = document.getElementById('destination-panel');
  const gridEl = document.getElementById('destinations-grid');
  const exploreCountEl = document.getElementById('explore-count');
  const mapStatusOverlay = document.getElementById('map-status-overlay');
  const mapStatusMessage = document.getElementById('map-status-message');

  const formatSeasonEpisode = (video) => {
    const parts = [];
    if (video.season) parts.push(`S${video.season}`);
    if (video.episode) parts.push(`E${video.episode}${video.totalEpisodes ? `/${video.totalEpisodes}` : ''}`);
    return parts.join(' • ') || 'Vlog';
  };

  const formatViewsText = (video) => {
    if (video.views === 'Uploading Soon') return 'Uploading Soon';
    return `${video.views || 0} views`;
  };

  const getFilteredDestinations = () => {
    if (activeFilter === 'all') return enrichedDestinations;
    if (activeFilter === 'Andhra Pradesh') {
      return enrichedDestinations.filter(d => d.state === 'Andhra Pradesh');
    }
    if (activeFilter === 'Other States') {
      return enrichedDestinations.filter(d => d.state !== 'Andhra Pradesh');
    }
    return enrichedDestinations.filter(d => Array.isArray(d.types) && d.types.includes(activeFilter));
  };

  const buildPopupHTML = (dest) => {
    const videosHTML = dest.videos.map(v => `
      <div class="map-popup-video">
        <img class="map-popup-thumb" src="${escapeHTML(v.thumbnail)}" alt="${escapeHTML(v.title)}" loading="lazy">
        <div class="map-popup-video-info">
          <div class="map-popup-video-title" title="${escapeHTML(v.title)}">${escapeHTML(v.title)}</div>
          <div class="map-popup-video-meta">
            <span><i class="fas fa-layer-group"></i> ${escapeHTML(formatSeasonEpisode(v))}</span>
            <span><i class="far fa-eye"></i> ${escapeHTML(formatViewsText(v))}</span>
          </div>
          <a class="map-popup-watch-btn" href="watch.html?id=${encodeURIComponent(v.id)}">
            <i class="fas fa-play"></i> Watch Vlog
          </a>
        </div>
      </div>
    `).join('');

    const photosHTML = dest.videos.length === 0 && dest.photos.length > 0
      ? `
        <div class="map-popup-video">
          <img class="map-popup-thumb" src="${escapeHTML(dest.photos[0])}" alt="${escapeHTML(dest.name)}" loading="lazy">
          <div class="map-popup-video-info">
            <div class="map-popup-video-title">${escapeHTML(dest.name)} Gallery</div>
            <div class="map-popup-video-meta">
              <span><i class="fas fa-images"></i> ${dest.photos.length} ${dest.photos.length === 1 ? 'Photo' : 'Photos'}</span>
            </div>
            <a class="map-popup-watch-btn" href="gallery.html#${encodeURIComponent(dest.id)}">
              <i class="fas fa-images"></i> View Gallery
            </a>
          </div>
        </div>
      `
      : '';

    return `
      <div class="map-popup">
        <div class="map-popup-header">
          <div class="map-popup-state">${escapeHTML(dest.state)}</div>
          <div class="map-popup-title">${escapeHTML(dest.name)}</div>
        </div>
        <div class="map-popup-list">
          ${videosHTML || photosHTML}
        </div>
      </div>
    `;
  };

  const renderDestinationPanel = (dest) => {
    if (!panelEl) return;

    if (!dest) {
      panelEl.innerHTML = `
        <div class="panel-header">
          <div>
            <span class="panel-location-tag"><i class="fas fa-map-marker-alt"></i> Select a Destination</span>
            <h2 class="panel-title">No Locations Match</h2>
          </div>
        </div>
        <p class="panel-desc">Try selecting a different filter to explore vlog destinations.</p>
      `;
      return;
    }

    const isPhotoOnly = dest.videos.length === 0 && dest.photos.length > 0;

    const videosHTML = dest.videos.map(v => `
      <div class="panel-video-card">
        <img class="panel-video-thumb" src="${escapeHTML(v.thumbnail)}" alt="${escapeHTML(v.title)}" loading="lazy">
        <div class="panel-video-body">
          <div>
            <div class="panel-video-title">${escapeHTML(v.title)}</div>
            <div class="panel-video-meta">
              <span><i class="fas fa-layer-group"></i> ${escapeHTML(formatSeasonEpisode(v))}</span>
              <span><i class="far fa-eye"></i> ${escapeHTML(formatViewsText(v))}</span>
              ${v.duration ? `<span><i class="far fa-clock"></i> ${escapeHTML(v.duration)}</span>` : ''}
            </div>
          </div>
          <a class="panel-watch-link" href="watch.html?id=${encodeURIComponent(v.id)}">
            <i class="fas fa-play"></i> Watch Vlog
          </a>
        </div>
      </div>
    `).join('');

    const photosHTML = isPhotoOnly
      ? dest.photos.map((photoUrl, idx) => `
          <div class="panel-video-card">
            <img class="panel-video-thumb" src="${escapeHTML(photoUrl)}" alt="${escapeHTML(dest.name)} ${idx + 1}" loading="lazy">
            <div class="panel-video-body">
              <div class="panel-video-title">${escapeHTML(dest.name)} — Photo ${idx + 1}</div>
              <a class="panel-watch-link" href="gallery.html#${encodeURIComponent(dest.id)}">
                <i class="fas fa-images"></i> Open Gallery
              </a>
            </div>
          </div>
        `).join('')
      : '';

    const statsHTML = isPhotoOnly
      ? `
        <div class="panel-stats">
          <div class="panel-stat-box">
            <div class="panel-stat-value">${dest.photos.length}</div>
            <div class="panel-stat-label">${dest.photos.length === 1 ? 'Photo' : 'Photos'}</div>
          </div>
          <div class="panel-stat-box">
            <div class="panel-stat-value">Gallery</div>
            <div class="panel-stat-label">Collection</div>
          </div>
          <div class="panel-stat-box">
            <div class="panel-stat-value">AP</div>
            <div class="panel-stat-label">${escapeHTML(dest.state)}</div>
          </div>
        </div>
      `
      : `
        <div class="panel-stats">
          <div class="panel-stat-box">
            <div class="panel-stat-value">${dest.videos.length}</div>
            <div class="panel-stat-label">${dest.videos.length === 1 ? 'Video' : 'Videos'}</div>
          </div>
          <div class="panel-stat-box">
            <div class="panel-stat-value">${dest.seasons.length}</div>
            <div class="panel-stat-label">${dest.seasons.join(', ') || '1 Season'}</div>
          </div>
          <div class="panel-stat-box">
            <div class="panel-stat-value">${dest.totalViews.toLocaleString()}</div>
            <div class="panel-stat-label">Total Views</div>
          </div>
        </div>
      `;

    panelEl.innerHTML = `
      <div class="panel-header">
        <div>
          <span class="panel-location-tag"><i class="fas fa-map-pin"></i> ${escapeHTML(dest.state)}</span>
          <h2 class="panel-title">${escapeHTML(dest.name)}</h2>
          <div class="panel-type-badges">
            ${(dest.types || []).map(t => `<span class="panel-type-badge">${escapeHTML(t)}</span>`).join('')}
          </div>
        </div>
      </div>
      <p class="panel-desc">${escapeHTML(dest.description)}</p>
      ${statsHTML}
      <div class="panel-videos-heading">${isPhotoOnly ? 'Gallery Photos' : 'Associated Vlogs'}</div>
      <div class="panel-videos-list">
        ${videosHTML || photosHTML}
      </div>
    `;
  };

  const renderExplorerGrid = (filtered) => {
    if (!gridEl) return;

    if (exploreCountEl) {
      exploreCountEl.textContent = `${filtered.length} ${filtered.length === 1 ? 'destination' : 'destinations'}`;
    }

    if (filtered.length === 0) {
      gridEl.innerHTML = `<p style="color: var(--text-muted);">No destinations found for this filter.</p>`;
      return;
    }

    gridEl.innerHTML = filtered.map(dest => {
      const isPhotoOnly = dest.videos.length === 0 && dest.photos.length > 0;
      const badgeHTML = isPhotoOnly
        ? `<i class="fas fa-images"></i> ${dest.photos.length} ${dest.photos.length === 1 ? 'Photo' : 'Photos'}`
        : `<i class="fas fa-video"></i> ${dest.videos.length} ${dest.videos.length === 1 ? 'Vlog' : 'Vlogs'}`;
      const listHTML = isPhotoOnly
        ? `<li><i class="fas fa-images"></i> <span>${escapeHTML(dest.name)} Photo Gallery</span></li>`
        : dest.videos.map(v => `<li><i class="fas fa-play-circle"></i> <span>${escapeHTML(v.title)}</span></li>`).join('');

      return `
        <article class="destination-card ${dest.id === selectedDestinationId ? 'active' : ''}" data-dest-id="${escapeHTML(dest.id)}">
          <div class="destination-card-media">
            <img src="${escapeHTML(dest.coverImage)}" alt="${escapeHTML(dest.name)}" loading="lazy">
            <span class="destination-card-badge">${badgeHTML}</span>
          </div>
          <div class="destination-card-body">
            <span class="destination-card-state">${escapeHTML(dest.state)}</span>
            <h3 class="destination-card-title">${escapeHTML(dest.name)}</h3>
            <ul class="destination-card-vlogs">
              ${listHTML}
            </ul>
          </div>
        </article>
      `;
    }).join('');

    gridEl.querySelectorAll('.destination-card').forEach(card => {
      card.addEventListener('click', () => {
        const destId = card.getAttribute('data-dest-id');
        focusDestination(destId, { scrollToMap: true, openPopup: true });
      });
    });
  };

  const updateMarkerStyles = () => {
    markersById.forEach((marker, id) => {
      const el = marker.getElement();
      if (!el) return;
      if (id === selectedDestinationId) {
        el.classList.add('is-selected');
      } else {
        el.classList.remove('is-selected');
      }
    });
  };

  const fitMapToDestinations = (list) => {
    if (!map || !list || list.length === 0) return;
    if (list.length === 1) {
      map.flyTo(list[0].coords, 10, { duration: 0.9 });
      return;
    }
    const bounds = L.latLngBounds(list.map(d => d.coords));
    map.fitBounds(bounds, { padding: [50, 50], maxZoom: 10, animate: true });
  };

  const focusDestination = (destId, options = {}) => {
    const dest = enrichedDestinations.find(d => d.id === destId);
    if (!dest) return;

    selectedDestinationId = dest.id;
    renderDestinationPanel(dest);

    if (gridEl) {
      gridEl.querySelectorAll('.destination-card').forEach(c => {
        c.classList.toggle('active', c.getAttribute('data-dest-id') === dest.id);
      });
    }

    updateMarkerStyles();

    if (map) {
      map.flyTo(dest.coords, 10, { duration: 0.9 });
      const marker = markersById.get(dest.id);
      if (marker && options.openPopup !== false) {
        marker.openPopup();
      }
    }

    if (options.scrollToMap) {
      const workspace = document.getElementById('maps-workspace');
      if (workspace) {
        workspace.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }
  };

  const syncMarkers = (filtered) => {
    if (!map) return;

    markersById.forEach(marker => map.removeLayer(marker));
    markersById.clear();

    filtered.forEach(dest => {
      const icon = L.divIcon({
        className: `custom-vlog-marker ${dest.id === selectedDestinationId ? 'is-selected' : ''}`,
        html: `
          <div class="vlog-pin" style="background-color: ${escapeHTML(dest.markerColor || '#E50914')};">
            <i class="fas ${escapeHTML(dest.markerIcon || 'fa-map-marker-alt')}"></i>
            <span class="vlog-pin-count">${dest.videos.length > 0 ? dest.videos.length : dest.photos.length}</span>
          </div>
        `,
        iconSize: [38, 46],
        iconAnchor: [19, 42],
        popupAnchor: [0, -38]
      });

      const marker = L.marker(dest.coords, { icon, title: dest.name })
        .addTo(map)
        .bindPopup(buildPopupHTML(dest), { maxWidth: 320, minWidth: 260 });

      marker.on('click', () => {
        selectedDestinationId = dest.id;
        renderDestinationPanel(dest);
        updateMarkerStyles();
        if (gridEl) {
          gridEl.querySelectorAll('.destination-card').forEach(c => {
            c.classList.toggle('active', c.getAttribute('data-dest-id') === dest.id);
          });
        }
      });

      markersById.set(dest.id, marker);
    });

    fitMapToDestinations(filtered);
  };

  const applyFilter = (filterValue) => {
    activeFilter = filterValue;
    const filtered = getFilteredDestinations();

    if (filtered.length > 0 && !filtered.some(d => d.id === selectedDestinationId)) {
      selectedDestinationId = filtered[0].id;
    } else if (filtered.length === 0) {
      selectedDestinationId = null;
    }

    const activeDest = filtered.find(d => d.id === selectedDestinationId) || null;
    renderDestinationPanel(activeDest);
    renderExplorerGrid(filtered);
    syncMarkers(filtered);
  };

  // Initialize Leaflet Map
  const initMap = () => {
    const mapContainer = document.getElementById('vlog-map');
    if (!mapContainer) return;

    if (typeof L === 'undefined') {
      if (mapStatusOverlay) mapStatusOverlay.style.display = 'flex';
      if (mapStatusMessage) {
        mapStatusMessage.textContent = 'Map library failed to load. You can still browse all destinations below.';
      }
      return;
    }

    try {
      map = L.map('vlog-map', {
        center: [14.5, 79.0],
        zoom: 6,
        zoomControl: true,
        scrollWheelZoom: true
      });

      const tileUrl = 'https://basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}.png?key=cb1_5f8h_1_a1b02c9ae37125cb9dbdb762';
      let tileErrorCount = 0;

      const tileLayer = L.tileLayer(tileUrl, {
        attribution: '&copy; OpenStreetMap contributors &copy; CARTO',
        maxZoom: 18,
        minZoom: 4
      });

      tileLayer.on('tileerror', () => {
        tileErrorCount += 1;
        if (tileErrorCount >= 6 && mapStatusOverlay) {
          mapStatusOverlay.style.display = 'flex';
        }
      });

      tileLayer.on('tileload', () => {
        if (mapStatusOverlay) mapStatusOverlay.style.display = 'none';
      });

      tileLayer.addTo(map);
    } catch (err) {
      if (mapStatusOverlay) mapStatusOverlay.style.display = 'flex';
      if (mapStatusMessage) {
        mapStatusMessage.textContent = 'Unable to initialize interactive map. Browse destinations below.';
      }
    }
  };

  // Filter pill listeners
  document.querySelectorAll('#map-filters .filter-pill').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('#map-filters .filter-pill').forEach(b => {
        b.classList.remove('active');
        b.setAttribute('aria-selected', 'false');
      });
      btn.classList.add('active');
      btn.setAttribute('aria-selected', 'true');
      applyFilter(btn.getAttribute('data-filter'));
    });
  });

  // Reset / Show All button
  const resetBtn = document.getElementById('map-reset-btn');
  if (resetBtn) {
    resetBtn.addEventListener('click', () => {
      if (map) map.closePopup();
      fitMapToDestinations(getFilteredDestinations());
    });
  }

  // Boot sequence
  initMap();
  applyFilter('all');
});

