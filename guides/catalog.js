// The HTML groups are the catalog. All cards remain accessible without JS.
(() => {
  const pageSize = 12;
  const tools = document.querySelector('.catalog-tools');
  const form = tools.querySelector('form');
  const search = form.elements.q;
  const filters = tools.querySelector('.subject-filters');
  const status = tools.querySelector('[role=status]');
  const clear = tools.querySelector('.catalog-status button');
  const pager = document.querySelector('.catalog-pages');
  const groups = Array.from(document.querySelectorAll('.subject-group'));
  const entries = [];
  const normalize = text => text.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
  let subject = '';
  let page = 1;

  function addFilter(id, label) {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = label;
    button.dataset.subject = id;
    button.onclick = () => {
      subject = id;
      page = 1;
      render('pushState');
    };
    filters.append(button);
  }

  addFilter('', 'All subjects');
  for (const group of groups) {
    const heading = group.querySelector('h2');
    const name = heading.textContent;
    addFilter(group.id, name);
    heading.append(document.createElement('span'));
    for (const card of group.querySelectorAll('.guide-card')) {
      const words = [name, card.querySelector('h3').textContent,
        card.querySelector('p').textContent, card.dataset.keywords || ''];
      entries.push({group, card, text:normalize(words.join(' '))});
    }
  }

  function urlFor(n) {
    const url = new URL(location.href);
    url.search = '';
    url.hash = '';
    if (subject) url.searchParams.set('subject', subject);
    if (search.value.trim()) url.searchParams.set('q', search.value.trim());
    if (n > 1) url.searchParams.set('page', n);
    return url.href;
  }

  function pageLink(n, label) {
    const a = document.createElement('a');
    a.href = urlFor(n);
    a.textContent = label;
    a.setAttribute('aria-label', 'Page ' + n);
    if (n === page) a.setAttribute('aria-current', 'page');
    a.onclick = event => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      page = n;
      render('pushState');
      status.tabIndex = -1;
      status.focus({preventScroll:true});
      tools.scrollIntoView({block:'start'});
    };
    pager.append(a);
  }

  function render(method) {
    const terms = normalize(search.value).split(' ');
    const results = entries.filter(e => (!subject || e.group.id === subject) &&
      terms.every(term => e.text.includes(term)));
    const total = results.length;
    const pages = Math.ceil(total / pageSize);
    page = Math.max(1, Math.min(page, pages));
    const start = (page - 1) * pageSize;
    const shown = new Set(results.slice(start, start + pageSize));
    for (const entry of entries) entry.card.hidden = !shown.has(entry);
    for (const group of groups) {
      group.hidden = !group.querySelector('.guide-card:not([hidden])');
      group.querySelector('h2 span').textContent = results.filter(e => e.group === group).length;
    }
    for (const button of filters.children) {
      button.setAttribute('aria-pressed', String(button.dataset.subject === subject));
    }
    clear.hidden = !subject && !search.value;
    status.textContent = total === 0 ? 'No matching guides. Try another search or subject.'
      : pages > 1 ? (start + 1) + '–' + (start + shown.size) + ' of ' + total + ' guides'
      : total + (total === 1 ? ' guide' : ' guides');
    pager.replaceChildren();
    pager.hidden = pages < 2;
    if (pages > 1) {
      if (page > 1) pageLink(page - 1, '← Previous');
      for (let n = 1; n <= pages; n++) pageLink(n, String(n));
      if (page < pages) pageLink(page + 1, 'Next →');
    }
    if (method) {
      // Some browsers disallow changing the query string on file:// URLs.
      try { history[method](null, '', urlFor(page)); } catch {}
    }
  }

  function restore() {
    const params = new URLSearchParams(location.search);
    subject = groups.find(g => g.id === params.get('subject'))?.id || '';
    search.value = params.get('q') || '';
    page = parseInt(params.get('page'), 10) || 1;
    render();
  }
  search.oninput = () => { page = 1; render('replaceState'); };
  form.onsubmit = event => { event.preventDefault(); search.oninput(); };
  clear.onclick = () => {
    subject = '';
    search.value = '';
    page = 1;
    render('pushState');
    search.focus();
  };
  window.addEventListener('popstate', restore);
  tools.hidden = false;
  restore();
})();
