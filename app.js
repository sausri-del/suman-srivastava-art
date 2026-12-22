/* ==========================================================================
   Suman Srivastava — Handmade Art Gallery Application
   Pure vanilla ES6+, zero external runtime dependencies, GitHub Pages ready.
   ========================================================================== */

(function () {
  'use strict';

  const data = window.GALLERY_DATA;
  if (!data || !data.artist || !Array.isArray(data.paintings) || !Array.isArray(data.mediums)) {
    const grid = document.getElementById('gallery-grid');
    if (grid) {
      grid.textContent = 'Gallery catalogue data is currently unavailable. Please refresh the page.';
    }
    return;
  }

  const artist = data.artist;
  const mediums = data.mediums;
  const paintings = data.paintings;
  const mediumMap = new Map(mediums.map((m) => [m.id, m]));

  // Application State
  const state = {
    activeFilter: 'all',
    visiblePaintings: paintings.slice(),
    lightboxOpen: false,
    lightboxIndex: 0,
    zoomed: false,
    lastFocusedElement: null,
    isDragging: false,
    dragStartX: 0,
    dragStartY: 0,
    scrollStartX: 0,
    scrollStartY: 0,
    toastTimer: null
  };

  // Cached DOM references
  const els = {
    header: document.getElementById('site-header'),
    headerName: document.getElementById('header-artist-name'),
    menuToggle: document.getElementById('menu-toggle'),
    mobileNav: document.getElementById('mobile-nav'),

    heroEyebrow: document.getElementById('hero-eyebrow'),
    heroIntro: document.getElementById('hero-intro'),
    factMediums: document.getElementById('fact-mediums'),
    factAge: document.getElementById('fact-age'),
    factWorks: document.getElementById('fact-works'),
    heroTrigger: document.getElementById('hero-artwork-trigger'),
    heroMediaBox: document.getElementById('hero-media-box'),
    heroImage: document.getElementById('hero-image'),
    heroPlaqueCat: document.getElementById('hero-plaque-cat'),
    heroPlaqueTitle: document.getElementById('hero-plaque-title'),
    heroPlaqueMeta: document.getElementById('hero-plaque-meta'),

    filterBar: document.getElementById('filter-bar'),
    filterStatus: document.getElementById('filter-status'),
    sampleNotice: document.getElementById('sample-notice'),
    galleryGrid: document.getElementById('gallery-grid'),
    galleryEmpty: document.getElementById('gallery-empty'),

    mediumsGrid: document.getElementById('mediums-grid'),

    storyMediaBox: document.getElementById('story-media-box'),
    studioImage: document.getElementById('studio-image'),
    storyLead: document.getElementById('story-lead'),
    storyQuote: document.getElementById('story-quote'),
    storyParagraphs: document.getElementById('story-paragraphs'),
    chaptersGrid: document.getElementById('chapters-grid'),

    inquireLocation: document.getElementById('inquire-location'),
    inquireEmailWrap: document.getElementById('inquire-email-wrap'),
    inquireEmailLink: document.getElementById('inquire-email-link'),
    inquireInstagramWrap: document.getElementById('inquire-instagram-wrap'),
    inquireInstagramLink: document.getElementById('inquire-instagram-link'),

    inquiryForm: document.getElementById('inquiry-form'),
    inquiryArtwork: document.getElementById('inquiry-artwork'),
    inquiryName: document.getElementById('inquiry-name'),
    inquiryEmail: document.getElementById('inquiry-email'),
    inquiryMessage: document.getElementById('inquiry-message'),
    errorName: document.getElementById('error-name'),
    errorEmail: document.getElementById('error-email'),
    errorMessage: document.getElementById('error-message'),
    inquiryConfirmation: document.getElementById('inquiry-confirmation'),
    notePreview: document.getElementById('note-preview'),
    copyNoteBtn: document.getElementById('copy-note-btn'),
    mailtoNoteBtn: document.getElementById('mailto-note-btn'),
    newNoteBtn: document.getElementById('new-note-btn'),

    lightbox: document.getElementById('lightbox'),
    lightboxBackdrop: document.getElementById('lightbox-backdrop'),
    lightboxCatTop: document.getElementById('lightbox-cat-top'),
    lightboxCounter: document.getElementById('lightbox-counter'),
    lightboxZoomBtn: document.getElementById('lightbox-zoom-btn'),
    lightboxZoomLabel: document.getElementById('lightbox-zoom-label'),
    zoomIconPlus: document.getElementById('zoom-icon-plus'),
    lightboxCopyBtn: document.getElementById('lightbox-copy-btn'),
    lightboxCopyLabel: document.getElementById('lightbox-copy-label'),
    lightboxCloseBtn: document.getElementById('lightbox-close-btn'),
    lightboxPrevBtn: document.getElementById('lightbox-prev-btn'),
    lightboxNextBtn: document.getElementById('lightbox-next-btn'),
    lightboxViewport: document.getElementById('lightbox-viewport'),
    lightboxImage: document.getElementById('lightbox-image'),
    lightboxCatalog: document.getElementById('lightbox-catalog'),
    lightboxMediumDot: document.getElementById('lightbox-medium-dot'),
    lightboxMediumName: document.getElementById('lightbox-medium-name'),
    lightboxTitle: document.getElementById('lightbox-title'),
    lightboxMediumLabel: document.getElementById('lightbox-medium-label'),
    lightboxYear: document.getElementById('lightbox-year'),
    lightboxDimensions: document.getElementById('lightbox-dimensions'),
    lightboxStatus: document.getElementById('lightbox-status'),
    lightboxStory: document.getElementById('lightbox-story'),
    lightboxPlaceholderNote: document.getElementById('lightbox-placeholder-note'),
    lightboxInquireBtn: document.getElementById('lightbox-inquire-btn'),

    toast: document.getElementById('toast')
  };

  /* --------------------------------------------------------------------------
     Utilities
     -------------------------------------------------------------------------- */
  function createEl(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (typeof text === 'string') node.textContent = text;
    return node;
  }

  function showToast(message) {
    if (!els.toast) return;
    els.toast.textContent = message;
    els.toast.hidden = false;
    window.clearTimeout(state.toastTimer);
    state.toastTimer = window.setTimeout(() => {
      els.toast.hidden = true;
    }, 2600);
  }

  async function copyText(text) {
    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      try {
        await navigator.clipboard.writeText(text);
        return true;
      } catch (err) {
        // Fallback below for restricted or file:// contexts
      }
    }

    try {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      ta.style.pointerEvents = 'none';
      document.body.appendChild(ta);
      ta.select();
      const ok = document.execCommand('copy');
      document.body.removeChild(ta);
      return ok;
    } catch (err) {
      return false;
    }
  }

  function bindImageFallback(img, box) {
    if (!img || !box) return;
    img.addEventListener('error', () => {
      box.classList.add('is-error');
    });
    img.addEventListener('load', () => {
      box.classList.remove('is-error');
    });
  }

  function getMediumName(mediumId) {
    const m = mediumMap.get(mediumId);
    return m ? m.shortName || m.name : mediumId;
  }

  function getMediumAccent(mediumId) {
    const m = mediumMap.get(mediumId);
    return m && m.accent ? m.accent : '#A45334';
  }

  function countByMedium(mediumId) {
    if (mediumId === 'all') return paintings.length;
    return paintings.filter((p) => p.medium === mediumId).length;
  }

  function findPaintingById(id) {
    return paintings.find((p) => p.id === id) || null;
  }

  function isValidEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
  }

  function normalizeInstagramUrl(handle) {
    const cleaned = handle.trim().replace(/^@/, '');
    if (!cleaned) return '';
    return 'https://instagram.com/' + encodeURIComponent(cleaned);
  }

  /* --------------------------------------------------------------------------
     Header & Mobile Menu
     -------------------------------------------------------------------------- */
  function initHeader() {
    if (els.headerName && artist.name) {
      els.headerName.textContent = artist.name;
    }

    const onScroll = () => {
      if (!els.header) return;
      els.header.classList.toggle('is-scrolled', window.scrollY > 18);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    if (els.menuToggle && els.mobileNav) {
      const setOpen = (open) => {
        els.menuToggle.setAttribute('aria-expanded', String(open));
        els.menuToggle.setAttribute('aria-label', open ? 'Close navigation menu' : 'Open navigation menu');
        els.mobileNav.hidden = !open;
      };

      els.menuToggle.addEventListener('click', () => {
        const isOpen = els.menuToggle.getAttribute('aria-expanded') === 'true';
        setOpen(!isOpen);
      });

      els.mobileNav.querySelectorAll('a').forEach((link) => {
        link.addEventListener('click', () => setOpen(false));
      });

      document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && els.menuToggle.getAttribute('aria-expanded') === 'true') {
          setOpen(false);
          els.menuToggle.focus();
        }
      });

      window.addEventListener('resize', () => {
        if (window.innerWidth > 768 && els.menuToggle.getAttribute('aria-expanded') === 'true') {
          setOpen(false);
        }
      });
    }
  }

  /* --------------------------------------------------------------------------
     Hero Hydration
     -------------------------------------------------------------------------- */
  function renderHero() {
    const heroArtwork = findPaintingById(artist.heroArtworkId) || paintings[0];

    if (els.heroEyebrow) {
      const agePart = artist.age ? 'Age ' + artist.age : '';
      const tagline = artist.tagline || 'Returning to the canvas after retirement';
      els.heroEyebrow.textContent = agePart ? tagline + ' · ' + agePart : tagline;
    }

    if (els.heroIntro && artist.subtitle) {
      els.heroIntro.textContent =
        artist.subtitle + ' by ' + artist.name + '—returning to a lifelong love of drawing and painting in the unhurried light of retirement.';
    }

    if (els.factMediums) {
      els.factMediums.textContent = mediums.length + ' Disciplines';
    }
    if (els.factAge && artist.age) {
      els.factAge.textContent = 'Age ' + artist.age;
    }
    if (els.factWorks) {
      els.factWorks.textContent = paintings.length + (paintings.length === 1 ? ' Work' : ' Works');
    }

    if (heroArtwork && els.heroImage) {
      bindImageFallback(els.heroImage, els.heroMediaBox);
      els.heroImage.src = heroArtwork.image;
      els.heroImage.alt = heroArtwork.title + ' — ' + heroArtwork.mediumLabel + ' by ' + artist.name;
      els.heroPlaqueCat.textContent = 'CAT. ' + heroArtwork.catalogNumber;
      els.heroPlaqueTitle.textContent = heroArtwork.title;
      els.heroPlaqueMeta.textContent = heroArtwork.mediumLabel;

      els.heroTrigger.setAttribute('aria-label', 'Inspect ' + heroArtwork.title + ' in exhibition viewer');
      els.heroTrigger.addEventListener('click', () => {
        openLightboxById(heroArtwork.id, els.heroTrigger);
      });
    }
  }

  /* --------------------------------------------------------------------------
     Filter Bar & Collection Grid
     -------------------------------------------------------------------------- */
  function renderFilters() {
    if (!els.filterBar) return;
    els.filterBar.textContent = '';

    const options = [{ id: 'all', label: 'All Works', accent: null }].concat(
      mediums.map((m) => ({
        id: m.id,
        label: m.name,
        accent: m.accent
      }))
    );

    options.forEach((opt) => {
      const btn = createEl('button', 'filter-btn');
      btn.type = 'button';
      btn.dataset.filter = opt.id;
      const isActive = state.activeFilter === opt.id;
      btn.classList.toggle('is-active', isActive);
      btn.setAttribute('aria-pressed', String(isActive));

      if (opt.accent) {
        const dot = createEl('span', 'filter-dot');
        dot.style.backgroundColor = opt.accent;
        dot.setAttribute('aria-hidden', 'true');
        btn.appendChild(dot);
      }

      btn.appendChild(createEl('span', null, opt.label));
      btn.appendChild(createEl('span', 'filter-count', '(' + countByMedium(opt.id) + ')'));

      btn.addEventListener('click', () => applyFilter(opt.id));
      els.filterBar.appendChild(btn);
    });
  }

  function renderSampleNotice() {
    if (!els.sampleNotice) return;
    els.sampleNotice.hidden = artist.isPlaceholderCollection !== true;
  }

  function renderGallery() {
    if (!els.galleryGrid) return;
    els.galleryGrid.textContent = '';

    const filtered =
      state.activeFilter === 'all'
        ? paintings.slice()
        : paintings.filter((p) => p.medium === state.activeFilter);

    state.visiblePaintings = filtered;

    if (els.galleryEmpty) {
      els.galleryEmpty.hidden = filtered.length > 0;
    }

    filtered.forEach((painting, index) => {
      const orientationClass =
        painting.orientation === 'landscape'
          ? 'is-landscape'
          : painting.orientation === 'square'
          ? 'is-square'
          : 'is-portrait';

      const card = createEl('article', 'art-card ' + orientationClass);
      card.dataset.id = painting.id;
      card.dataset.medium = painting.medium;

      const trigger = createEl('button', 'art-card-trigger');
      trigger.type = 'button';
      trigger.setAttribute(
        'aria-label',
        'View ' + painting.title + ', ' + painting.mediumLabel + ', ' + painting.dimensions
      );

      const mat = createEl('div', 'museum-mat art-card-mat');
      const bevel = createEl('div', 'museum-bevel');
      const mediaBox = createEl('div', 'artwork-media-box art-card-media');

      const img = document.createElement('img');
      img.src = painting.image;
      img.alt = painting.title + ' — ' + painting.mediumLabel + ' by ' + artist.name;
      img.loading = index < 3 ? 'eager' : 'lazy';
      img.decoding = 'async';
      bindImageFallback(img, mediaBox);

      mediaBox.appendChild(img);
      bevel.appendChild(mediaBox);
      mat.appendChild(bevel);
      trigger.appendChild(mat);

      const label = createEl('div', 'wall-label');
      const labelTop = createEl('div', 'wall-label-top');
      labelTop.appendChild(createEl('span', 'art-cat', 'CAT. ' + painting.catalogNumber));
      if (painting.status) {
        labelTop.appendChild(createEl('span', 'art-status', painting.status));
      }

      const title = createEl('h3', 'art-title', painting.title);

      const metaRow = createEl('div', 'art-meta-row');
      metaRow.appendChild(createEl('span', null, painting.mediumLabel));
      if (painting.dimensions) {
        metaRow.appendChild(createEl('span', 'art-meta-sep', '·'));
        metaRow.appendChild(createEl('span', null, painting.dimensions));
      }

      label.appendChild(labelTop);
      label.appendChild(title);
      label.appendChild(metaRow);
      trigger.appendChild(label);

      trigger.addEventListener('click', () => {
        openLightboxById(painting.id, trigger);
      });

      card.appendChild(trigger);
      els.galleryGrid.appendChild(card);
    });
  }

  function applyFilter(filterId, shouldScroll) {
    state.activeFilter = filterId;

    if (els.filterBar) {
      els.filterBar.querySelectorAll('.filter-btn').forEach((btn) => {
        const active = btn.dataset.filter === filterId;
        btn.classList.toggle('is-active', active);
        btn.setAttribute('aria-pressed', String(active));
      });
    }

    renderGallery();

    if (els.filterStatus) {
      const label = filterId === 'all' ? 'all mediums' : getMediumName(filterId);
      els.filterStatus.textContent =
        'Showing ' + state.visiblePaintings.length + ' artworks in ' + label + '.';
    }

    if (shouldScroll) {
      const section = document.getElementById('collection');
      if (section) {
        section.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }
  }

  /* --------------------------------------------------------------------------
     The Three Mediums Triptych
     -------------------------------------------------------------------------- */
  function renderMediums() {
    if (!els.mediumsGrid) return;
    els.mediumsGrid.textContent = '';

    mediums.forEach((m) => {
      const count = countByMedium(m.id);
      const card = createEl('button', 'medium-card');
      card.type = 'button';
      card.style.setProperty('--medium-accent', m.accent || '#A45334');
      card.setAttribute('aria-label', 'Filter collection to ' + m.name + ' (' + count + ' works)');

      const top = createEl('div', 'medium-card-top');
      const swatch = createEl('span', 'medium-swatch');
      swatch.setAttribute('aria-hidden', 'true');
      top.appendChild(swatch);
      top.appendChild(createEl('span', 'medium-count', count + (count === 1 ? ' Work' : ' Works')));

      card.appendChild(top);
      card.appendChild(createEl('h3', 'medium-title', m.name));
      card.appendChild(createEl('p', 'medium-desc', m.description));

      const link = createEl('span', 'medium-link');
      link.appendChild(createEl('span', null, 'View ' + (m.shortName || m.name)));
      const arrow = createEl('span', null, '→');
      arrow.setAttribute('aria-hidden', 'true');
      link.appendChild(arrow);
      card.appendChild(link);

      card.addEventListener('click', () => {
        applyFilter(m.id, true);
      });

      els.mediumsGrid.appendChild(card);
    });
  }

  /* --------------------------------------------------------------------------
     Her Story Editorial Spread
     -------------------------------------------------------------------------- */
  function renderStory() {
    if (els.studioImage && artist.studioImage) {
      bindImageFallback(els.studioImage, els.storyMediaBox);
      els.studioImage.src = artist.studioImage;
      els.studioImage.alt =
        'The sunlit studio table of ' + artist.name + ' with oil pastels, acrylic paints, brushes, and willow charcoal';
    }

    if (els.storyLead && artist.bioLead) {
      els.storyLead.textContent = artist.bioLead;
    }

    if (els.storyQuote && artist.pullQuote) {
      els.storyQuote.textContent = '“' + artist.pullQuote.replace(/^[“"]+|[”"]+$/g, '') + '”';
    }

    if (els.storyParagraphs && Array.isArray(artist.bioParagraphs)) {
      els.storyParagraphs.textContent = '';
      artist.bioParagraphs.forEach((para) => {
        els.storyParagraphs.appendChild(createEl('p', null, para));
      });
    }

    if (els.chaptersGrid && Array.isArray(artist.chapters)) {
      els.chaptersGrid.textContent = '';
      artist.chapters.forEach((ch) => {
        const li = createEl('li', 'chapter-item');
        const marker = createEl('span', 'chapter-marker');
        marker.setAttribute('aria-hidden', 'true');
        li.appendChild(marker);
        li.appendChild(createEl('p', 'chapter-label', ch.label));
        li.appendChild(createEl('h3', 'chapter-title', ch.title));
        li.appendChild(createEl('p', 'chapter-text', ch.text));
        els.chaptersGrid.appendChild(li);
      });
    }
  }

  /* --------------------------------------------------------------------------
     Inquire / Send a Note
     -------------------------------------------------------------------------- */
  function initInquirySection() {
    if (els.inquireLocation && artist.location) {
      els.inquireLocation.textContent = artist.location;
    }

    const contactEmail = typeof artist.contactEmail === 'string' ? artist.contactEmail.trim() : '';
    if (els.inquireEmailWrap && els.inquireEmailLink) {
      if (contactEmail) {
        els.inquireEmailWrap.hidden = false;
        els.inquireEmailLink.textContent = contactEmail;
        els.inquireEmailLink.href = 'mailto:' + contactEmail;
      } else {
        els.inquireEmailWrap.hidden = true;
      }
    }

    const igHandle = typeof artist.instagramHandle === 'string' ? artist.instagramHandle.trim() : '';
    if (els.inquireInstagramWrap && els.inquireInstagramLink) {
      if (igHandle) {
        const displayHandle = igHandle.startsWith('@') ? igHandle : '@' + igHandle;
        els.inquireInstagramWrap.hidden = false;
        els.inquireInstagramLink.textContent = displayHandle;
        els.inquireInstagramLink.href = normalizeInstagramUrl(igHandle);
      } else {
        els.inquireInstagramWrap.hidden = true;
      }
    }

    // Populate artwork selector dropdown
    if (els.inquiryArtwork) {
      els.inquiryArtwork.textContent = '';
      const generalOpt = document.createElement('option');
      generalOpt.value = 'general';
      generalOpt.textContent = 'General Inquiry / Commission';
      els.inquiryArtwork.appendChild(generalOpt);

      paintings.forEach((p) => {
        const opt = document.createElement('option');
        opt.value = p.id;
        opt.textContent = 'CAT. ' + p.catalogNumber + ' — ' + p.title + ' (' + getMediumName(p.medium) + ')';
        els.inquiryArtwork.appendChild(opt);
      });
    }

    if (!els.inquiryForm) return;

    const clearFieldError = (input, errorEl) => {
      if (input) input.removeAttribute('aria-invalid');
      if (errorEl) errorEl.textContent = '';
    };

    els.inquiryName.addEventListener('input', () => clearFieldError(els.inquiryName, els.errorName));
    els.inquiryEmail.addEventListener('input', () => clearFieldError(els.inquiryEmail, els.errorEmail));
    els.inquiryMessage.addEventListener('input', () => clearFieldError(els.inquiryMessage, els.errorMessage));

    let lastFormattedNote = '';

    els.inquiryForm.addEventListener('submit', (e) => {
      e.preventDefault();

      const name = els.inquiryName.value.trim();
      const email = els.inquiryEmail.value.trim();
      const message = els.inquiryMessage.value.trim();
      const artworkId = els.inquiryArtwork.value;

      let valid = true;

      if (!name) {
        els.inquiryName.setAttribute('aria-invalid', 'true');
        els.errorName.textContent = 'Please share your name.';
        valid = false;
      }

      if (!email || !isValidEmail(email)) {
        els.inquiryEmail.setAttribute('aria-invalid', 'true');
        els.errorEmail.textContent = 'Please enter a valid email address.';
        valid = false;
      }

      if (message.length < 10) {
        els.inquiryMessage.setAttribute('aria-invalid', 'true');
        els.errorMessage.textContent = 'Please write a short message (at least 10 characters).';
        valid = false;
      }

      if (!valid) {
        const firstInvalid = els.inquiryForm.querySelector('[aria-invalid="true"]');
        if (firstInvalid) firstInvalid.focus();
        return;
      }

      const selectedArtwork = artworkId !== 'general' ? findPaintingById(artworkId) : null;
      const subjectLabel = selectedArtwork
        ? 'CAT. ' + selectedArtwork.catalogNumber + ' — ' + selectedArtwork.title
        : 'General Inquiry / Commission';

      lastFormattedNote = [
        'To: ' + artist.name + ' Studio',
        'Regarding: ' + subjectLabel,
        'From: ' + name + ' <' + email + '>',
        '',
        message
      ].join('\n');

      els.notePreview.textContent = lastFormattedNote;

      if (contactEmail && els.mailtoNoteBtn) {
        const mailSubject = encodeURIComponent('Gallery Inquiry: ' + subjectLabel);
        const mailBody = encodeURIComponent(lastFormattedNote);
        els.mailtoNoteBtn.href = 'mailto:' + contactEmail + '?subject=' + mailSubject + '&body=' + mailBody;
        els.mailtoNoteBtn.hidden = false;
      } else if (els.mailtoNoteBtn) {
        els.mailtoNoteBtn.hidden = true;
      }

      els.inquiryForm.hidden = true;
      els.inquiryConfirmation.hidden = false;
      els.copyNoteBtn.textContent = 'Copy Note';
      els.copyNoteBtn.focus();
    });

    if (els.copyNoteBtn) {
      els.copyNoteBtn.addEventListener('click', async () => {
        const ok = await copyText(lastFormattedNote);
        if (ok) {
          els.copyNoteBtn.textContent = 'Note Copied ✓';
          showToast('Note copied to clipboard.');
          window.setTimeout(() => {
            els.copyNoteBtn.textContent = 'Copy Note';
          }, 2400);
        } else {
          showToast('Could not copy automatically. Please select and copy the preview text.');
        }
      });
    }

    if (els.newNoteBtn) {
      els.newNoteBtn.addEventListener('click', () => {
        els.inquiryConfirmation.hidden = true;
        els.inquiryForm.hidden = false;
        els.inquiryMessage.value = '';
        els.inquiryMessage.focus();
      });
    }
  }

  /* --------------------------------------------------------------------------
     Full-Screen Accessible Lightbox Exhibition Viewer
     -------------------------------------------------------------------------- */
  function getLightboxList() {
    return state.visiblePaintings.length > 0 ? state.visiblePaintings : paintings;
  }

  function setZoom(zoomed) {
    state.zoomed = zoomed;
    if (!els.lightboxViewport || !els.lightboxZoomBtn || !els.lightboxZoomLabel) return;

    els.lightboxViewport.classList.toggle('is-zoomed', zoomed);
    els.lightboxZoomBtn.setAttribute('aria-pressed', String(zoomed));
    els.lightboxZoomLabel.textContent = zoomed ? 'Fit View' : 'Zoom 1.8×';
    if (els.zoomIconPlus) {
      els.zoomIconPlus.setAttribute('d', zoomed ? 'M6.5 9H11.5' : 'M9 6.5V11.5M6.5 9H11.5');
    }

    if (!zoomed) {
      els.lightboxViewport.scrollLeft = 0;
      els.lightboxViewport.scrollTop = 0;
    } else {
      // Center scroll after frame widens
      window.requestAnimationFrame(() => {
        const vp = els.lightboxViewport;
        vp.scrollLeft = Math.max(0, (vp.scrollWidth - vp.clientWidth) / 2);
        vp.scrollTop = Math.max(0, (vp.scrollHeight - vp.clientHeight) / 2);
      });
    }
  }

  function populateLightbox(painting, index, total) {
    if (!painting) return;

    els.lightboxCatTop.textContent = 'CAT. ' + painting.catalogNumber;
    els.lightboxCounter.textContent = index + 1 + ' / ' + total;
    els.lightboxCatalog.textContent = 'CAT. ' + painting.catalogNumber;
    els.lightboxMediumDot.style.backgroundColor = getMediumAccent(painting.medium);
    els.lightboxMediumName.textContent = getMediumName(painting.medium);
    els.lightboxTitle.textContent = painting.title;
    els.lightboxMediumLabel.textContent = painting.mediumLabel;
    els.lightboxYear.textContent = painting.year || '—';
    els.lightboxDimensions.textContent = painting.dimensions || '—';
    els.lightboxStatus.textContent = painting.status || 'Original Work';
    els.lightboxStory.textContent = painting.story || '';
    els.lightboxPlaceholderNote.hidden = painting.isPlaceholder !== true;

    els.lightboxImage.src = painting.image;
    els.lightboxImage.alt = painting.title + ' — ' + painting.mediumLabel + ' by ' + artist.name;
    els.lightboxCopyLabel.textContent = 'Copy Link';

    setZoom(false);

    // Update URL hash cleanly without scrolling page
    const desiredHash = '#' + painting.id;
    if (window.location.hash !== desiredHash) {
      if (window.history && typeof window.history.replaceState === 'function') {
        window.history.replaceState(null, '', desiredHash);
      } else {
        window.location.hash = painting.id;
      }
    }
  }

  function openLightboxById(id, triggerEl) {
    // Prefer currently visible list; if artwork isn't in current filter, browse full collection
    let list = getLightboxList();
    let idx = list.findIndex((p) => p.id === id);
    if (idx === -1) {
      state.visiblePaintings = paintings.slice();
      list = paintings;
      idx = list.findIndex((p) => p.id === id);
    }
    if (idx === -1) return;

    state.lastFocusedElement = triggerEl || document.activeElement;
    state.lightboxIndex = idx;
    state.lightboxOpen = true;

    populateLightbox(list[idx], idx, list.length);

    els.lightbox.hidden = false;
    els.lightbox.setAttribute('aria-hidden', 'false');
    document.body.classList.add('lightbox-open');

    const multi = list.length > 1;
    els.lightboxPrevBtn.hidden = !multi;
    els.lightboxNextBtn.hidden = !multi;

    window.requestAnimationFrame(() => {
      els.lightboxCloseBtn.focus();
    });
  }

  function stepLightbox(delta) {
    const list = getLightboxList();
    if (list.length <= 1) return;
    state.lightboxIndex = (state.lightboxIndex + delta + list.length) % list.length;
    populateLightbox(list[state.lightboxIndex], state.lightboxIndex, list.length);
  }

  function closeLightbox(skipHashClear) {
    if (!state.lightboxOpen) return;
    state.lightboxOpen = false;
    setZoom(false);

    els.lightbox.hidden = true;
    els.lightbox.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('lightbox-open');

    if (!skipHashClear) {
      const currentHash = window.location.hash.replace(/^#/, '');
      if (findPaintingById(currentHash)) {
        if (window.history && typeof window.history.replaceState === 'function') {
          window.history.replaceState(null, '', window.location.pathname + window.location.search);
        }
      }
    }

    if (state.lastFocusedElement && typeof state.lastFocusedElement.focus === 'function') {
      state.lastFocusedElement.focus();
    }
  }

  function initLightbox() {
    if (!els.lightbox) return;

    els.lightboxCloseBtn.addEventListener('click', () => closeLightbox(false));
    els.lightboxBackdrop.addEventListener('click', () => closeLightbox(false));
    els.lightboxPrevBtn.addEventListener('click', () => stepLightbox(-1));
    els.lightboxNextBtn.addEventListener('click', () => stepLightbox(1));

    els.lightboxZoomBtn.addEventListener('click', () => setZoom(!state.zoomed));

    // Click viewport image to toggle zoom when not dragging
    let pointerMoved = false;
    els.lightboxViewport.addEventListener('pointerdown', (e) => {
      if (!state.zoomed || e.button !== 0) return;
      state.isDragging = true;
      pointerMoved = false;
      state.dragStartX = e.clientX;
      state.dragStartY = e.clientY;
      state.scrollStartX = els.lightboxViewport.scrollLeft;
      state.scrollStartY = els.lightboxViewport.scrollTop;
      els.lightboxViewport.classList.add('is-dragging');
    });

    window.addEventListener('pointermove', (e) => {
      if (!state.isDragging) return;
      const dx = e.clientX - state.dragStartX;
      const dy = e.clientY - state.dragStartY;
      if (Math.abs(dx) > 4 || Math.abs(dy) > 4) pointerMoved = true;
      els.lightboxViewport.scrollLeft = state.scrollStartX - dx;
      els.lightboxViewport.scrollTop = state.scrollStartY - dy;
    });

    window.addEventListener('pointerup', () => {
      if (!state.isDragging) return;
      state.isDragging = false;
      els.lightboxViewport.classList.remove('is-dragging');
    });

    els.lightboxViewport.addEventListener('click', (e) => {
      if (pointerMoved) {
        pointerMoved = false;
        return;
      }
      if (e.target === els.lightboxImage || e.target.closest('.lightbox-frame-inner')) {
        setZoom(!state.zoomed);
      }
    });

    // Copy Link
    els.lightboxCopyBtn.addEventListener('click', async () => {
      const list = getLightboxList();
      const painting = list[state.lightboxIndex];
      if (!painting) return;
      const url = window.location.href.split('#')[0] + '#' + painting.id;
      const ok = await copyText(url);
      if (ok) {
        els.lightboxCopyLabel.textContent = 'Copied ✓';
        showToast('Direct artwork link copied.');
        window.setTimeout(() => {
          els.lightboxCopyLabel.textContent = 'Copy Link';
        }, 2200);
      } else {
        showToast('Link ready in the browser address bar.');
      }
    });

    // Inquire About This Piece
    els.lightboxInquireBtn.addEventListener('click', () => {
      const list = getLightboxList();
      const painting = list[state.lightboxIndex];
      closeLightbox(false);

      if (els.inquiryConfirmation && !els.inquiryConfirmation.hidden) {
        els.inquiryConfirmation.hidden = true;
        els.inquiryForm.hidden = false;
      }

      if (painting && els.inquiryArtwork) {
        els.inquiryArtwork.value = painting.id;
      }

      const inquireSection = document.getElementById('inquire');
      if (inquireSection) {
        inquireSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
        window.setTimeout(() => {
          if (els.inquiryName) els.inquiryName.focus({ preventScroll: true });
        }, 420);
      }
    });

    // Keyboard navigation & focus trap
    document.addEventListener('keydown', (e) => {
      if (!state.lightboxOpen) return;

      if (e.key === 'Escape') {
        e.preventDefault();
        closeLightbox(false);
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        stepLightbox(-1);
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        stepLightbox(1);
      } else if (e.key === 'Tab') {
        const focusable = Array.from(
          els.lightbox.querySelectorAll('button:not([hidden]), a[href], [tabindex="0"]')
        ).filter((el) => el.offsetParent !== null);
        if (focusable.length === 0) return;
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    });

    // Hash deep-linking support
    const syncFromHash = () => {
      const hashId = window.location.hash.replace(/^#/, '');
      if (!hashId) {
        if (state.lightboxOpen) closeLightbox(true);
        return;
      }
      if (findPaintingById(hashId)) {
        if (!state.lightboxOpen || (getLightboxList()[state.lightboxIndex] || {}).id !== hashId) {
          openLightboxById(hashId, null);
        }
      }
    };

    window.addEventListener('hashchange', syncFromHash);
    // Open automatically on initial load if hash matches a painting ID
    syncFromHash();
  }

  /* --------------------------------------------------------------------------
     Initialize Gallery
     -------------------------------------------------------------------------- */
  function init() {
    initHeader();
    renderHero();
    renderFilters();
    renderSampleNotice();
    renderGallery();
    renderMediums();
    renderStory();
    initInquirySection();
    initLightbox();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
