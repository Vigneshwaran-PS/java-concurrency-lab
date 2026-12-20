const courseNav = document.querySelector('.course-nav');
const phone = matchMedia('(max-width: 760px)');

function setSidebarLayout() {
    courseNav.open = !phone.matches;
}

function updateCurrentLesson() {
    for (const link of courseNav.querySelectorAll('a[aria-current]')) {
        link.removeAttribute('aria-current');
    }
    const match = Array.from(courseNav.querySelectorAll('a')).find(link =>
        link.pathname === location.pathname && link.hash === location.hash
    );
    if (!match) return;
    match.setAttribute('aria-current', 'location');
    match.closest('.unit').open = true;
    match.closest('.chapter').open = true;
}

courseNav.addEventListener('click', event => {
    if (event.target.closest('a') && phone.matches &&
        !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey) {
        courseNav.open = false;
    }
});
phone.addEventListener('change', setSidebarLayout);
window.addEventListener('hashchange', updateCurrentLesson);
setSidebarLayout();
updateCurrentLesson();

// Diagrams are shown small; click one to open it full size.
for (const img of document.querySelectorAll('article img')) {
    img.title = 'Click to open full size';
    img.addEventListener('click', () => window.open(img.src, '_blank'));
}

// Menu icon (left of the logo) opens and closes the topics sidebar, like a regular docs site.
// Desktop: hides/shows the sidebar column (remembered). Phone: opens/closes the topics list.
(() => {
    const bar = document.querySelector('.bar');
    if (!bar || !courseNav) return;
    document.body.classList.add('has-guide-nav');
    const toggle = document.createElement('button');
    toggle.type = 'button';
    toggle.className = 'nav-toggle';
    toggle.innerHTML = '<span aria-hidden="true"></span><span aria-hidden="true"></span><span aria-hidden="true"></span>';
    const key = 'guide-nav-closed';
    let closed = false;
    try { closed = localStorage.getItem(key) === '1'; } catch {}
    function render() {
        const open = phone.matches ? courseNav.open : !closed;
        document.body.classList.toggle('nav-closed', closed);
        toggle.setAttribute('aria-expanded', String(open));
        toggle.setAttribute('aria-label', open ? 'Close topics menu' : 'Open topics menu');
        toggle.title = toggle.getAttribute('aria-label');
    }
    toggle.addEventListener('click', () => {
        if (phone.matches) {
            courseNav.open = !courseNav.open;
        } else {
            closed = !closed;
            try { localStorage.setItem(key, closed ? '1' : '0'); } catch {}
        }
        render();
    });
    courseNav.addEventListener('toggle', render);
    phone.addEventListener('change', render);
    bar.prepend(toggle);
    render();
})();
