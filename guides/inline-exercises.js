'use strict';

// Each worked example has a placeholder: <div class="sim" data-sim="#topic/Variant"></div>.
// It becomes the simulator for that one example (no switching between experiments).
const simulator = new URL('../simulator.html', location.href);
const frames = new Map();

for (const slot of document.querySelectorAll('article .sim[data-sim]')) {
    const url = new URL(simulator);
    url.hash = slot.dataset.sim;
    url.searchParams.set('embed', '1');
    url.searchParams.set('view', 'simple');
    url.searchParams.set('v', '12'); // bump when simulator.html changes, so browsers load the new version
    // Inside an example that already shows the code or the output, show only the steps.
    if (slot.hasAttribute('data-hide-code')) url.searchParams.set('nocode', '1');
    const example = slot.closest('.example');
    if (example) {
        const outside = [...example.querySelectorAll('pre.java, p.label')].filter(node => !slot.contains(node));
        if (outside.some(node => node.matches('pre.java'))) url.searchParams.set('nocode', '1');
        if (outside.some(node => node.matches('p.label') && /^output/i.test(node.textContent.trim()))) url.searchParams.set('nooutput', '1');
    }

    const panel = document.createElement('section');
    panel.className = 'inline-lab';
    panel.setAttribute('aria-label', 'Interactive simulator');
    const body = document.createElement('div');
    body.className = 'inline-lab-body';
    const frame = document.createElement('iframe');
    frame.loading = 'lazy';
    frame.title = 'Simulator: ' + (slot.dataset.title || decodeURIComponent(slot.dataset.sim.slice(1)));
    frame.style.height = '170px';
    frame.src = url.href;
    body.append(frame);
    panel.append(body);
    slot.replaceWith(panel);
    frames.set(frame, true);
}

window.addEventListener('message', event => {
    if (event.origin !== location.origin || event.data?.type !== 'concurrency-lab-height') return;
    for (const frame of frames.keys()) {
        if (frame.contentWindow === event.source && Number.isFinite(event.data.height) && event.data.height > 0) {
            frame.style.height = Math.min(event.data.height, 12000) + 'px';
        }
    }
});
