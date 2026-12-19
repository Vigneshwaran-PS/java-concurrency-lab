'use strict';

for (const code of document.querySelectorAll('pre > code')) {
    const pre = code.parentElement;
    const block = document.createElement('div');
    block.className = 'snippet';
    const toolbar = document.createElement('div');
    toolbar.className = 'snippet-toolbar';
    const theme = document.createElement('button');
    theme.type = 'button';
    theme.textContent = 'Light theme';
    theme.addEventListener('click', () => {
        const light = block.classList.toggle('snippet-light');
        theme.textContent = light ? 'Dark theme' : 'Light theme';
    });

    const copy = document.createElement('button');
    copy.type = 'button';
    copy.textContent = 'Copy code';
    const status = document.createElement('span');
    status.className = 'snippet-status';
    status.setAttribute('role', 'status');
    let reset;
    copy.addEventListener('click', async () => {
        clearTimeout(reset);
        try {
            await navigator.clipboard.writeText(code.textContent);
            status.textContent = 'Copied';
        } catch {
            status.textContent = 'Could not copy. Select and copy the code manually.';
        }
        reset = setTimeout(() => { status.textContent = ''; }, 2500);
    });

    toolbar.append(status, theme, copy);
    pre.before(block);
    block.append(toolbar, pre);
}
