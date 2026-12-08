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

function initWhatWeBuildTabs() {
    const tabList = document.querySelector('._trao_wwb_tabs');
    const panel = document.getElementById('traoWwbPanel');

    if (!tabList || !panel) {
        return;
    }

    const tabs = Array.from(tabList.querySelectorAll('._trao_wwb_tab'));
    const titleEl = panel.querySelector('._trao_wwb_title');
    const descEl = panel.querySelector('._trao_wwb_desc');
    const imgEl = panel.querySelector('._trao_wwb_img');

    const tabData = {
        agents: {
            title: 'Most AI responds. Ours executes.',
            desc: 'We build multi-agent systems that reason across your data, access your tools, and run complex workflows end-to-end — delivering real business value.',
            img: './assets/Images/wwb_ai_agents.svg',
            alt: 'AI Agents multi-agent workflow workspace preview'
        },
        gtm: {
            title: 'Pipeline & operations on autopilot.',
            desc: 'We connect your CRM, outreach, and internal operations into automated workflows that qualify leads, enrich accounts, and eliminate manual handoffs.',
            img: './assets/Images/wwb_gtm_ops.svg',
            alt: 'GTM and Ops Automation workflow pipeline preview'
        },
        intelligence: {
            title: 'Turn scattered knowledge into instant answers.',
            desc: 'We unify documents, warehouses, and internal tools behind secure retrieval and analytics interfaces so teams decide with full context.',
            img: './assets/Images/wwb_enterprise_intelligence.svg',
            alt: 'Enterprise Intelligence cited search and analytics preview'
        },
        products: {
            title: 'From zero to production-grade AI software.',
            desc: 'We design and engineer customer-facing AI applications built for reliability, low latency, guardrails, and measurable user adoption.',
            img: './assets/Images/wwb_ai_native_products.svg',
            alt: 'AI-Native Products workspace and architecture preview'
        }
    };

    const activateTab = (tab) => {
        const key = tab.dataset.wwbTab;
        const data = tabData[key];
        if (!data) {
            return;
        }

        tabs.forEach((item) => {
            const isSelected = item === tab;
            item.classList.toggle('is-active', isSelected);
            item.setAttribute('aria-selected', String(isSelected));
        });

        panel.setAttribute('aria-labelledby', tab.id);
        if (titleEl) {
            titleEl.textContent = data.title;
        }
        if (descEl) {
            descEl.textContent = data.desc;
        }
        if (imgEl) {
            imgEl.src = data.img;
            imgEl.alt = data.alt;
        }
    };

    tabs.forEach((tab, index) => {
        tab.addEventListener('click', () => activateTab(tab));

        tab.addEventListener('keydown', (event) => {
            if (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft') {
                return;
            }
            event.preventDefault();
            const dir = event.key === 'ArrowRight' ? 1 : -1;
            const nextTab = tabs[(index + dir + tabs.length) % tabs.length];
            nextTab.focus();
            activateTab(nextTab);
        });
    });
}

initWhatWeBuildTabs();