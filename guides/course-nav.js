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
