/* G Force Security - home page behaviour.
   Plain JavaScript port of the original component logic (no framework). */
(function () {
  'use strict';

  var EASE = 'cubic-bezier(0.23, 1, 0.32, 1)';
  var EASE_IO = 'cubic-bezier(0.77, 0, 0.175, 1)';
  var GLYPHS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789/#<>_';
  var EMAIL = 'info@gforce.africa';
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var canAnimate = !reduce && !!Element.prototype.animate;

  function scramble(el, dur, delay) {
    var node = el && Array.prototype.find.call(el.childNodes, function (n) { return n.nodeType === 3 && n.nodeValue.trim(); });
    if (!node || reduce) return;
    if (el._raf) cancelAnimationFrame(el._raf);
    var final = node.nodeValue;
    var rnd = function (n) { return final.slice(n).replace(/[^\s·.,]/g, function () { return GLYPHS[(Math.random() * GLYPHS.length) | 0]; }); };
    node.nodeValue = rnd(0);
    var t0 = performance.now() + (delay || 0);
    var step = function (now) {
      var p = Math.max(0, (now - t0) / dur);
      if (p >= 1) { node.nodeValue = final; el._raf = null; return; }
      var n = Math.floor(p * final.length);
      node.nodeValue = final.slice(0, n) + rnd(n);
      el._raf = requestAnimationFrame(step);
    };
    el._raf = requestAnimationFrame(step);
  }

  function typeIn(el, delay) {
    var node = el && el.firstChild;
    if (!node || node.nodeType !== 3) return;
    var final = node.nodeValue; node.nodeValue = '';
    var t0 = performance.now() + delay, dur = final.length * 22;
    var step = function (now) {
      var p = (now - t0) / dur;
      if (p >= 1) { node.nodeValue = final; return; }
      node.nodeValue = p > 0 ? final.slice(0, Math.floor(p * final.length)) + '_' : '';
      requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }

  function lockOn(box, delay) {
    var off = { tl: [-16, -16], tr: [16, -16], bl: [-16, 16], br: [16, 16] };
    box.querySelectorAll('[data-corner]').forEach(function (c) {
      var o = off[c.dataset.corner];
      c.animate([{ opacity: 0, transform: 'translate(' + o[0] + 'px, ' + o[1] + 'px)' }, { opacity: 1, transform: 'none' }],
        { duration: 520, delay: delay, easing: EASE, fill: 'backwards' });
    });
  }

  function reveal(el, i) {
    var d = (i % 6) * 60;
    if (el.hasAttribute('data-wipe')) {
      el.animate([{ clipPath: 'inset(0 0 100% 0)' }, { clipPath: 'inset(0 0 0% 0)' }], { duration: 900, delay: d, easing: EASE_IO, fill: 'backwards' });
      var img = el.querySelector('img');
      if (img) img.animate([{ transform: 'scale(1.14)' }, { transform: 'scale(1)' }], { duration: 1400, delay: d, easing: EASE, fill: 'backwards' });
      el.querySelectorAll('[data-lock]').forEach(function (b) { lockOn(b, d + 600); });
    } else {
      el.animate([{ opacity: 0, transform: 'translateY(18px)' }, { opacity: 1, transform: 'none' }], { duration: 650, delay: d, easing: EASE, fill: 'backwards' });
      el.querySelectorAll('[data-lock]').forEach(function (b) { lockOn(b, d + 300); });
    }
    var sc = el.hasAttribute('data-scramble') ? [el] : Array.prototype.slice.call(el.querySelectorAll('[data-scramble]'));
    sc.forEach(function (s) { scramble(s, 700, d + 120); });
  }

  /* ---------- footer year + ops clock ---------- */
  document.querySelectorAll('[data-year]').forEach(function (e) { e.textContent = new Date().getFullYear(); });
  var clockEls = document.querySelectorAll('[data-clock]');
  var lastClock = '';
  function tick() {
    var t;
    try { t = new Date().toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', hour12: false, timeZone: 'Africa/Lusaka' }); }
    catch (e) { t = new Date().toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', hour12: false }); }
    if (t !== lastClock) { lastClock = t; clockEls.forEach(function (e) { e.textContent = t; }); }
  }
  tick();
  var clockT = null;
  function wake() {
    ['pointermove', 'scroll', 'keydown', 'touchstart'].forEach(function (ev) { window.removeEventListener(ev, wake); });
    if (clockT) return;
    tick();
    clockT = setInterval(tick, 15000);
  }
  ['pointermove', 'scroll', 'keydown', 'touchstart'].forEach(function (ev) { window.addEventListener(ev, wake, { passive: true }); });

  /* ---------- mobile menu ---------- */
  var menu = document.getElementById('mobile-menu');
  var menuBtn = document.querySelector('button[aria-controls="mobile-menu"]');
  var mq = window.matchMedia('(max-width: 759px)');
  function setMenu(open) {
    if (!menu || !menuBtn) return;
    if (open === !menu.hidden) return;
    menu.hidden = !open;
    menuBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
    document.body.style.overflow = open ? 'hidden' : '';
    if (open && canAnimate) {
      menu.animate([{ clipPath: 'inset(0 0 100% 0)' }, { clipPath: 'inset(0 0 0% 0)' }], { duration: 320, easing: EASE_IO });
      Array.prototype.forEach.call(menu.querySelectorAll('a'), function (a, i) {
        a.animate([{ opacity: 0, transform: 'translateY(14px)' }, { opacity: 1, transform: 'none' }], { duration: 420, delay: 120 + i * 50, easing: EASE, fill: 'backwards' });
      });
    }
  }
  if (menuBtn) menuBtn.addEventListener('click', function () { setMenu(menu.hidden); });
  if (menu) menu.addEventListener('click', function () { setMenu(false); });
  var logoLink = document.querySelector('nav a[href="#top"]');
  if (logoLink) logoLink.addEventListener('click', function () { setMenu(false); });
  var onMq = function () { if (!mq.matches) setMenu(false); };
  if (mq.addEventListener) mq.addEventListener('change', onMq); else mq.addListener(onMq);

  /* ---------- contact form ---------- */
  var form = document.querySelector('form');
  if (form) {
    var statusEl = form.querySelector('[data-form-status]');
    var submit = form.querySelector('button[type="submit"]');
    var submitLabel = submit.firstChild;
    var setStatus = function (t) { if (statusEl) { statusEl.textContent = t; statusEl.hidden = !t; } };
    var mailFallback = function (d) {
      var body = ['Name: ' + d.name, 'Company: ' + d.company, 'Email: ' + d.email, 'Phone: ' + d.phone, '', d.message].join('\n');
      window.location.href = 'mailto:' + EMAIL + '?subject=' + encodeURIComponent('Security survey request from ' + (d.name || 'website')) + '&body=' + encodeURIComponent(body);
    };
    form.noValidate = true;
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!form.checkValidity()) { form.reportValidity(); return; }
      var d = {};
      ['name', 'company', 'email', 'phone', 'message'].forEach(function (k) { d[k] = form.elements[k].value.trim(); });
      submit.disabled = true; submitLabel.nodeValue = 'Transmitting'; setStatus('');
      fetch('/contact', { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify(d) })
        .then(function (r) { if (!r.ok) throw 0; return r.json(); })
        .then(function (j) { if (!j || !j.success) throw 0; setStatus('Request received. Our team will be in touch.'); form.reset(); })
        .catch(function () { setStatus('Opening your email app to send the request.'); mailFallback(d); })
        .finally(function () { submit.disabled = false; submitLabel.nodeValue = 'Send request'; });
    });
  }

  /* ---------- entrance + scroll-reveal animation ---------- */
  if (canAnimate) {
    var accent = getComputedStyle(document.documentElement).getPropertyValue('--color-accent').trim() || 'red';
    var crt = document.querySelector('[data-crt]');
    if (crt) crt.animate([
      { clipPath: 'inset(49.6% 0 49.6% 0)', filter: 'brightness(4)' },
      { clipPath: 'inset(49.6% 0 49.6% 0)', filter: 'brightness(4)', offset: 0.25 },
      { clipPath: 'inset(0% 0 0% 0)', filter: 'brightness(1.6)', offset: 0.7 },
      { clipPath: 'inset(0% 0 0% 0)', filter: 'brightness(1)' }
    ], { duration: 1100, easing: EASE, fill: 'backwards' });

    document.querySelectorAll('[data-glitch]').forEach(function (el, i) {
      var ts = getComputedStyle(el).textShadow;
      el.animate([
        { opacity: 0, clipPath: 'inset(0 100% 0 0)', transform: 'translateX(-8px)', textShadow: '6px 0 ' + accent + ', -6px 0 rgba(255,255,255,.6)' },
        { opacity: 1, clipPath: 'inset(0 0% 0 0)', transform: 'translateX(3px)', textShadow: '-4px 0 ' + accent + ', 4px 0 rgba(255,255,255,.5)', offset: 0.55 },
        { opacity: 1, clipPath: 'inset(0 0% 0 0)', transform: 'translateX(-1px)', textShadow: '2px 0 ' + accent + ', -2px 0 rgba(255,255,255,.3)', offset: 0.75 },
        { opacity: 1, clipPath: 'inset(0 0% 0 0)', transform: 'none', textShadow: ts === 'none' ? '0 0 0 transparent' : ts }
      ], { duration: 700, delay: 420 + i * 110, easing: EASE, fill: 'backwards' });
    });
    document.querySelectorAll('[data-hero]').forEach(function (el, i) {
      el.animate([{ opacity: 0, transform: 'translateY(16px)' }, { opacity: 1, transform: 'none' }],
        { duration: 800, delay: 300 + i * 90, easing: EASE, fill: 'backwards' });
    });
    document.querySelectorAll('[data-hero] [data-scramble]').forEach(function (s) { scramble(s, 800, 350); });
    document.querySelectorAll('[data-type]').forEach(function (el, i) { typeIn(el, 900 + i * 260); });

    if ('IntersectionObserver' in window) {
      var vh = window.innerHeight;
      var els = Array.prototype.filter.call(document.querySelectorAll('[data-reveal], [data-wipe]'), function (el) { return el.getBoundingClientRect().top > vh * 0.9; });
      var batch = 0;
      var io = new IntersectionObserver(function (entries) {
        entries.filter(function (e) { return e.isIntersecting; }).forEach(function (e) { io.unobserve(e.target); reveal(e.target, batch++); });
        batch = 0;
      }, { threshold: 0, rootMargin: '0px 0px 12% 0px' });
      els.forEach(function (el) { io.observe(el); });
    }
  }

  /* ---------- gallery collections + story viewer ---------- */
  function initGallery() {
    const galleryGrid = document.querySelector('.gforce-gallery-grid');
    if (!galleryGrid) return;
   const vipImagePaths = [
      'assets/gallery/VIPprotection1.jpeg',
      'assets/gallery/VIPprotection.jpg',
      'assets/gallery/vip2.jpg',
      'assets/gallery/VIP3.jpg',
      'assets/gallery/VIP4.jpg',
      'assets/gallery/vip6.jpg',
      'assets/gallery/vip7.jpg',
      'assets/gallery/vip8.jpg',
      'assets/gallery/vip9.jpg',
      'assets/gallery/vip10.jpg',
      'assets/gallery/vip/vip.jpg'
    ].concat(Array.from({ length: 15 }, (_, i) => 'assets/gallery/vip/escort-' + String(i + 1).padStart(2, '0') + '.jpg'));
    const concertImagePaths = Array.from({ length: 7 }, (_, i) => 'assets/gallery/concert/concert-' + String(i + 1).padStart(2, '0') + '.jpg');
    [{ paths: vipImagePaths, label: 'VIP', alt: 'G Force Security VIP protection', title: 'VIP protection', text: 'Close protection and VIP security.' },
      { paths: concertImagePaths, label: 'Live Events', alt: 'G Force Security at a live concert', title: 'Concert security', text: 'Crowd and stage security at live events.' }].forEach((set) => set.paths.forEach((imagePath, index) => {
      const figure = document.createElement('figure');
      figure.className = 'gforce-gallery-item';
      const image = document.createElement('img');
      image.src = imagePath;
      image.alt = set.alt + ', photo ' + (index + 1);
      image.loading = 'lazy';
      const copy = document.createElement('div');
      copy.className = 'gforce-gallery-copy';
      const eyebrow = document.createElement('small');
      eyebrow.textContent = 'G Force Security / ' + set.label;
      const title = document.createElement('strong');
      title.textContent = set.title;
      const description = document.createElement('span');
      description.textContent = set.text;
      const number = document.createElement('figcaption');
      number.textContent = String(index + 1).padStart(2, '0');
      copy.append(eyebrow, title, description);
      figure.append(image, copy, number);
      galleryGrid.appendChild(figure);
    }));
    const galleryGroups = [
      { title: 'Arrivals & Procession', start: 0, end: 12 },
      { title: 'Graduation Ceremony', start: 12, end: 40 },
      { title: 'Event Grounds', start: 40, end: 48 },
      { title: 'VIP', start: 48, end: 48 + vipImagePaths.length, cover: 'assets/gallery/VIPprotection1.jpeg' },
      { title: 'Concert Security', start: 48 + vipImagePaths.length, end: 48 + vipImagePaths.length + concertImagePaths.length, cover: 'assets/gallery/concert/concert-02.jpg' }
    ];
    const galleryItems = Array.from(document.querySelectorAll('.gforce-gallery-item'));
    const galleryCollections = document.querySelector('.gforce-gallery-collections');
    const galleryCollectionsWindow = document.querySelector('.gforce-gallery-collections-window');
    if (galleryItems.length !== 48 + vipImagePaths.length + concertImagePaths.length || !galleryCollections || !galleryCollectionsWindow) {
      return;
    }
    galleryGroups.forEach((group, groupIndex) => {
      group.items = galleryItems.slice(group.start, group.end);
      const hiddenPhotos = {
        'Graduation Ceremony': ['17', '19', '26', '31']
      };
      if (hiddenPhotos[group.title]) {
        group.items = group.items.filter((item) => {
          const imageNumber = item.querySelector('figcaption').textContent.trim().replace(/^0/, '');
          return hiddenPhotos[group.title].indexOf(imageNumber) === -1;
        });
      }
      const firstImage = group.items[0].querySelector('img');
      const card = document.createElement('button');
      card.type = 'button';
      card.className = 'gforce-gallery-card';
      card.dataset.galleryGroup = String(groupIndex);
      card.setAttribute('aria-label', 'Open ' + group.title + ' gallery, ' + group.items.length + ' photos');
      const cover = document.createElement('img');
      cover.src = group.cover || firstImage.getAttribute('src');
      cover.alt = '';
      cover.loading = 'lazy';
      const copy = document.createElement('span');
      copy.className = 'gforce-gallery-card-copy';
      const eyebrow = document.createElement('small');
      eyebrow.textContent = group.title === 'VIP' ? 'VIP protection' : group.title === 'Concert Security' ? 'Live events' : 'University graduation';
      const title = document.createElement('strong');
      title.textContent = group.title;
      const count = document.createElement('span');
      count.textContent = group.items.length + ' photos · Tap to view story';
      copy.append(eyebrow, title, count);
      card.append(cover, copy);
      galleryCollections.appendChild(card);
      group.card = card;
    });
    const galleryOriginalCards = Array.from(galleryCollections.children);
    for (let copyIndex = 0; copyIndex < 2; copyIndex++) {
      galleryOriginalCards.forEach((card) => {
        const clone = card.cloneNode(true);
        clone.setAttribute('aria-hidden', 'true');
        clone.setAttribute('tabindex', '-1');
        galleryCollections.appendChild(clone);
      });
    }
    galleryCollections.classList.add('is-looping');
    const getGalleryAnimation = (track) => track.getAnimations().find((animation) => animation.effect && animation.effect.target === track);
    let galleryDragPointer = null;
    let galleryDragWindow = null;
    let galleryDragTrack = null;
    let galleryDragAnimation = null;
    let galleryDragStartX = 0;
    let galleryDragLastX = 0;
    let galleryDragMoved = false;
    let suppressGalleryClick = false;
    const seekGalleryBy = (delta, track) => {
      const animation = getGalleryAnimation(track);
      if (!animation) return;
      const duration = Number(animation.effect.getTiming().duration);
      const firstCard = track.children[0];
      const repeatedCard = track.children[galleryGroups.length];
      const distance = repeatedCard.getBoundingClientRect().left - firstCard.getBoundingClientRect().left;
      if (!Number.isFinite(duration) || distance <= 0) return;
      const currentTime = Number(animation.currentTime) || 0;
      animation.currentTime = ((currentTime + delta * duration / distance) % duration + duration) % duration;
    };
    window.addEventListener('pointerdown', (event) => {
      const target = event.target;
      if (!target || typeof target.closest !== 'function') return;
      const dragWindow = target.closest('.gforce-gallery-collections-window');
      if (!dragWindow) return;
      if (event.button !== 0 && event.pointerType === 'mouse') return;
      const dragTrack = dragWindow.querySelector('.gforce-gallery-collections');
      const dragAnimation = dragTrack && getGalleryAnimation(dragTrack);
      if (!dragTrack || !dragAnimation) return;
      galleryDragPointer = event.pointerId;
      galleryDragWindow = dragWindow;
      galleryDragTrack = dragTrack;
      galleryDragAnimation = dragAnimation;
      galleryDragStartX = event.clientX;
      galleryDragLastX = event.clientX;
      galleryDragMoved = false;
      galleryDragAnimation.pause();
      galleryDragWindow.classList.add('is-dragging');
    });
    window.addEventListener('pointermove', (event) => {
      if (event.pointerId !== galleryDragPointer) return;
      const delta = event.clientX - galleryDragLastX;
      if (Math.abs(event.clientX - galleryDragStartX) > 5 && !galleryDragMoved) {
        galleryDragMoved = true;
        galleryDragWindow.setPointerCapture(event.pointerId);
      }
      galleryDragLastX = event.clientX;
      seekGalleryBy(delta, galleryDragTrack);
    });
    const finishGalleryDrag = (event) => {
      if (event.pointerId !== galleryDragPointer) return;
      if (galleryDragMoved) suppressGalleryClick = true;
      galleryDragPointer = null;
      galleryDragWindow.classList.remove('is-dragging');
      if (galleryDragWindow.hasPointerCapture(event.pointerId)) {
        galleryDragWindow.releasePointerCapture(event.pointerId);
      }
      galleryDragWindow = null;
      galleryDragTrack = null;
      galleryDragAnimation.play();
      galleryDragAnimation = null;
    };
    window.addEventListener('pointerup', finishGalleryDrag);
    window.addEventListener('pointercancel', finishGalleryDrag);
    window.addEventListener('keydown', (event) => {
      if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
      const target = event.target;
      if (!target || typeof target.closest !== 'function') return;
      const dragWindow = target.closest('.gforce-gallery-collections-window');
      const track = dragWindow && dragWindow.querySelector('.gforce-gallery-collections');
      event.preventDefault();
      seekGalleryBy(event.key === 'ArrowRight' ? -galleryGroups.length * 238 : galleryGroups.length * 238, track);
    });
    window.addEventListener('click', (event) => {
      if (!suppressGalleryClick) return;
      suppressGalleryClick = false;
      const target = event.target;
      if (target && typeof target.closest === 'function' && target.closest('.gforce-gallery-card')) {
        event.preventDefault();
        event.stopImmediatePropagation();
      }
    }, true);

    const storyOverlay = document.createElement('div');
    storyOverlay.className = 'gforce-story-overlay';
    storyOverlay.hidden = true;
    storyOverlay.setAttribute('role', 'dialog');
    storyOverlay.setAttribute('aria-modal', 'true');
    storyOverlay.setAttribute('aria-label', 'Gallery story');
    storyOverlay.innerHTML = '<div class="gforce-story-viewer"><div class="gforce-story-progress" aria-hidden="true"></div><div class="gforce-story-heading"><strong></strong><div class="gforce-story-actions"><button type="button" data-gallery-all>View all</button><button type="button" data-gallery-close aria-label="Close gallery">&times;</button></div></div><img class="gforce-story-image" alt=""><div class="gforce-story-shade"></div><button type="button" class="gforce-story-arrow gforce-story-prev" aria-label="Previous photo">&lsaquo;</button><button type="button" class="gforce-story-arrow gforce-story-next" aria-label="Next photo">&rsaquo;</button><div class="gforce-story-caption"><strong></strong><span></span></div><div class="gforce-story-all" hidden></div></div>';
    document.body.appendChild(storyOverlay);
    const storyViewer = storyOverlay.querySelector('.gforce-story-viewer');
    const storyImage = storyOverlay.querySelector('.gforce-story-image');
    const storyHeading = storyOverlay.querySelector('.gforce-story-heading strong');
    const storyCaption = storyOverlay.querySelector('.gforce-story-caption');
    const storyCaptionTitle = storyCaption.querySelector('strong');
    const storyCaptionText = storyCaption.querySelector('span');
    const storyProgress = storyOverlay.querySelector('.gforce-story-progress');
    const storyAll = storyOverlay.querySelector('.gforce-story-all');
    const storyAllButton = storyOverlay.querySelector('[data-gallery-all]');
    const storyCloseButton = storyOverlay.querySelector('[data-gallery-close]');
    let activeGallery = null;
    let activeStoryIndex = 0;
    let previousFocus = null;
    let storyTimer = 0;
    const reduceStoryMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const renderStory = (index) => {
      window.clearTimeout(storyTimer);
      activeStoryIndex = Math.max(0, Math.min(index, activeGallery.items.length - 1));
      const item = activeGallery.items[activeStoryIndex];
      const image = item.querySelector('img');
      const copy = item.querySelector('.gforce-gallery-copy');
      storyImage.src = image.getAttribute('src');
      storyImage.alt = image.alt;
      storyCaptionTitle.textContent = copy.querySelector('strong').textContent;
      storyCaptionText.textContent = copy.querySelector('span').textContent;
      storyProgress.replaceChildren();
      activeGallery.items.forEach((_, itemIndex) => {
        const segment = document.createElement('span');
        if (itemIndex <= activeStoryIndex) segment.className = 'is-viewed';
        storyProgress.appendChild(segment);
      });
      storyAll.replaceChildren();
      activeGallery.items.forEach((galleryItem, itemIndex) => {
        const thumb = galleryItem.querySelector('img');
        const button = document.createElement('button');
        button.type = 'button';
        button.setAttribute('aria-label', 'View photo ' + (itemIndex + 1));
        const thumbnail = document.createElement('img');
        thumbnail.src = thumb.getAttribute('src');
        thumbnail.alt = '';
        thumbnail.loading = 'lazy';
        button.appendChild(thumbnail);
        button.addEventListener('click', () => {
          storyAll.hidden = true;
          storyImage.hidden = false;
          storyViewer.querySelector('.gforce-story-shade').hidden = false;
          storyProgress.hidden = false;
          storyViewer.querySelectorAll('.gforce-story-arrow,.gforce-story-caption').forEach((el) => { el.hidden = false; });
          storyAllButton.textContent = 'View all';
          renderStory(itemIndex);
        });
        storyAll.appendChild(button);
      });
      storyHeading.textContent = activeGallery.title;
      storyAll.hidden = true;
      storyImage.hidden = false;
      storyViewer.querySelector('.gforce-story-shade').hidden = false;
      storyProgress.hidden = false;
      storyViewer.querySelectorAll('.gforce-story-arrow,.gforce-story-caption').forEach((el) => { el.hidden = false; });
      storyAllButton.textContent = 'View all';
      if (!reduceStoryMotion && activeStoryIndex < activeGallery.items.length - 1) {
        storyTimer = window.setTimeout(() => renderStory(activeStoryIndex + 1), 6000);
      }
    };
    const closeStory = () => {
      window.clearTimeout(storyTimer);
      storyOverlay.hidden = true;
      storyImage.removeAttribute('src');
      document.body.style.overflow = '';
      if (previousFocus) previousFocus.focus();
    };
    document.addEventListener('click', (event) => {
      if (!(event.target instanceof Element)) return;
      const card = event.target.closest('.gforce-gallery-card');
      if (card) {
        const group = galleryGroups[Number(card.dataset.galleryGroup)];
        if (!group) return;
        activeGallery = group;
        previousFocus = card;
        storyOverlay.hidden = false;
        document.body.style.overflow = 'hidden';
        renderStory(0);
        storyCloseButton.focus();
        return;
      }
      if (event.target.closest('[data-gallery-close]')) {
        closeStory();
        return;
      }
      if (event.target === storyOverlay) {
        closeStory();
        return;
      }
      if (event.target.closest('.gforce-story-prev')) {
        renderStory(activeStoryIndex - 1);
        return;
      }
      if (event.target.closest('.gforce-story-next')) {
        renderStory(activeStoryIndex + 1);
        return;
      }
      if (event.target === storyImage) {
        const bounds = storyImage.getBoundingClientRect();
        if (event.clientX - bounds.left < bounds.width / 3) renderStory(activeStoryIndex - 1);
        else renderStory(activeStoryIndex + 1);
        return;
      }
      if (!event.target.closest('[data-gallery-all]')) return;
      const showingAll = storyAll.hidden;
      window.clearTimeout(storyTimer);
      storyAll.hidden = !showingAll;
      storyImage.hidden = showingAll;
      storyViewer.querySelector('.gforce-story-shade').hidden = showingAll;
      storyProgress.hidden = showingAll;
      storyViewer.querySelectorAll('.gforce-story-arrow,.gforce-story-caption').forEach((el) => { el.hidden = showingAll; });
      storyAllButton.textContent = showingAll ? 'Story' : 'View all';
    });
    let touchStartX = 0;
    document.addEventListener('touchstart', (event) => {
      if (!(event.target instanceof Element) || !event.target.closest('.gforce-story-viewer')) return;
      touchStartX = event.changedTouches[0].clientX;
    }, { passive: true });
    document.addEventListener('touchend', (event) => {
      if (!(event.target instanceof Element) || !event.target.closest('.gforce-story-viewer')) return;
      if (!storyAll.hidden) return;
      const distance = event.changedTouches[0].clientX - touchStartX;
      if (Math.abs(distance) > 55) renderStory(activeStoryIndex + (distance < 0 ? 1 : -1));
    }, { passive: true });
    document.addEventListener('keydown', (event) => {
      if (storyOverlay.hidden) return;
      if (event.key === 'Escape') closeStory();
      else if (event.key === 'ArrowLeft' && storyAll.hidden) renderStory(activeStoryIndex - 1);
      else if (event.key === 'ArrowRight' && storyAll.hidden) renderStory(activeStoryIndex + 1);
    });

  }
  initGallery();
})();
