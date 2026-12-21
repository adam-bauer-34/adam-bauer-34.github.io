/* =====================================================================
   Publications page: search, tag filters, live stats, theme switcher.
   Everything is rendered server-side by Jekyll; this only hides/shows
   entries and recomputes the numbers for whatever is visible.
   ===================================================================== */
(function () {
  'use strict';

  var root = document.getElementById('pubs');
  if (!root) return;

  var ME = root.getAttribute('data-me');
  var CURRENT_YEAR = root.getAttribute('data-current-year');
  var THEMES = ['desktop', 'platinum', 'catalog'];

  var $ = function (sel, el) { return (el || root).querySelector(sel); };
  var $$ = function (sel, el) { return Array.prototype.slice.call((el || root).querySelectorAll(sel)); };

  var entries = $$('.pub');
  var sections = $$('.pubs-section');
  var years = $$('.pubs-year');
  var input = $('#pubs-q');
  var leadBtn = $('[data-lead-toggle]');
  var emptyBox = $('#pubs-empty');
  var emptyMsg = $('#pubs-empty-msg');

  // Pre-parse each entry once.
  var items = entries.map(function (el) {
    return {
      el: el,
      cat: el.getAttribute('data-cat'),
      year: el.getAttribute('data-year'),
      lead: el.getAttribute('data-lead') === '1',
      tags: (el.getAttribute('data-tags') || '').split(' ').filter(Boolean),
      authors: (el.getAttribute('data-authors') || '').split('|').filter(Boolean),
      hay: el.getAttribute('data-search') || ''
    };
  });

  var state = { q: '', tags: [], lead: false };

  // Reveal the JS-only controls.
  $$('[data-js-only]').forEach(function (el) { el.hidden = false; });

  /* ---------------- URL state ---------------- */
  function readUrl() {
    var params = new URLSearchParams(window.location.search);
    state.q = params.get('q') || '';
    state.tags = (params.get('tags') || '').split(',').filter(Boolean);
    state.lead = params.get('lead') === '1';
  }

  function writeUrl() {
    var params = new URLSearchParams(window.location.search);
    if (state.q) params.set('q', state.q); else params.delete('q');
    if (state.tags.length) params.set('tags', state.tags.join(',')); else params.delete('tags');
    if (state.lead) params.set('lead', '1'); else params.delete('lead');
    var qs = params.toString();
    var url = window.location.pathname + (qs ? '?' + qs : '') + window.location.hash;
    window.history.replaceState(null, '', url);
  }

  /* ---------------- Filtering ---------------- */
  function matches(it) {
    if (state.lead && !it.lead) return false;
    if (state.tags.length && !state.tags.some(function (t) { return it.tags.indexOf(t) > -1; })) return false;
    if (state.q) {
      var terms = state.q.toLowerCase().split(/\s+/).filter(Boolean);
      for (var i = 0; i < terms.length; i++) {
        if (it.hay.indexOf(terms[i]) === -1) return false;
      }
    }
    return true;
  }

  function apply() {
    var visible = [];
    items.forEach(function (it) {
      var show = matches(it);
      it.el.hidden = !show;
      if (show) visible.push(it);
    });

    years.forEach(function (y) {
      y.hidden = !y.querySelector('.pub:not([hidden])');
    });
    sections.forEach(function (s) {
      var n = s.querySelectorAll('.pub:not([hidden])').length;
      s.hidden = n === 0;
      var c = s.querySelector('[data-section-count]');
      if (c) c.textContent = n;
    });

    var shown = $('#pubs-shown');
    if (shown) shown.textContent = visible.length;

    // Pressed states (toolbar chips and the chips on each entry).
    $$('[data-tag]').forEach(function (b) {
      b.setAttribute('aria-pressed', state.tags.indexOf(b.getAttribute('data-tag')) > -1 ? 'true' : 'false');
    });
    if (leadBtn) leadBtn.setAttribute('aria-pressed', state.lead ? 'true' : 'false');
    if (input && input.value !== state.q) input.value = state.q;

    var filtering = !!(state.q || state.tags.length || state.lead);
    root.classList.toggle('is-filtering', filtering);

    if (emptyBox) {
      emptyBox.hidden = visible.length > 0;
      if (!visible.length && emptyMsg) {
        var hasFilters = state.tags.length || state.lead;
        emptyMsg.textContent = state.q
          ? 'No publications match \u201c' + state.q + '\u201d' + (hasFilters ? ' with these filters.' : '.')
          : 'No publications match these filters.';
      }
    }

    updateStats(visible);
    writeUrl();
  }

  /* ---------------- Stats + chart ---------------- */
  function setStat(key, val) {
    var el = root.querySelector('[data-stat="' + key + '"]');
    if (el) el.textContent = val;
  }

  function updateStats(visible) {
    var cats = { working: 0, peer: 0, policy: 0, press: 0 };
    var people = {};
    var lead = 0;
    var first = null, last = null;
    var perYear = {};

    visible.forEach(function (it) {
      cats[it.cat] = (cats[it.cat] || 0) + 1;
      if (it.lead) lead++;
      it.authors.forEach(function (a) { if (a !== ME) people[a] = true; });
      if (first === null || it.year < first) first = it.year;
      if (last === null || it.year > last) last = it.year;
      perYear[it.year] = perYear[it.year] || { total: 0 };
      perYear[it.year][it.cat] = (perYear[it.year][it.cat] || 0) + 1;
      perYear[it.year].total++;
    });

    setStat('total', visible.length);
    Object.keys(cats).forEach(function (k) { setStat(k, cats[k]); });
    setStat('coauthors', Object.keys(people).length);
    setStat('lead', lead);
    setStat('first', first || '—');
    setStat('last', last ? (last === CURRENT_YEAR ? 'present' : last) : '—');

    $$('.pubs-chart__col').forEach(function (col) {
      var y = perYear[col.getAttribute('data-year')] || { total: 0 };
      $$('.pubs-chart__seg', col).forEach(function (seg) {
        var n = y[seg.getAttribute('data-cat')] || 0;
        seg.style.setProperty('--n', n);
        seg.classList.toggle('is-empty', n === 0);
      });
      $('[data-chart-total]', col).textContent = y.total;
      $('[data-chart-tip-total]', col).textContent = y.total;
      $$('[data-chart-tip]', col).forEach(function (b) {
        b.textContent = y[b.getAttribute('data-chart-tip')] || 0;
      });
      col.classList.toggle('is-zero', y.total === 0);
    });

    $$('.pubs-chart__table tbody tr').forEach(function (tr) {
      var y = perYear[tr.getAttribute('data-year')] || { total: 0 };
      $$('[data-cell]', tr).forEach(function (td) {
        td.textContent = y[td.getAttribute('data-cell')] || 0;
      });
    });
  }

  /* ---------------- Controls ---------------- */
  var debounce;
  if (input) {
    input.addEventListener('input', function () {
      clearTimeout(debounce);
      debounce = setTimeout(function () { state.q = input.value.trim(); apply(); }, 120);
    });
    input.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') { input.value = ''; state.q = ''; apply(); input.blur(); }
    });
  }

  root.addEventListener('click', function (e) {
    var tagBtn = e.target.closest('[data-tag]');
    if (tagBtn) {
      var t = tagBtn.getAttribute('data-tag');
      var i = state.tags.indexOf(t);
      if (i > -1) state.tags.splice(i, 1); else state.tags.push(t);
      apply();
      // Clicking a chip on an entry: bring the filter bar into view so the change is visible.
      if (!tagBtn.closest('.pubs-toolbar')) {
        var bar = $('.pubs-toolbar');
        if (bar) bar.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
      return;
    }
    if (e.target.closest('[data-lead-toggle]')) { state.lead = !state.lead; apply(); return; }
    if (e.target.closest('#pubs-clear') || e.target.closest('#pubs-empty-ok')) {
      state = { q: '', tags: [], lead: false };
      apply();
      if (input) input.focus();
    }
  });

  // "/" focuses the search box (unless already typing somewhere).
  document.addEventListener('keydown', function (e) {
    if (e.key !== '/' || e.metaKey || e.ctrlKey || e.altKey) return;
    var tag = (document.activeElement && document.activeElement.tagName) || '';
    if (/INPUT|TEXTAREA|SELECT/.test(tag) || (document.activeElement && document.activeElement.isContentEditable)) return;
    if (input) { e.preventDefault(); input.focus(); input.select(); }
  });

  /* ---------------- Theme switcher (preview only) ---------------- */
  function setTheme(t) {
    if (THEMES.indexOf(t) === -1) return;
    root.setAttribute('data-theme', t);
    try { localStorage.setItem('pubs-theme', t); } catch (err) { /* private mode */ }
    $$('[data-theme-pick]').forEach(function (b) {
      b.setAttribute('aria-pressed', b.getAttribute('data-theme-pick') === t ? 'true' : 'false');
    });
  }
  $$('[data-theme-pick]').forEach(function (b) {
    b.addEventListener('click', function () { setTheme(b.getAttribute('data-theme-pick')); });
  });
  setTheme(root.getAttribute('data-theme'));

  /* ---------------- Go ---------------- */
  readUrl();
  apply();
})();
