(() => {
  'use strict';

  const MS_DAY = 86400000;
  const SERVICE_RATE = 0.14;
  const CLEANING_RATE = 0.4;
  const DEFAULT_GUESTS = { adults: 2, children: 0, infants: 0 };
  const GUEST_LIMITS = {
    adults: { min: 0, max: 16 },
    children: { min: 0, max: 10 },
    infants: { min: 0, max: 5 },
  };
  const WEEKDAYS = ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'];
  const REDUCED_MOTION = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const mqMobile = window.matchMedia('(max-width: 900px)');

  const currency = (n) => `₹${Math.round(n).toLocaleString('en-IN')}`;
  const escapeHtml = (str) => String(str).replace(/[&<>"']/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
  const getArea = (id) => AREAS.find((a) => a.id === id) || AREAS[0];
  const areaLabel = (area) => (area.kind === 'destination' && area.name !== area.sub ? `${area.name}, ${area.sub}` : area.name);

  /* ---------- Dates ---------- */
  const fmtMonth = new Intl.DateTimeFormat('en-GB', { month: 'long', year: 'numeric' });
  const fmtDayMonth = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short' });
  const fmtMedium = new Intl.DateTimeFormat('en-GB', { weekday: 'short', day: 'numeric', month: 'short' });
  const fmtLong = new Intl.DateTimeFormat('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });

  function startOfDay(d) { return new Date(d.getFullYear(), d.getMonth(), d.getDate()); }
  function today() { return startOfDay(new Date()); }
  function isoFor(d) {
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  }
  function fromISO(s) {
    const [y, m, d] = s.split('-').map(Number);
    return new Date(y, m - 1, d);
  }
  function monthStart(d) { return new Date(d.getFullYear(), d.getMonth(), 1); }
  function addMonths(d, n) { return new Date(d.getFullYear(), d.getMonth() + n, 1); }
  function nightsBetween(a, b) { return Math.round((fromISO(b) - fromISO(a)) / MS_DAY); }

  /* ---------- State ---------- */
  const state = {
    areaId: 'all',
    checkIn: null,
    checkOut: null,
    guests: { ...DEFAULT_GUESTS },
    category: 'All',
    sort: 'recommended',
    mapOpen: false,
    selectedId: null,
    openPopover: null,
    calStart: null,
    hoverDate: null,
    lastView: { ...INDIA_BOUNDS },
    hiddenCount: 0,
  };

  /* ---------- Map state ---------- */
  let map = null;
  let markerLayer = null;
  const markers = new Map();
  let suppressViewportUntil = 0;
  let pendingFit = null;
  let userMapIntent = false;
  let toastTimer = null;
  let nudgeTimer = null;
  let lastWinWidth = window.innerWidth;

  /* ---------- DOM ---------- */
  const el = {};
  function cacheDom() {
    const byId = (id) => document.getElementById(id);
    el.header = byId('siteHeader');
    el.logoBtn = byId('logoBtn');
    el.searchPill = byId('searchPill');
    el.backdrop = byId('popoverBackdrop');
    el.popovers = {
      where: byId('popover-where'),
      when: byId('popover-when'),
      who: byId('popover-who'),
    };
    el.segments = {};
    document.querySelectorAll('.seg').forEach((btn) => { el.segments[btn.dataset.popover] = btn; });
    el.areaInput = byId('areaInput');
    el.areaList = byId('areaList');
    el.calTitle = byId('calTitle');
    el.calSub = byId('calSub');
    el.calSummary = byId('calSummary');
    el.calPrev = byId('calPrev');
    el.calNext = byId('calNext');
    el.calendarMonths = byId('calendarMonths');
    el.clearDates = byId('clearDates');
    el.calDone = byId('calDone');
    el.whoPopover = byId('popover-who');
    el.whoSummary = byId('whoSummary');
    el.guestCounts = {
      adults: byId('count-adults'),
      children: byId('count-children'),
      infants: byId('count-infants'),
    };
    el.clearGuests = byId('clearGuests');
    el.whoDone = byId('whoDone');
    el.exploreView = byId('exploreView');
    el.categoryBar = byId('categoryBar');
    el.listPanel = byId('listPanel');
    el.listHead = byId('listHead');
    el.resultsTitle = byId('resultsTitle');
    el.resultsMeta = byId('resultsMeta');
    el.priceNote = byId('priceNote');
    el.sortSelect = byId('sortSelect');
    el.cardsGrid = byId('cardsGrid');
    el.emptyState = byId('emptyState');
    el.listFootnote = byId('listFootnote');
    el.mapPanel = byId('mapPanel');
    el.map = byId('map');
    el.mapResetBtn = byId('mapResetBtn');
    el.mapToast = byId('mapToast');
    el.mapLoading = byId('mapLoading');
    el.mapToggleBtn = byId('mapToggleBtn');
    el.mapToggleIcon = byId('mapToggleIcon');
    el.mapToggleLabel = byId('mapToggleLabel');
  }

  function syncHeaderHeight() {
    if (!el.header) return;
    document.documentElement.style.setProperty('--header-h', `${Math.round(el.header.getBoundingClientRect().height)}px`);
  }

  /* ---------- Pricing ---------- */
  function getNights() {
    return state.checkIn && state.checkOut ? nightsBetween(state.checkIn, state.checkOut) : 0;
  }
  function stayPricing(stay) {
    const nights = getNights();
    if (!nights) {
      return { nights: 0, nightly: stay.price, subtotal: 0, cleaning: 0, service: 0, total: stay.price, hasDates: false };
    }
    const subtotal = stay.price * nights;
    const cleaning = Math.round(stay.price * CLEANING_RATE);
    const service = Math.round(subtotal * SERVICE_RATE);
    return { nights, nightly: stay.price, subtotal, cleaning, service, total: subtotal + cleaning + service, hasDates: true };
  }
  function priceLabel(stay) {
    const p = stayPricing(stay);
    return currency(p.hasDates ? p.total : p.nightly);
  }

  /* ---------- Summaries ---------- */
  function guestsText() {
    const total = state.guests.adults + state.guests.children;
    const parts = [];
    if (total > 0) parts.push(`${total} guest${total === 1 ? '' : 's'}`);
    if (state.guests.infants > 0) parts.push(`${state.guests.infants} infant${state.guests.infants === 1 ? '' : 's'}`);
    return parts.join(', ');
  }
  function datePillText() {
    if (state.checkIn && state.checkOut) {
      return `${fmtDayMonth.format(fromISO(state.checkIn))} – ${fmtDayMonth.format(fromISO(state.checkOut))}`;
    }
    if (state.checkIn) return `${fmtDayMonth.format(fromISO(state.checkIn))} – …`;
    return '';
  }
  function setSegmentValue(name, value, placeholder) {
    const btn = el.segments[name];
    const val = btn.querySelector('.seg-value');
    const has = Boolean(value);
    val.textContent = has ? value : placeholder;
    val.classList.toggle('has-value', has);
    btn.classList.toggle('is-set', has);
  }
  function updateSearchPill() {
    const area = state.areaId ? getArea(state.areaId) : null;
    setSegmentValue('where', area ? areaLabel(area) : 'Map area', 'Search areas');
    setSegmentValue('when', datePillText(), 'Add dates');
    setSegmentValue('who', guestsText(), 'Add guests');
  }
  function nudgePill() {
    el.searchPill.classList.remove('needs-attention');
    void el.searchPill.offsetWidth;
    el.searchPill.classList.add('needs-attention');
    clearTimeout(nudgeTimer);
    nudgeTimer = setTimeout(() => el.searchPill.classList.remove('needs-attention'), 1600);
  }

  /* ---------- Popovers ---------- */
  function openPopover(name, { force = false } = {}) {
    if (state.openPopover === name && !force) {
      closePopover();
      return;
    }
    state.openPopover = name;
    Object.entries(el.popovers).forEach(([key, panel]) => { panel.hidden = key !== name; });
    el.backdrop.hidden = false;
    Object.entries(el.segments).forEach(([key, btn]) => {
      const open = key === name;
      btn.classList.toggle('is-open', open);
      btn.setAttribute('aria-expanded', String(open));
    });
    if (name === 'where') {
      el.areaInput.value = '';
      renderAreaList('');
      setTimeout(() => { if (state.openPopover === 'where') el.areaInput.focus(); }, 30);
    }
    if (name === 'when') { ensureCalStart(); renderCalendar(); }
    if (name === 'who') renderGuests();
  }
  function closePopover({ returnFocus = false } = {}) {
    const prev = state.openPopover;
    if (!prev) return;
    state.openPopover = null;
    Object.values(el.popovers).forEach((panel) => { panel.hidden = true; });
    el.backdrop.hidden = true;
    Object.values(el.segments).forEach((btn) => {
      btn.classList.remove('is-open');
      btn.setAttribute('aria-expanded', 'false');
    });
    if (returnFocus && el.segments[prev]) el.segments[prev].focus();
  }

  /* ---------- Area search ---------- */
  function highlightMatch(text, q) {
    const idx = q ? text.toLowerCase().indexOf(q) : -1;
    if (idx < 0) return escapeHtml(text);
    return `${escapeHtml(text.slice(0, idx))}<mark>${escapeHtml(text.slice(idx, idx + q.length))}</mark>${escapeHtml(text.slice(idx + q.length))}`;
  }
  function areaMatches(area, q) {
    if (area.name.toLowerCase().includes(q) || area.sub.toLowerCase().includes(q)) return true;
    if (area.kind === 'region') {
      return area.stays.some((s) => s.destination.toLowerCase().includes(q) || s.state.toLowerCase().includes(q));
    }
    return false;
  }
  function renderAreaList(query = '') {
    const q = query.trim().toLowerCase();
    let items;
    if (!q) {
      items = AREAS.filter((a) => a.kind === 'region');
    } else {
      const score = (a) => {
        const n = a.name.toLowerCase();
        if (n === q) return 0;
        if (n.startsWith(q)) return 1;
        if (n.includes(q)) return 2;
        if (a.sub.toLowerCase().includes(q)) return 3;
        return 4;
      };
      const dests = AREAS.filter((a) => a.kind === 'destination' && areaMatches(a, q)).sort((a, b) => score(a) - score(b) || a.name.localeCompare(b.name));
      const regions = AREAS.filter((a) => a.kind === 'region' && (a.name.toLowerCase().includes(q) || areaMatches(a, q))).sort((a, b) => score(a) - score(b));
      items = [...dests, ...regions];
    }
    if (!items.length) {
      el.areaList.innerHTML = `<div class="area-empty">
        <p>No area matches <strong>“${escapeHtml(query.trim())}”</strong>. Try Goa, Munnar, Kerala or Rajasthan.</p>
        <button type="button" class="btn-dark btn-small" data-area="all">Show all India</button>
      </div>`;
      return;
    }
    el.areaList.innerHTML = items.map((area) => {
      const min = Math.min(...area.stays.map((s) => s.price));
      const selected = state.areaId === area.id;
      const meta = `${area.sub} · ${area.stays.length} stay${area.stays.length === 1 ? '' : 's'} · from ${currency(min)} / night`;
      return `<button type="button" class="city-option${selected ? ' is-selected' : ''}" data-area="${area.id}" aria-pressed="${selected}">
        <img src="${area.image}" alt="" loading="lazy">
        <span class="city-text">
          <strong>${highlightMatch(area.name, q)}</strong>
          <span class="city-meta">${highlightMatch(meta, q)}</span>
        </span>
        <svg class="city-arrow" viewBox="0 0 24 24" aria-hidden="true"><use href="#icon-chevron-right"></use></svg>
      </button>`;
    }).join('');
  }

  function pickArea(areaId) {
    const area = getArea(areaId);
    goToArea(area.id);
    if (state.checkIn && state.checkOut) closePopover();
    else openPopover('when', { force: true });
  }

  /* ---------- Calendar ---------- */
  function ensureCalStart() {
    const min = monthStart(today());
    let base = monthStart(state.checkIn ? fromISO(state.checkIn) : today());
    if (base < min) base = min;
    state.calStart = base;
    state.hoverDate = null;
  }
  function monthHTML(first) {
    const year = first.getFullYear();
    const month = first.getMonth();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const offset = (new Date(year, month, 1).getDay() + 6) % 7;
    const todayIso = isoFor(today());
    let cells = '';
    for (let i = 0; i < offset; i += 1) cells += '<span class="cal-empty" aria-hidden="true"></span>';
    for (let d = 1; d <= daysInMonth; d += 1) {
      const dayIso = isoFor(new Date(year, month, d));
      const disabled = dayIso < todayIso;
      cells += `<button type="button" class="cal-day" data-date="${dayIso}"${disabled ? ' disabled' : ''} aria-label="${escapeHtml(fmtLong.format(fromISO(dayIso)))}"${dayIso === todayIso ? ' aria-current="date"' : ''}><span>${d}</span></button>`;
    }
    return `<div class="cal-month">
      <h3 class="cal-month-title">${escapeHtml(fmtMonth.format(first))}</h3>
      <div class="cal-weekdays">${WEEKDAYS.map((day) => `<span>${day}</span>`).join('')}</div>
      <div class="cal-days">${cells}</div>
    </div>`;
  }
  function renderCalendar() {
    const minMonth = monthStart(today());
    let start = state.calStart || minMonth;
    if (start < minMonth) start = minMonth;
    state.calStart = start;
    el.calendarMonths.innerHTML = [start, addMonths(start, 1)].map(monthHTML).join('');
    el.calPrev.disabled = start.getTime() <= minMonth.getTime();
    updateCalendarRange();
    updateCalHeader();
  }
  function updateCalendarRange() {
    const start = state.checkIn;
    const previewing = Boolean(start && !state.checkOut && state.hoverDate && state.hoverDate > start);
    const rawEnd = state.checkOut || (previewing ? state.hoverDate : null);
    const hasRange = Boolean(start && rawEnd && rawEnd > start && (previewing || state.checkOut));
    const todayIso = isoFor(today());
    el.calendarMonths.classList.toggle('is-previewing', previewing);
    el.calendarMonths.querySelectorAll('.cal-day').forEach((btn) => {
      const d = btn.dataset.date;
      btn.classList.remove('is-start', 'is-end', 'is-in-range', 'is-preview', 'is-preview-end', 'has-range', 'is-today');
      let pressed = false;
      if (hasRange && d >= start && d <= rawEnd) {
        if (d === start) {
          btn.classList.add('is-start', 'has-range');
          pressed = !previewing;
        } else if (d === rawEnd) {
          btn.classList.add(previewing ? 'is-preview-end' : 'is-end', 'has-range');
          pressed = !previewing;
        } else {
          btn.classList.add(previewing ? 'is-preview' : 'is-in-range');
        }
      } else if (start && d === start) {
        btn.classList.add('is-start');
        pressed = true;
      }
      if (d === todayIso) btn.classList.add('is-today');
      btn.setAttribute('aria-pressed', String(pressed));
    });
  }
  function updateCalHeader() {
    if (!state.checkIn) {
      el.calTitle.textContent = 'Select check-in date';
      el.calSub.textContent = 'Pick your check-in, then your check-out.';
      el.calSummary.textContent = '';
    } else if (!state.checkOut) {
      el.calTitle.textContent = 'Select check-out date';
      el.calSub.textContent = `Check-in ${fmtMedium.format(fromISO(state.checkIn))} · 1 night minimum`;
      el.calSummary.textContent = `${fmtDayMonth.format(fromISO(state.checkIn))} – select checkout`;
    } else {
      const nights = getNights();
      el.calTitle.textContent = 'Your stay';
      el.calSub.textContent = `${fmtMedium.format(fromISO(state.checkIn))} – ${fmtMedium.format(fromISO(state.checkOut))}`;
      el.calSummary.textContent = `${nights} night${nights === 1 ? '' : 's'} · ${datePillText()}`;
    }
  }
  function changeMonth(dir) {
    if (!state.calStart) return;
    const next = addMonths(state.calStart, dir);
    if (next < monthStart(today())) return;
    state.calStart = next;
    state.hoverDate = null;
    renderCalendar();
  }
  function onDayClick(isoStr) {
    if (!isoStr || isoStr < isoFor(today())) return;
    if (!state.checkIn || (state.checkIn && state.checkOut) || isoStr <= state.checkIn) {
      state.checkIn = isoStr;
      state.checkOut = null;
      state.hoverDate = null;
      updateSearchPill();
      renderCalendar();
      return;
    }
    state.checkOut = isoStr;
    state.hoverDate = null;
    updateSearchPill();
    closePopover();
    updateFromViewport();
  }
  function clearDates() {
    state.checkIn = null;
    state.checkOut = null;
    state.hoverDate = null;
    updateSearchPill();
    renderCalendar();
    updateFromViewport();
  }

  /* ---------- Guests ---------- */
  function renderGuests() {
    Object.keys(GUEST_LIMITS).forEach((type) => {
      const count = state.guests[type];
      const lim = GUEST_LIMITS[type];
      el.guestCounts[type].textContent = String(count);
      el.whoPopover.querySelectorAll(`[data-step="${type}"]`).forEach((btn) => {
        const delta = Number(btn.dataset.delta);
        btn.disabled = delta < 0 ? count <= lim.min : count >= lim.max;
      });
    });
    el.whoSummary.textContent = guestsText() || 'No guests';
  }
  function stepGuest(type, delta) {
    const lim = GUEST_LIMITS[type];
    if (!lim) return;
    state.guests[type] = Math.min(lim.max, Math.max(lim.min, state.guests[type] + delta));
    updateSearchPill();
    renderGuests();
    el.listPanel.scrollTop = 0;
    updateFromViewport();
  }
  function clearGuests() {
    state.guests = { adults: 0, children: 0, infants: 0 };
    updateSearchPill();
    renderGuests();
    el.listPanel.scrollTop = 0;
    updateFromViewport();
  }

  /* ---------- Filters and sorting ---------- */
  function passesFilters(stay) {
    if (state.category !== 'All' && stay.tag !== state.category) return false;
    const total = state.guests.adults + state.guests.children;
    if (total > 0 && stay.guests < total) return false;
    return true;
  }
  function recommendedScore(stay) {
    return stay.rating * Math.log10(stay.reviews + 10);
  }
  function sortedStays(list) {
    const arr = list.slice();
    if (state.sort === 'price-asc') arr.sort((a, b) => stayPricing(a).total - stayPricing(b).total || b.rating - a.rating);
    else if (state.sort === 'price-desc') arr.sort((a, b) => stayPricing(b).total - stayPricing(a).total || b.rating - a.rating);
    else if (state.sort === 'rating') arr.sort((a, b) => b.rating - a.rating || b.reviews - a.reviews);
    else arr.sort((a, b) => recommendedScore(b) - recommendedScore(a) || b.reviews - a.reviews);
    return arr;
  }
  function renderCategories() {
    el.categoryBar.innerHTML = CATEGORIES.map((cat) => {
      const active = state.category === cat.id;
      return `<button type="button" class="cat-chip${active ? ' is-active' : ''}" data-category="${escapeHtml(cat.id)}" aria-pressed="${active}">
        <svg viewBox="0 0 24 24" aria-hidden="true"><use href="#icon-${cat.icon}"></use></svg>
        <span>${escapeHtml(cat.label)}</span>
      </button>`;
    }).join('');
  }

  /* ---------- Pins inside the current screen ---------- */
  function insideBounds(stay, b) {
    return stay.lat <= b.north && stay.lat >= b.south && stay.lng <= b.east && stay.lng >= b.west;
  }
  function pinWidth(label) {
    return Math.max(48, label.length * 7.5 + 20);
  }
  function placeStays(stays, project, width, height) {
    const placed = [];
    // Keep pins clear of the map controls: reset button (top-left) and zoom buttons (bottom-right).
    const blockers = [
      { left: -2000, right: 136, top: -2000, bottom: 56 },
      { left: width - 62, right: width + 2000, top: height - 122, bottom: height + 2000 },
    ];
    const rects = blockers.slice();
    for (const stay of stays) {
      const pt = project([stay.lat, stay.lng]);
      const label = priceLabel(stay);
      const w = pinWidth(label);
      const rect = { left: pt.x - w / 2 - 3, right: pt.x + w / 2 + 3, top: pt.y - 40, bottom: pt.y + 6 };
      if (rect.left < 4 || rect.right > width - 4 || rect.top < 4 || rect.bottom > height - 4) continue;
      const collides = rects.some((r) => !(rect.right < r.left || rect.left > r.right || rect.bottom < r.top || rect.top > r.bottom));
      if (collides) continue;
      rects.push(rect);
      placed.push({ stay, point: pt });
    }
    return placed;
  }

  function virtualFrame(bounds) {
    const width = 390;
    const height = 680;
    const center = [(bounds.south + bounds.north) / 2, (bounds.west + bounds.east) / 2];
    let zoom = 4;
    for (let z = 4; z <= 11; z += 1) {
      const nw = map.project([bounds.north, bounds.west], z);
      const se = map.project([bounds.south, bounds.east], z);
      if (Math.abs(se.x - nw.x) <= width - 70 && Math.abs(se.y - nw.y) <= height - 130) zoom = z;
      else break;
    }
    const origin = map.project(center, zoom).subtract([width / 2, height / 2]);
    const project = (latlng) => map.project(latlng, zoom).subtract(origin);
    return { project, width, height, center, zoom };
  }

  function isRealMapVisible() {
    if (!map) return false;
    if (mqMobile.matches && !state.mapOpen) return false;
    const rect = el.map.getBoundingClientRect();
    return rect.width > 0 && rect.height > 0;
  }

  function cardHTML(stay) {
    const p = stayPricing(stay);
    const priceLine = p.hasDates
      ? `<strong>${currency(p.total)}</strong> <span class="price-unit">total · ${p.nights} night${p.nights === 1 ? '' : 's'}</span>`
      : `<strong>${currency(p.nightly)}</strong> <span class="price-unit">/ night</span>`;
    const badge = stay.rating >= 4.9 ? '<span class="badge">Guest favourite</span>' : '';
    return `<article class="stay-card" data-id="${stay.id}">
      <div class="card-media">
        <img class="card-img" src="${stay.image}" alt="${escapeHtml(stay.title)}" loading="lazy">
        ${badge}
      </div>
      <div class="card-info">
        <div class="card-loc">
          <span class="card-area">${escapeHtml(stay.area)}, ${escapeHtml(stay.destination)}</span>
          <span class="card-rating"><svg viewBox="0 0 24 24" aria-hidden="true"><use href="#icon-star"></use></svg>${stay.rating.toFixed(2)} <span class="review-count">(${stay.reviews})</span></span>
        </div>
        <h3 class="card-title">${escapeHtml(stay.title)}</h3>
        <p class="card-meta">${stay.guests} guests · ${stay.beds} bedroom${stay.beds === 1 ? '' : 's'} · ${stay.baths} bath${stay.baths === 1 ? '' : 's'}</p>
        <p class="card-price">${priceLine}</p>
      </div>
      <button type="button" class="card-hit" data-action="open" data-id="${stay.id}" aria-label="Show ${escapeHtml(stay.title)} on the map"></button>
    </article>`;
  }

  function renderResultsHead(visible, hiddenCount, isVirtual) {
    const area = state.areaId ? getArea(state.areaId) : null;
    if (area) el.resultsTitle.textContent = area.id === 'all' ? 'Stays across India' : `Stays in ${area.name}`;
    else el.resultsTitle.textContent = 'Stays in this area';

    const count = visible.length;
    const parts = [`<strong>${count} stay${count === 1 ? '' : 's'}</strong>`];
    parts.push('in view');
    if (state.checkIn && state.checkOut) parts.push(escapeHtml(datePillText()));
    const guests = guestsText();
    if (guests) parts.push(escapeHtml(guests));
    el.resultsMeta.innerHTML = parts.join('<span class="meta-dot" aria-hidden="true">·</span>');

    const nights = getNights();
    let note = nights
      ? `Totals include cleaning and a ${Math.round(SERVICE_RATE * 100)}% service fee, before taxes.`
      : 'Prices are per night in ₹. Select dates to see totals.';
    if (hiddenCount > 0 && count > 0) {
      const more = `${hiddenCount} more stay${hiddenCount === 1 ? '' : 's'}`;
      note += isVirtual
        ? ` Open the map and zoom in to see ${more}.`
        : ` Zoom in to see ${more} in this view.`;
    }
    el.priceNote.textContent = note;
    el.listFootnote.textContent = nights
      ? 'Prices update with your dates. Move or zoom the map to load stays in the new area.'
      : 'Move or zoom the map to load stays and prices in the new area.';
    el.listFootnote.hidden = count === 0;
  }

  function renderEmptyState(allInViewCount, filteredCount) {
    if (el.cardsGrid.children.length > 0) {
      el.emptyState.hidden = true;
      el.emptyState.innerHTML = '';
      return;
    }
    let copy;
    if (allInViewCount > 0 || filteredCount > 0) {
      copy = {
        title: 'No stays match these filters',
        text: 'Try another category, add fewer guests, or clear the filters to see the stays in this map area.',
        button: 'Clear filters',
        action: 'clear-filters',
      };
    } else {
      copy = {
        title: 'No stays in this view',
        text: 'Move the map to another part of India to load its stays, or go back to the full country view.',
        button: 'Show all India',
        action: 'show-india',
      };
    }
    el.emptyState.innerHTML = `<div class="empty-icon"><svg viewBox="0 0 24 24" aria-hidden="true"><use href="#icon-pin"></use></svg></div>
      <h2>${escapeHtml(copy.title)}</h2>
      <p>${escapeHtml(copy.text)}</p>
      <button type="button" class="btn-dark" data-empty-action="${copy.action}">${escapeHtml(copy.button)}</button>`;
    el.emptyState.hidden = false;
  }

  function clearSelection({ closePopups = true } = {}) {
    const oldId = state.selectedId;
    state.selectedId = null;
    if (closePopups && markerLayer) markerLayer.eachLayer((layer) => { if (layer.closePopup) layer.closePopup(); });
    if (oldId) clearSelectionVisual(oldId);
    el.cardsGrid.querySelectorAll('.stay-card').forEach((card) => card.classList.remove('is-selected', 'is-hovered'));
  }

  /* ---------- Main viewport update ---------- */
  function updateFromViewport({ showToast = false } = {}) {
    if (!map) return;
    const real = isRealMapVisible();
    let bounds;
    let project;
    let width;
    let height;

    if (real) {
      const b = map.getBounds();
      bounds = { south: b.getSouth(), north: b.getNorth(), west: b.getWest(), east: b.getEast() };
      state.lastView = bounds;
      const size = map.getSize();
      width = size.x;
      height = size.y;
      project = (latlng) => map.latLngToContainerPoint(latlng);
    } else {
      bounds = state.areaId ? getArea(state.areaId).bounds : (state.lastView || INDIA_BOUNDS);
      state.lastView = bounds;
      const frame = virtualFrame(bounds);
      project = frame.project;
      width = frame.width;
      height = frame.height;
    }

    const allInView = STAYS.filter((s) => insideBounds(s, bounds));
    const filtered = allInView.filter(passesFilters);
    const ordered = sortedStays(filtered);
    const placed = placeStays(ordered, project, width, height);
    const placedStays = placed.map((p) => p.stay);
    const hiddenCount = filtered.length - placedStays.length;
    state.hiddenCount = hiddenCount;

    clearSelection({ closePopups: true });
    renderResultsHead(placedStays, hiddenCount, !real);
    el.cardsGrid.innerHTML = placedStays.map(cardHTML).join('');
    el.cardsGrid.hidden = placedStays.length === 0;
    renderEmptyState(allInView.length, filtered.length);
    updateMarkers(placed);

    if (showToast) {
      let text;
      if (placedStays.length > 0) text = `${placedStays.length} stay${placedStays.length === 1 ? '' : 's'} in this area`;
      else if (allInView.length > 0 && filtered.length === 0) text = 'No stays match your filters here';
      else text = 'No stays in this area';
      showMapToast(text);
    }
  }

  /* ---------- Leaflet map ---------- */
  function initMap() {
    if (typeof L === 'undefined') {
      el.map.innerHTML = '<div class="map-fallback">The map could not load. Please check your connection and reload.</div>';
      return;
    }
    map = L.map(el.map, {
      zoomControl: false,
      attributionControl: true,
      minZoom: 3,
      maxZoom: 18,
      zoomSnap: 0.25,
      zoomDelta: 0.75,
      worldCopyJump: true,
      closePopupOnClick: true,
      zoomAnimation: !REDUCED_MOTION,
    });
    map.setView([22.6, 80.5], 5, { animate: false });
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a> contributors',
      maxZoom: 19,
    }).addTo(map);
    L.control.zoom({ position: 'bottomright' }).addTo(map);
    markerLayer = L.layerGroup().addTo(map);

    map.on('movestart', () => {
      el.mapToast.hidden = true;
      if (Date.now() < suppressViewportUntil) return;
      if (mqMobile.matches && !state.mapOpen) return;
      el.mapLoading.hidden = false;
    });
    map.on('dragstart', () => { userMapIntent = true; });
    map.on('moveend', () => {
      el.mapLoading.hidden = true;
      if (!userMapIntent) return;
      userMapIntent = false;
      if (mqMobile.matches && !state.mapOpen) return;
      state.areaId = null;
      updateSearchPill();
      el.listPanel.scrollTop = 0;
      updateFromViewport({ showToast: true });
    });

    // Mark moves that come from a person: drag, wheel, double-click, keyboard, pinch, box zoom or zoom buttons.
    el.map.addEventListener('wheel', () => { userMapIntent = true; }, { passive: true });
    el.map.addEventListener('dblclick', (e) => { if (!e.target.closest('.price-pin')) userMapIntent = true; });
    el.map.addEventListener('keydown', (e) => {
      if (['+', '-', '=', '_', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.key)) userMapIntent = true;
    });
    el.map.addEventListener('touchstart', (e) => {
      if (!e.target.closest('.price-pin, .leaflet-popup, .leaflet-control-zoom')) userMapIntent = true;
    }, { passive: true });
    el.map.addEventListener('mousedown', (e) => {
      if (e.shiftKey && !e.target.closest('.price-pin, .leaflet-popup, .leaflet-control-zoom')) userMapIntent = true;
    });
    el.map.addEventListener('click', (e) => {
      if (e.target.closest('.leaflet-control-zoom a, .leaflet-control-zoom button')) userMapIntent = true;
    });
  }

  function fitAreaOnMap(area) {
    if (!map || !isRealMapVisible()) return false;
    suppressViewportUntil = Date.now() + 900;
    el.mapLoading.hidden = true;
    el.mapToast.hidden = true;
    const isAll = area.id === 'all';
    const bounds = L.latLngBounds([area.bounds.south, area.bounds.west], [area.bounds.north, area.bounds.east]);
    map.fitBounds(bounds, {
      paddingTopLeft: L.point(isAll ? 46 : 58, isAll ? 52 : 62),
      paddingBottomRight: L.point(isAll ? 24 : 52, isAll ? 24 : 48),
      maxZoom: area.maxZoom,
      animate: false,
    });
    return true;
  }

  function goToArea(areaId) {
    const area = getArea(areaId);
    state.areaId = area.id;
    state.selectedId = null;
    updateSearchPill();
    el.listPanel.scrollTop = 0;
    if (!map) return;
    if (fitAreaOnMap(area)) {
      pendingFit = null;
      updateFromViewport();
    } else {
      pendingFit = area.id;
      updateFromViewport();
    }
  }

  function showMapToast(text) {
    clearTimeout(toastTimer);
    el.mapToast.textContent = text;
    el.mapToast.hidden = false;
    toastTimer = setTimeout(() => { el.mapToast.hidden = true; }, 2100);
  }

  function popupHTML(stay) {
    const p = stayPricing(stay);
    const badge = stay.rating >= 4.9 ? '<span class="popup-badge">Guest favourite</span>' : '';
    const priceLine = p.hasDates
      ? `<strong>${currency(p.total)} total</strong> <span>· ${p.nights} night${p.nights === 1 ? '' : 's'}</span>`
      : `<strong>${currency(p.nightly)}</strong> <span>/ night</span>`;
    const note = p.hasDates
      ? `${currency(p.nightly)} × ${p.nights} nights + fees, before taxes`
      : 'before taxes and fees';
    return `<div class="map-popup">
      <div class="map-popup-media">
        <img src="${stay.image}" alt="${escapeHtml(stay.title)}">
        ${badge}
      </div>
      <div class="map-popup-body">
        <h3>${escapeHtml(stay.title)}</h3>
        <p class="map-popup-loc">${escapeHtml(stay.area)}, ${escapeHtml(stay.destination)} · <span class="popup-star">★ ${stay.rating.toFixed(2)}</span> (${stay.reviews})</p>
        <p class="map-popup-price">${priceLine}</p>
        <p class="map-popup-note">${note}</p>
        <button type="button" class="popup-link" data-popup-card="${stay.id}">Show stay in list</button>
      </div>
    </div>`;
  }

  function addMarker({ stay }) {
    const label = priceLabel(stay);
    const p = stayPricing(stay);
    const icon = L.divIcon({
      className: 'price-marker-wrap',
      html: `<button type="button" class="price-pin" data-id="${stay.id}" aria-label="${escapeHtml(stay.title)}, ${escapeHtml(stay.destination)}: ${label} ${p.hasDates ? 'total' : 'per night'}">${label}</button>`,
      iconSize: [0, 0],
      iconAnchor: [0, 0],
    });
    const marker = L.marker([stay.lat, stay.lng], {
      icon,
      keyboard: false,
      riseOnHover: true,
      title: stay.title,
    });
    marker.on('click', () => selectStay(stay.id, 'pin'));
    marker.on('mouseover', () => setHighlight(stay.id, true));
    marker.on('mouseout', () => setHighlight(stay.id, false));
    marker.on('popupclose', () => {
      if (state.selectedId === stay.id) {
        state.selectedId = null;
        clearSelectionVisual(stay.id);
      }
    });
    marker.addTo(markerLayer);
    markers.set(stay.id, { marker, stay });
  }

  function updateMarkers(placed) {
    markers.clear();
    if (!markerLayer) return;
    markerLayer.clearLayers();
    placed.forEach(addMarker);
  }

  function pinElement(id) {
    const entry = markers.get(id);
    if (!entry) return null;
    const root = entry.marker.getElement();
    return root ? root.querySelector('.price-pin') : null;
  }
  function setHighlight(id, on) {
    const card = el.cardsGrid.querySelector(`.stay-card[data-id="${id}"]`);
    if (card) card.classList.toggle('is-hovered', on);
    const pin = pinElement(id);
    if (pin) pin.classList.toggle('is-hovered', on);
  }
  function clearSelectionVisual(id) {
    const pin = pinElement(id);
    if (pin) pin.classList.remove('is-active');
    const entry = markers.get(id);
    if (entry) entry.marker.setZIndexOffset(0);
    const card = el.cardsGrid.querySelector(`.stay-card[data-id="${id}"]`);
    if (card) card.classList.remove('is-selected');
  }
  function scrollCardIntoView(id) {
    const card = el.cardsGrid.querySelector(`.stay-card[data-id="${id}"]`);
    if (!card) return;
    const panelRect = el.listPanel.getBoundingClientRect();
    const cardRect = card.getBoundingClientRect();
    if (cardRect.top < panelRect.top + 12 || cardRect.bottom > panelRect.bottom - 12) {
      el.listPanel.scrollBy({
        top: cardRect.top - panelRect.top - 24,
        behavior: REDUCED_MOTION ? 'auto' : 'smooth',
      });
    }
  }
  function popupOptions() {
    return {
      className: 'stay-popup',
      maxWidth: 258,
      minWidth: 258,
      autoPan: true,
      autoPanPaddingTopLeft: L.point(20, 64),
      autoPanPaddingBottomRight: L.point(20, 24),
      offset: [0, -10],
      closeButton: true,
    };
  }
  function openStayPopup(entry) {
    const stay = entry.stay;
    entry.marker.unbindPopup();
    entry.marker.bindPopup(popupHTML(stay), popupOptions());
    entry.marker.openPopup();
    const popupEl = entry.marker.getPopup()?.getElement();
    popupEl?.querySelector('[data-popup-card]')?.addEventListener('click', () => showStayInList(stay.id));
  }
  function focusMapOnStay(stay) {
    if (!map) return;
    suppressViewportUntil = Math.max(suppressViewportUntil, Date.now() + 1600);
    const zoom = map.getZoom();
    const offsetPx = map.getSize().y < 560 ? 46 : 78;
    const target = map.unproject(map.project([stay.lat, stay.lng], zoom).subtract([0, offsetPx]), zoom);
    map.panTo(target, { animate: !REDUCED_MOTION, duration: 0.4 });
  }
  function selectStay(id, source) {
    const entry = markers.get(id);
    if (!entry || !map) return;
    const stay = entry.stay;

    if (state.selectedId === id) {
      if (source === 'pin') {
        entry.marker.closePopup();
        return;
      }
      if (!entry.marker.isPopupOpen()) openStayPopup(entry);
      focusMapOnStay(stay);
      return;
    }

    if (state.selectedId) {
      const old = markers.get(state.selectedId);
      if (old) old.marker.closePopup();
      clearSelectionVisual(state.selectedId);
    }

    state.selectedId = id;
    markers.forEach(({ marker }, mid) => {
      const pin = pinElement(mid);
      const active = mid === id;
      if (pin) pin.classList.toggle('is-active', active);
      marker.setZIndexOffset(active ? 1400 : 0);
    });
    const card = el.cardsGrid.querySelector(`.stay-card[data-id="${id}"]`);
    if (card) card.classList.add('is-selected');

    suppressViewportUntil = Date.now() + 1600;
    el.mapLoading.hidden = true;
    el.mapToast.hidden = true;
    openStayPopup(entry);

    if (source === 'card') {
      focusMapOnStay(stay);
    } else if (!(mqMobile.matches && state.mapOpen)) {
      scrollCardIntoView(id);
    }
  }
  function showStayInList(id) {
    if (mqMobile.matches && state.mapOpen) {
      setMapOpen(false);
      requestAnimationFrame(() => scrollCardIntoView(id));
    } else {
      scrollCardIntoView(id);
    }
  }

  /* ---------- Mobile map toggle ---------- */
  function syncMapToggle() {
    el.exploreView.classList.toggle('map-open', Boolean(state.mapOpen));
    el.mapToggleBtn.setAttribute('aria-expanded', String(Boolean(state.mapOpen)));
    el.mapToggleLabel.textContent = state.mapOpen ? 'Show list' : 'Show map';
    el.mapToggleIcon.setAttribute('href', state.mapOpen ? '#icon-list' : '#icon-map');
  }
  function setMapOpen(open) {
    state.mapOpen = Boolean(open);
    syncMapToggle();
    if (state.mapOpen) {
      requestAnimationFrame(() => {
        if (!map) return;
        map.invalidateSize();
        if (pendingFit && state.areaId) {
          pendingFit = null;
          fitAreaOnMap(getArea(state.areaId));
        }
        updateFromViewport();
      });
    } else {
      el.mapLoading.hidden = true;
      if (state.selectedId) requestAnimationFrame(() => scrollCardIntoView(state.selectedId));
    }
  }

  /* ---------- Filters actions ---------- */
  function clearAllFilters() {
    state.category = 'All';
    state.guests = { ...DEFAULT_GUESTS };
    el.sortSelect.value = 'recommended';
    state.sort = 'recommended';
    renderCategories();
    renderGuests();
    updateSearchPill();
    el.listPanel.scrollTop = 0;
    updateFromViewport();
  }

  function handleSearchSubmit(e) {
    if (e) e.preventDefault();
    if (state.checkIn && !state.checkOut) {
      nudgePill();
      openPopover('when', { force: true });
      return;
    }
    closePopover();
    if (state.areaId) {
      goToArea(state.areaId);
    } else {
      el.listPanel.scrollTop = 0;
      updateFromViewport();
    }
  }

  /* ---------- Events ---------- */
  function debounce(fn, ms) {
    let t = null;
    return (...args) => {
      clearTimeout(t);
      t = setTimeout(() => fn(...args), ms);
    };
  }
  function bindEvents() {
    el.searchPill.addEventListener('submit', handleSearchSubmit);
    Object.entries(el.segments).forEach(([name, btn]) => {
      btn.addEventListener('click', () => openPopover(name));
    });
    el.backdrop.addEventListener('click', () => closePopover());
    document.addEventListener('keydown', (e) => {
      if (e.key !== 'Escape') return;
      if (state.openPopover) {
        closePopover({ returnFocus: true });
      } else if (state.mapOpen && mqMobile.matches) {
        setMapOpen(false);
      }
    });

    el.logoBtn.addEventListener('click', () => { closePopover(); goToArea('all'); });
    el.mapResetBtn.addEventListener('click', () => { closePopover(); goToArea('all'); });

    el.areaList.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-area]');
      if (btn) pickArea(btn.dataset.area);
    });
    el.areaInput.addEventListener('input', () => renderAreaList(el.areaInput.value));
    el.areaInput.addEventListener('keydown', (e) => {
      if (e.key !== 'Enter') return;
      e.preventDefault();
      const first = el.areaList.querySelector('.city-option[data-area]');
      if (first) pickArea(first.dataset.area);
      else nudgePill();
    });

    el.calPrev.addEventListener('click', () => changeMonth(-1));
    el.calNext.addEventListener('click', () => changeMonth(1));
    el.calendarMonths.addEventListener('click', (e) => {
      const btn = e.target.closest('.cal-day');
      if (btn && !btn.disabled) onDayClick(btn.dataset.date);
    });
    el.calendarMonths.addEventListener('mouseover', (e) => {
      if (!state.checkIn || state.checkOut) return;
      const btn = e.target.closest('.cal-day');
      if (!btn || btn.disabled) return;
      const d = btn.dataset.date;
      const next = d > state.checkIn ? d : null;
      if (state.hoverDate === next) return;
      state.hoverDate = next;
      updateCalendarRange();
    });
    el.calendarMonths.addEventListener('mouseleave', () => {
      if (state.hoverDate) {
        state.hoverDate = null;
        updateCalendarRange();
      }
    });
    el.clearDates.addEventListener('click', clearDates);
    el.calDone.addEventListener('click', () => closePopover({ returnFocus: true }));

    el.whoPopover.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-step]');
      if (btn && !btn.disabled) stepGuest(btn.dataset.step, Number(btn.dataset.delta));
    });
    el.clearGuests.addEventListener('click', clearGuests);
    el.whoDone.addEventListener('click', () => closePopover({ returnFocus: true }));

    el.categoryBar.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-category]');
      if (!btn || btn.dataset.category === state.category) return;
      state.category = btn.dataset.category;
      renderCategories();
      el.listPanel.scrollTop = 0;
      updateFromViewport();
    });

    el.sortSelect.addEventListener('change', () => {
      state.sort = el.sortSelect.value;
      el.listPanel.scrollTop = 0;
      updateFromViewport();
    });

    el.cardsGrid.addEventListener('click', (e) => {
      const open = e.target.closest('[data-action="open"]');
      if (open) selectStay(open.dataset.id, 'card');
    });
    el.cardsGrid.addEventListener('mouseover', (e) => {
      const card = e.target.closest('.stay-card');
      if (card && !card.contains(e.relatedTarget)) setHighlight(card.dataset.id, true);
    });
    el.cardsGrid.addEventListener('mouseout', (e) => {
      const card = e.target.closest('.stay-card');
      if (card && !card.contains(e.relatedTarget)) setHighlight(card.dataset.id, false);
    });

    el.emptyState.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-empty-action]');
      if (!btn) return;
      if (btn.dataset.emptyAction === 'show-india') {
        closePopover();
        goToArea('all');
      } else {
        clearAllFilters();
      }
    });

    el.mapToggleBtn.addEventListener('click', () => setMapOpen(!state.mapOpen));

    mqMobile.addEventListener('change', () => {
      if (!mqMobile.matches && state.mapOpen) {
        state.mapOpen = false;
        syncMapToggle();
      }
      requestAnimationFrame(() => {
        if (!map) return;
        map.invalidateSize();
        if (!mqMobile.matches) {
          if (state.areaId && pendingFit) {
            pendingFit = null;
            fitAreaOnMap(getArea(state.areaId));
          }
          updateFromViewport();
        }
      });
    });

    window.addEventListener('resize', debounce(() => {
      const w = window.innerWidth;
      if (w === lastWinWidth) return;
      lastWinWidth = w;
      if (!map) return;
      map.invalidateSize();
      if (isRealMapVisible() || mqMobile.matches) updateFromViewport();
    }, 180));

    if (typeof ResizeObserver !== 'undefined') {
      new ResizeObserver(() => syncHeaderHeight()).observe(el.header);
    } else {
      window.addEventListener('resize', debounce(syncHeaderHeight, 120));
    }
  }

  /* ---------- Init ---------- */
  function init() {
    cacheDom();
    syncHeaderHeight();
    renderCategories();
    renderGuests();
    updateSearchPill();
    initMap();
    if (typeof ResizeObserver === 'undefined') window.addEventListener('resize', debounce(syncHeaderHeight, 100));
    bindEvents();
    goToArea('all');
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
