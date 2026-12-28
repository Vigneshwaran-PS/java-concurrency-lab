// Load the saved palette before the first paint, including in embedded labs.
(() => {
  const root = document.documentElement;
  const key = 'learning-lab-theme';
  const mobile = matchMedia('(max-width: 767px)');
  const read = name => { try { return localStorage.getItem(name); } catch { return null; } };
  const save = (name, value) => { try { localStorage.setItem(name, value); } catch {} };
  let themeButton;
  function applyTheme(value) {
    const dark = value === 'dark';
    root.dataset.theme = dark ? 'dark' : 'light';
    if (themeButton) {
      themeButton.setAttribute('aria-pressed', String(dark));
      themeButton.title = dark ? 'Switch to light mode' : 'Switch to dark mode';
    }
    // file:// pages do not necessarily share storage with their frames.
    document.querySelectorAll('.inline-lab iframe').forEach(syncFrame);
  }
  function syncFrame(frame) {
    frame.contentWindow?.postMessage({type:'lab-theme', value:root.dataset.theme},
      location.protocol === 'file:' ? '*' : location.origin);
  }
  applyTheme(read(key));
  window.addEventListener('storage', e => { if (e.key === key) applyTheme(e.newValue); });
  window.addEventListener('pageshow', e => { if (e.persisted) applyTheme(read(key)); });
  if (window.parent !== window) {
    window.addEventListener('message', e => {
      if (e.source === window.parent && e.origin === location.origin && e.data?.type === 'lab-theme') {
        applyTheme(e.data.value);
      }
    });
  }
  document.addEventListener('load', e => {
    if (e.target.matches?.('.inline-lab iframe')) syncFrame(e.target);
  }, true);

  const paths = {
    home:'M3 10 12 3l9 7v11h-7v-7h-4v7H3Z',
    book:'M12 6Q7 3 2 5v15q5-2 10 1 5-3 10-1V5q-5-2-10 1v15',
    moon:'M21 14A9 9 0 0 1 10 3a9 9 0 1 0 11 11Z',
    menu:'M3 6h18M3 12h18M3 18h18',
    sidebar:'M5 4h14a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2ZM15 4v16H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2Z',
    close:'M5 5l14 14M19 5 5 19',
    layers:'M2 7l10-5 10 5-10 5ZM2 12l10 5 10-5M2 17l10 5 10-5'
  };
  const icon = name => '<svg aria-hidden="true" viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"><path d="'+paths[name]+'"/></svg>';
  function button(name, label) {
    const el = document.createElement('button');
    el.type = 'button';
    el.className = name;
    el.setAttribute('aria-label', label);
    return el;
  }

  const guideRoutes = {
    'java-threads': '#waitnotify/Sleep%20and%20contention',
    threadlocal: '#context/Worker%20reused%20without%20cleanup',
    database: '#hikari',
    transactions: '#isolation/READ%20COMMITTED'
  };

  function addGuideModes(main, slug) {
    const simulator = slug === 'simulator';
    const mode = simulator ? 'Simulator' : slug.endsWith('-test') ? 'Test' : 'Content';
    const page = slug.replace(/-test$/, '');
    if (!simulator && !Object.hasOwn(guideRoutes, page)) return;

    const nav = document.createElement('nav');
    nav.className = 'guide-modes';
    nav.setAttribute('aria-label', 'Guide views');
    main.tabIndex = 0;
    const base = simulator ? 'guides/' : '';
    let guide;
    function render() {
      const key = document.getElementById('scenario')?.value;
      guide = simulator ? (key === 'context' ? 'threadlocal' : key === 'hikari' ? 'database' :
        ['transaction','isolation','propagation','listener'].includes(key) ? 'transactions' : 'java-threads') : page;
      let section = '';
      try { section = sessionStorage.getItem('section-' + guide) || ''; } catch {}
      const routes = {
        Content: base + guide + '.html' + section,
        Simulator: (simulator ? '' : '../') + 'simulator.html' + guideRoutes[guide]
      };
      if (guide !== 'transactions') routes.Test = base + guide + '-test.html';
      nav.replaceChildren();
      for (const [name, href] of Object.entries(routes)) {
        const item = document.createElement(name === mode ? 'span' : 'a');
        item.textContent = name;
        if (name === mode) item.setAttribute('aria-current', 'page');
        else item.href = href;
        nav.append(item);
      }
    }
    render();
    if (simulator) {
      document.getElementById('scenario').addEventListener('change', render);
      window.addEventListener('hashchange', render);
      document.getElementById('topics').addEventListener('click', render);
    }
    if (mode === 'Test') {
      const answersKey = 'guide-answers-' + guide;
      const options = main.querySelectorAll('input[type=radio]');
      try {
        const saved = JSON.parse(sessionStorage.getItem(answersKey) || '{}');
        for (const option of options) {
          if (saved[option.name] === option.value) option.checked = true;
        }
        sessionStorage.removeItem(answersKey);
      } catch {}
      nav.addEventListener('click', () => {
        const answers = {};
        for (const option of options) {
          if (option.checked) answers[option.name] = option.value;
        }
        try { sessionStorage.setItem(answersKey, JSON.stringify(answers)); } catch {}
      });
    }
    if (mode === 'Content') {
      const chapter = main.querySelector('.chapter[data-page="' + guide + '"]');
      const test = chapter?.querySelector('a[href$="-test.html"]');
      if (test) {
        nav.querySelector('a[href$="-test.html"]').title = test.textContent;
        test.closest('.unit').hidden = true;
      }
      // Save a heading rather than pixels so the return link survives a resize.
      document.addEventListener('click', event => {
        if (!event.target.closest('a[href*="simulator.html"], a[href$="-test.html"]')) return;
        let section = '';
        const readingLine = main.getBoundingClientRect().top + 48;
        for (const heading of main.querySelectorAll('article :is(h2,h3)[id]')) {
          if (heading.getBoundingClientRect().top > readingLine) break;
          section = '#' + heading.id;
        }
        try { sessionStorage.setItem('section-' + guide, section); } catch {}
      });
    }
    return nav;
  }

  function questionNavigator(form) {
    const nav = document.createElement('nav');
    nav.className = 'question-nav';
    nav.setAttribute('aria-label', 'Test questions');
    const heading = document.createElement('strong');
    heading.textContent = 'Questions';
    const progress = document.createElement('span');
    progress.setAttribute('role', 'status');
    const grid = document.createElement('div');
    grid.className = 'question-grid';
    nav.append(heading, progress, grid);
    const questions = Array.from(form.querySelectorAll('fieldset'));
    const links = questions.map((question, index) => {
      const section = question.previousElementSibling;
      if (section?.matches('h3')) {
        const title = document.createElement('strong');
        title.textContent = section.textContent;
        grid.append(title);
      }
      question.id ||= 'question-' + (index + 1);
      question.tabIndex = -1;
      const link = document.createElement('a');
      link.href = '#' + question.id;
      link.textContent = index + 1;
      link.title = question.querySelector('legend').textContent.trim();
      grid.append(link);
      return link;
    });
    function update() {
      let count = 0;
      questions.forEach((question, index) => {
        const answered = !!question.querySelector('input:checked');
        if (answered) count++;
        const link = links[index];
        link.classList.toggle('answered', answered);
        link.setAttribute('aria-label', 'Question ' + (index + 1) + (answered ? ', answered' : ', unanswered'));
        if (location.hash === link.hash) link.setAttribute('aria-current', 'location');
        else link.removeAttribute('aria-current');
      });
      progress.textContent = count + ' of ' + questions.length + ' answered';
    }
    form.addEventListener('change', update);
    form.addEventListener('reset', () => requestAnimationFrame(update));
    window.addEventListener('hashchange', update);
    window.addEventListener('pageshow', update);
    update();
    return nav;
  }

  document.addEventListener('DOMContentLoaded', () => {
    if (root.classList.contains('embedded-lab')) return;
    const body = document.body;
    const header = document.querySelector('header');
    const main = document.querySelector('main');
    const rail = document.createElement('div');
    rail.id = 'lab-sidebar';
    let topics = document.querySelector('.guide-nav, .lab-sidebar');
    // The catalog handles discovery. Keep the reader outline local to this guide.
    const chapters = topics?.querySelectorAll('.chapter[data-page]') || [];
    const slug = location.pathname.split('/').pop().replace(/\.html$/, '');
    if (Array.from(chapters).some(chapter => chapter.dataset.page === slug)) {
      for (const chapter of chapters) chapter.hidden = chapter.dataset.page !== slug;
    }
    const details = topics?.querySelector('.course-nav, #labMenu');
    const brand = header.querySelector('.brand, h1 a');
    brand.insertAdjacentHTML('afterbegin', icon('layers'));
    header.querySelectorAll('nav a').forEach((link,i) => {
      link.insertAdjacentHTML('afterbegin', icon(['home','book'][i]));
      if (!header.querySelector('nav [aria-current]') && i === 1) link.setAttribute('aria-current','page');
    });
    const toggle = button('lab-toggle', 'Open navigation');
    toggle.setAttribute('aria-controls',rail.id);
    const shade = document.createElement('div');
    shade.className = 'lab-shade';
    themeButton = button('lab-theme','Dark mode');
    themeButton.innerHTML = icon('moon') + 'Dark mode<span aria-hidden="true"></span>';
    themeButton.onclick = () => {
      const next = root.dataset.theme === 'dark' ? 'light' : 'dark';
      save(key,next);
      applyTheme(next);
    };
    main.before(toggle,shade,rail);
    rail.append(header);
    const modes = addGuideModes(main, slug);
    rail.append(themeButton);
    const quiz = main.querySelector('form[id$="-quiz"]');
    if (quiz) {
      main.style.removeProperty('display');
      topics = questionNavigator(quiz);
    }
    if (topics) {
      const label = quiz ? 'Questions' : topics.matches('.lab-sidebar') ? 'Exercises' : 'Chapters';
      const wide = matchMedia('(min-width: 900px)');
      const outline = document.createElement('div');
      outline.className = 'reader-outline';
      outline.id = 'reader-outline';
      const panelHead = document.createElement('div');
      panelHead.className = 'panel-head';
      if (modes) panelHead.append(modes);
      const panelToggle = button('outline-toggle', label);
      panelToggle.innerHTML = icon('sidebar');
      main.before(panelToggle);
      const practice = main.querySelector('.exercise-rail');
      const drawer = document.createElement('dialog');
      drawer.id = 'right-drawer';
      drawer.className = 'chapter-drawer';
      drawer.setAttribute('aria-label', label);
      body.append(drawer);

      function setPanel(visible) {
        panelToggle.setAttribute('aria-expanded', String(visible));
        panelToggle.title = (visible ? 'Hide ' : 'Show ') + label.toLowerCase() + ' and guide tabs';
        panelToggle.setAttribute('aria-label', panelToggle.title);
        if (wide.matches) {
          outline.hidden = !visible;
          if (visible) panelHead.append(panelToggle);
          else main.before(panelToggle);
        } else if (visible) {
          if (details) details.open = true;
          panelHead.append(panelToggle);
          drawer.showModal();
        } else {
          drawer.close();
          main.before(panelToggle);
        }
      }
      panelToggle.onclick = () => {
        const visible = panelToggle.getAttribute('aria-expanded') !== 'true';
        setPanel(visible);
        if (wide.matches) save('lab-outline', visible ? 'open' : 'closed');
        panelToggle.focus({preventScroll:true});
      };
      drawer.oncancel = event => {
        event.preventDefault();
        setPanel(false);
        panelToggle.focus({preventScroll:true});
      };
      drawer.onclick = event => {
        if (event.target.closest('a') || event.target === drawer) setPanel(false);
      };
      function placeOutline() {
        drawer.close();
        if (wide.matches) {
          panelToggle.setAttribute('aria-controls', outline.id);
          main.append(outline);
          outline.append(panelHead, topics);
          if (practice) outline.append(practice);
          if (details) details.open = true;
          setPanel(read('lab-outline') !== 'closed');
        } else {
          panelToggle.setAttribute('aria-controls', drawer.id);
          drawer.append(panelHead, topics);
          if (practice) drawer.append(practice);
          outline.remove();
          setPanel(false);
        }
      }
      wide.addEventListener('change', placeOutline);
      placeOutline();
    }
    applyTheme(root.dataset.theme);
    body.classList.add('lab-ready');
    function setOpen(open) {
      body.classList.toggle('rail-open',open);
      toggle.setAttribute('aria-expanded',String(open));
      toggle.title = open ? 'Close navigation' : 'Open navigation';
      toggle.setAttribute('aria-label',toggle.title);
      toggle.innerHTML = icon(open ? 'close' : 'menu');
      rail.inert = !open;
      main.inert = mobile.matches && open;
      if (modes) modes.inert = main.inert;
      const chaptersButton = body.querySelector('.outline-toggle');
      if (chaptersButton) chaptersButton.inert = main.inert;
      if (mobile.matches && open) rail.querySelector('a').focus();
    }
    const compact = matchMedia('(max-width: 1099px)');
    const layout = () => setOpen(!mobile.matches && read('lab-sidebar') !== 'closed' &&
      !(topics && compact.matches));
    if (topics) compact.addEventListener('change', layout);
    mobile.addEventListener('change',layout);
    layout();
    toggle.onclick = () => {
      const open = !body.classList.contains('rail-open');
      setOpen(open);
      if (!mobile.matches && !(compact.matches && topics)) save('lab-sidebar',open ? 'open' : 'closed');
    };
    function dismiss() {
      if (!mobile.matches || !body.classList.contains('rail-open')) return;
      setOpen(false);
      toggle.focus({preventScroll:true});
    }
    shade.onclick = dismiss;
    rail.addEventListener('click', e => { if (e.target.closest('a')) dismiss(); });
    document.addEventListener('keydown', e => { if (e.key === 'Escape') dismiss(); });
  });
})();
