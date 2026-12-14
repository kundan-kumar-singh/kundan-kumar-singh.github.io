(function () {
    'use strict';
    var doc = document.documentElement;
    doc.classList.add('js');
    var $ = function (s, c) { return (c || document).querySelector(s); };
    var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
    var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var EMAIL = 'kundan_kumar_singh@outlook.com';

    $('#year').textContent = new Date().getFullYear();

    /* theme */
    function toggleTheme() {
        var light = doc.getAttribute('data-theme') === 'light';
        if (light) { doc.removeAttribute('data-theme'); } else { doc.setAttribute('data-theme', 'light'); }
        localStorage.setItem('theme', light ? 'dark' : 'light');
    }
    $('#theme-toggle').addEventListener('click', toggleTheme);

    /* scroll progress */
    var bar = $('#progress');
    function onScroll() {
        var h = doc.scrollHeight - window.innerHeight;
        bar.style.width = (h > 0 ? (window.scrollY / h) * 100 : 0) + '%';
    }
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    /* mobile menu */
    var links = $('#nav-links'), menuBtn = $('#menu-btn');
    menuBtn.addEventListener('click', function () {
        var open = links.classList.toggle('open');
        menuBtn.setAttribute('aria-expanded', open);
    });
    links.addEventListener('click', function () { links.classList.remove('open'); menuBtn.setAttribute('aria-expanded', false); });

    /* reveal + count-up */
    function countUp(el) {
        var end = parseInt(el.dataset.count, 10), suffix = el.dataset.suffix || '', t0 = null, dur = 1400;
        if (reduce) { return; }
        function step(t) {
            if (!t0) { t0 = t; }
            var p = Math.min((t - t0) / dur, 1), v = Math.round(end * (1 - Math.pow(1 - p, 3)));
            el.textContent = v.toLocaleString('en-US') + (p === 1 ? suffix : '');
            if (p < 1) { requestAnimationFrame(step); }
        }
        requestAnimationFrame(step);
    }
    if ('IntersectionObserver' in window) {
        var io = new IntersectionObserver(function (entries) {
            entries.forEach(function (e) {
                if (!e.isIntersecting) { return; }
                e.target.classList.add('in');
                var n = $('[data-count]', e.target);
                if (n) { countUp(n); }
                io.unobserve(e.target);
            });
        }, { threshold: 0.15 });
        $$('.reveal').forEach(function (el) { io.observe(el); });

        /* active nav link */
        var map = {};
        $$('.nav-links a').forEach(function (a) { map[a.getAttribute('href').slice(1)] = a; });
        var so = new IntersectionObserver(function (entries) {
            entries.forEach(function (e) {
                if (e.isIntersecting && map[e.target.id]) {
                    $$('.nav-links a').forEach(function (a) { a.classList.remove('active'); });
                    map[e.target.id].classList.add('active');
                }
            });
        }, { rootMargin: '-45% 0px -50% 0px' });
        Object.keys(map).forEach(function (id) { var s = document.getElementById(id); if (s) { so.observe(s); } });
    } else {
        $$('.reveal').forEach(function (el) { el.classList.add('in'); });
    }

    /* card spotlight */
    document.addEventListener('pointermove', function (e) {
        var c = e.target.closest && e.target.closest('.spot');
        if (!c) { return; }
        var r = c.getBoundingClientRect();
        c.style.setProperty('--mx', (e.clientX - r.left) + 'px');
        c.style.setProperty('--my', (e.clientY - r.top) + 'px');
    });

    /* copy email */
    function copyEmail() {
        var label = $('#copy-email span');
        function done() { label.textContent = 'Copied!'; setTimeout(function () { label.textContent = 'Copy email'; }, 1800); }
        if (navigator.clipboard) { navigator.clipboard.writeText(EMAIL).then(done); } else { done(); }
    }
    $('#copy-email').addEventListener('click', copyEmail);

    /* contact form (Formspree, no page reload) */
    var form = $('#contact-form'), status = $('#form-status');
    form.addEventListener('submit', function (e) {
        e.preventDefault();
        status.style.color = '';
        status.textContent = 'Sending…';
        fetch(form.action, { method: 'POST', body: new FormData(form), headers: { Accept: 'application/json' } })
            .then(function (r) {
                if (!r.ok) { throw new Error(); }
                form.reset();
                status.textContent = 'Thanks — your message is on its way.';
            })
            .catch(function () {
                status.style.color = 'var(--accent)';
                status.textContent = 'Something went wrong. Please email me directly.';
            });
    });

    /* command palette */
    var dlg = $('#palette'), input = $('#pal-input'), list = $('#pal-list'), sel = 0, shown = [];
    var cmds = [
        { t: 'About', k: 'section', f: function () { go('#about'); } },
        { t: 'Experience', k: 'section', f: function () { go('#experience'); } },
        { t: 'Selected work', k: 'section', f: function () { go('#work'); } },
        { t: 'Toolbox', k: 'section', f: function () { go('#skills'); } },
        { t: 'Contact', k: 'section', f: function () { go('#contact'); } },
        { t: 'Open resume (PDF)', k: 'link', f: function () { window.open('assets/kundan_resume.pdf', '_blank'); } },
        { t: 'GitHub profile', k: 'link', f: function () { window.open('https://github.com/kundan-kumar-singh', '_blank'); } },
        { t: 'LinkedIn profile', k: 'link', f: function () { window.open('https://www.linkedin.com/in/kundan--singh/', '_blank'); } },
        { t: 'Copy email address', k: 'action', f: copyEmail },
        { t: 'Toggle light / dark theme', k: 'action', f: toggleTheme }
    ];
    function go(h) { var el = $(h); if (el) { el.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' }); } }
    function render() {
        var q = input.value.trim().toLowerCase();
        shown = cmds.filter(function (c) { return c.t.toLowerCase().indexOf(q) !== -1; });
        sel = Math.min(sel, Math.max(shown.length - 1, 0));
        list.innerHTML = '';
        shown.forEach(function (c, i) {
            var li = document.createElement('li');
            li.setAttribute('role', 'option');
            li.setAttribute('aria-selected', i === sel);
            li.innerHTML = '<span></span><small>' + c.k + '</small>';
            li.firstChild.textContent = c.t;
            li.addEventListener('click', function () { run(i); });
            li.addEventListener('mousemove', function () { sel = i; mark(); });
            list.appendChild(li);
        });
    }
    function mark() { $$('li', list).forEach(function (li, i) { li.setAttribute('aria-selected', i === sel); }); }
    function run(i) { var c = shown[i]; if (!c) { return; } dlg.close(); c.f(); }
    function openPalette() {
        if (typeof dlg.showModal !== 'function') { return; }
        input.value = ''; sel = 0; render(); dlg.showModal(); input.focus();
    }
    $('#open-palette').addEventListener('click', openPalette);
    input.addEventListener('input', function () { sel = 0; render(); });
    input.addEventListener('keydown', function (e) {
        if (e.key === 'ArrowDown') { e.preventDefault(); sel = (sel + 1) % (shown.length || 1); mark(); }
        else if (e.key === 'ArrowUp') { e.preventDefault(); sel = (sel - 1 + shown.length) % (shown.length || 1); mark(); }
        else if (e.key === 'Enter') { e.preventDefault(); run(sel); }
    });
    dlg.addEventListener('click', function (e) { if (e.target === dlg) { dlg.close(); } });
    document.addEventListener('keydown', function (e) {
        if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
            e.preventDefault();
            if (dlg.open) { dlg.close(); } else { openPalette(); }
        }
    });
})();
