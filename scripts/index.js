const menuToggle = document.querySelector('._trao_menu_toggle');
const mobileNav = document.getElementById('traoMobileNav');

if (menuToggle && mobileNav) {
    menuToggle.addEventListener('click', () => {
        const isOpen = mobileNav.classList.toggle('is-open');
        menuToggle.setAttribute('aria-expanded', String(isOpen));
    });

    mobileNav.querySelectorAll('a').forEach((link) => {
        link.addEventListener('click', () => {
            mobileNav.classList.remove('is-open');
            menuToggle.setAttribute('aria-expanded', 'false');
        });
    });

    document.addEventListener('keydown', (event) => {
        if (event.key === 'Escape' && mobileNav.classList.contains('is-open')) {
            mobileNav.classList.remove('is-open');
            menuToggle.setAttribute('aria-expanded', 'false');
            menuToggle.focus();
        }
    });
}

function initClientCarousel() {
    const carousel = document.querySelector('._trao_client_carousel');
    const track = carousel?.querySelector('._trao_client');
    const originalGroup = track?.querySelector('._trao_client_group');

    if (!carousel || !track || !originalGroup) {
        return;
    }

    const SPEED_PX_PER_SEC = 55;
    let lastShiftPx = 0;
    let resizeRafId = 0;

    const createCloneGroup = () => {
        const clone = originalGroup.cloneNode(true);
        clone.setAttribute('aria-hidden', 'true');
        clone.dataset.clone = 'true';
        clone.querySelectorAll('img').forEach((img) => {
            img.setAttribute('alt', '');
        });
        return clone;
    };

    const syncCarousel = () => {
        const viewportWidth = carousel.clientWidth;
        const groupWidth = originalGroup.getBoundingClientRect().width;

        if (viewportWidth <= 0 || groupWidth <= 0) {
            return;
        }

        // Keep enough trailing groups so the viewport stays filled across one full loop.
        const neededGroups = Math.max(2, Math.ceil(viewportWidth / groupWidth) + 1);
        const existingClones = track.querySelectorAll('._trao_client_group[data-clone="true"]');
        const neededClones = neededGroups - 1;

        if (existingClones.length < neededClones) {
            for (let i = existingClones.length; i < neededClones; i += 1) {
                track.appendChild(createCloneGroup());
            }
        } else if (existingClones.length > neededClones) {
            for (let i = existingClones.length - 1; i >= neededClones; i -= 1) {
                existingClones[i].remove();
            }
        }

        if (Math.abs(groupWidth - lastShiftPx) > 0.5) {
            lastShiftPx = groupWidth;
            const durationSec = Math.max(12, groupWidth / SPEED_PX_PER_SEC);
            track.style.setProperty('--trao-marquee-shift', `-${groupWidth}px`);
            track.style.setProperty('--trao-marquee-duration', `${durationSec.toFixed(2)}s`);
        }

        carousel.classList.add('is-marquee-ready');
    };

    const scheduleSync = () => {
        if (resizeRafId) {
            cancelAnimationFrame(resizeRafId);
        }
        resizeRafId = requestAnimationFrame(() => {
            resizeRafId = 0;
            syncCarousel();
        });
    };

    syncCarousel();
    window.addEventListener('load', scheduleSync, { once: true });

    if (typeof ResizeObserver === 'function') {
        const observer = new ResizeObserver(scheduleSync);
        observer.observe(carousel);
    } else {
        window.addEventListener('resize', scheduleSync);
    }
}

initClientCarousel();