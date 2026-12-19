'use strict';

const simulator = new URL('../simulator.html', location.href);
const groups = new Map();
const frames = new Map();

for (const link of document.querySelectorAll('article a[href]')) {
    const url = new URL(link.href);
    if (url.origin !== simulator.origin || url.pathname !== simulator.pathname || !url.hash) continue;
    const block = link.closest('table, p, ul, ol');
    if (!block) continue;
    if (!groups.has(block)) groups.set(block, []);
    groups.get(block).push(link);
}

for (const [block, links] of groups) {
    const exercises = new Map();
    for (const link of links) {
        const url = new URL(link.href);
        if (!exercises.has(url.hash)) {
            exercises.set(url.hash, link.textContent.replace(/\s+/g, ' ').trim());
        }
    }

    const panel = document.createElement('section');
    panel.className = 'inline-lab';
    panel.setAttribute('aria-label', 'Interactive simulator');
    panel.tabIndex = -1;
    const body = document.createElement('div');
    body.className = 'inline-lab-body';
    panel.append(body);
    block.after(panel);

    let frame;
    let loadedHash;
    function loadExercise(hash) {
        const url = new URL(simulator);
        url.hash = hash;
        if (!frame) {
            frame = document.createElement('iframe');
            frame.loading = 'lazy';
            body.append(frame);
            frames.set(frame.contentWindow, frame);
        } else if (loadedHash === hash && frame.contentWindow.location.hash === hash) {
            return;
        }
        frame.title = 'Simulator — ' + exercises.get(hash);
        frame.style.height = '170px';
        url.searchParams.set('embed', '1');
        url.searchParams.set('view', 'simple');
        frame.src = url.href;
        loadedHash = hash;
    }

    loadExercise(exercises.keys().next().value);
    for (const link of links) {
        link.addEventListener('click', event => {
            if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
            event.preventDefault();
            loadExercise(new URL(link.href).hash);
            panel.focus({preventScroll:true});
            panel.scrollIntoView({block:'nearest'});
        });
    }
}

window.addEventListener('message', event => {
    if (event.origin !== location.origin || event.data?.type !== 'concurrency-lab-height') return;
    const frame = frames.get(event.source);
    if (frame && Number.isFinite(event.data.height) && event.data.height > 0) {
        frame.style.height = Math.min(event.data.height, 12000) + 'px';
    }
});
