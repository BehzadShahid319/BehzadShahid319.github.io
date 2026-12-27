const portfolio = document.querySelector('#portfolio .carousel-container');

portfolio.addEventListener('wheel', (event) => {
    if (event.ctrlKey || portfolio.scrollWidth <= portfolio.clientWidth) return;

    event.preventDefault();
    const delta = Math.abs(event.deltaX) > Math.abs(event.deltaY) ? event.deltaX : event.deltaY;
    const unit = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? portfolio.clientWidth : 1;

    // Let small wheel movements accumulate without snapping back between ticks.
    portfolio.style.scrollSnapType = 'none';
    portfolio.scrollBy({ left: delta * unit, behavior: 'instant' });
}, { passive: false });

// Restore the original snap behavior for touch and scrollbar interaction.
portfolio.addEventListener('pointerdown', (event) => {
    if (event.pointerType === 'touch' || event.target === portfolio) {
        portfolio.style.removeProperty('scroll-snap-type');
    }
});

// Load only the video the visitor chooses.
portfolio.addEventListener('click', (event) => {
    const preview = event.target.closest('.video-preview');
    if (!preview || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    const player = document.createElement('iframe');
    const url = new URL(preview.href);
    url.searchParams.set('autoplay', '1');
    player.title = preview.getAttribute('aria-label');
    player.allow = 'autoplay; fullscreen';
    player.src = url.href;
    preview.replaceWith(player);
    player.focus({ preventScroll: true });
});

const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const backToTopButton = document.getElementById('backToTop');
function updateBackToTop() {
    backToTopButton.style.display = window.scrollY > 350 ? 'block' : 'none';
}
window.addEventListener('scroll', updateBackToTop, { passive: true });
updateBackToTop();
backToTopButton.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: reducedMotion.matches ? 'instant' : 'smooth' });
});

// Stagger visible cards on arrival and reveal later sections once on scroll.
if (!reducedMotion.matches && 'IntersectionObserver' in window) {
    const observer = new IntersectionObserver((entries) => {
        for (const entry of entries) {
            if (!entry.isIntersecting) continue;
            observer.unobserve(entry.target);
            entry.target.classList.add('reveal');
        }
    }, { rootMargin: '0px 0px 60px' });
    const sections = Array.from(document.querySelectorAll('.content > div'));
    const bounds = sections.map(section => section.getBoundingClientRect());
    sections.forEach((section, index) => {
        if (bounds[index].top >= window.innerHeight) {
            observer.observe(section);
        } else if (bounds[index].bottom > 0 && window.scrollY === 0) {
            section.style.setProperty('--intro-delay', Math.min(90 * (index + 1), 360) + 'ms');
            section.classList.add('intro-card');
        }
    });
}

//Hamburger Menu
function toggleSidebar() {
    document.getElementById("sidebar").classList.toggle("active");
}

// Auto-hide sidebar on mobile when a link is clicked
document.querySelectorAll(".sidebar a").forEach(link => {
    link.addEventListener("click", function () {
        if (window.innerWidth <= 768) { // Only hide in mobile view
            document.getElementById("sidebar").classList.remove("active");
        }
    });
});

const languageToggle = document.getElementById('language-toggle');
const translations = [];
const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
while (walker.nextNode()) {
    const node = walker.currentNode;
    const english = node.data;
    const key = english.trim().replace(/\s+/g, ' ');
    if (Object.hasOwn(chineseText, key)) {
        const chinese = english.replace(english.trim(), chineseText[key]);
        translations.push(useChinese => { node.data = useChinese ? chinese : english; });
    }
}

for (const attribute of ['alt', 'title', 'aria-label']) {
    document.querySelectorAll('[' + attribute + ']').forEach(element => {
        const english = element.getAttribute(attribute);
        const chinese = english.startsWith('Play ') ? '播放 ' + english.slice(5) : chineseText[english];
        if (chinese) translations.push(useChinese => element.setAttribute(attribute, useChinese ? chinese : english));
    });
}

function setLanguage(language) {
    const useChinese = language === 'zh-Hans';
    document.documentElement.lang = language;
    translations.forEach(apply => apply(useChinese));
    document.querySelectorAll('.carousel-card iframe').forEach(player => {
        const name = player.title.replace(/^(Play |播放 )/, '');
        player.title = (useChinese ? '播放 ' : 'Play ') + name;
    });
    languageToggle.lang = useChinese ? 'en' : 'zh-Hans';
    languageToggle.textContent = useChinese ? 'English' : '简体中文';
}

try {
    if (localStorage.getItem('resume-language') === 'zh-Hans') setLanguage('zh-Hans');
} catch { /* Storage may be unavailable in private browsing. */ }

languageToggle.addEventListener('click', () => {
    const language = document.documentElement.lang === 'en' ? 'zh-Hans' : 'en';
    setLanguage(language);
    try { localStorage.setItem('resume-language', language); } catch { /* Session-only choice. */ }
});
