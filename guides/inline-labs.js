'use strict';

const simulator = new URL('../', location.href);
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

    const panel = document.createElement('details');
    panel.className = 'inline-lab';
    const summary = document.createElement('summary');
    summary.textContent = 'Interactive simulator';
    const body = document.createElement('div');
    body.className = 'inline-lab-body';
    const tools = document.createElement('div');
    tools.className = 'inline-lab-tools';
    const standalone = document.createElement('a');
    standalone.textContent = 'Open standalone simulator';
    const picker = document.createElement('select');
    for (const [hash, label] of exercises) picker.add(new Option(label, hash));
    if (exercises.size > 1) {
        const label = document.createElement('label');
        label.append('Exercise', picker);
        tools.append(label);
    }
    tools.append(standalone);
    body.append(tools);
    panel.append(summary, body);
    block.after(panel);

    let frame;
    let loadedHash;
    function loadSelectedExercise() {
        const hash = picker.value;
        const url = new URL(simulator);
        url.hash = hash;
        standalone.href = url.href;
        if (loadedHash === hash) return;
        if (!frame) {
            frame = document.createElement('iframe');
            body.append(frame);
            frames.set(frame.contentWindow, frame);
        }
        frame.title = 'Simulator — ' + exercises.get(hash);
        frame.style.removeProperty('height');
        url.searchParams.set('embed', '1');
        frame.src = url.href;
        loadedHash = hash;
    }

    panel.addEventListener('toggle', () => {
        if (panel.open) loadSelectedExercise();
    });
    picker.addEventListener('change', loadSelectedExercise);
    for (const link of links) {
        link.addEventListener('click', event => {
            if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
            event.preventDefault();
            picker.value = new URL(link.href).hash;
            panel.open = true;
            loadSelectedExercise();
            summary.focus({preventScroll:true});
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
