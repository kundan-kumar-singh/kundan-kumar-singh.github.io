(function () {
    'use strict';
    var doc = document.documentElement;
    var toggle = document.querySelector('#theme-toggle');
    var meta = document.querySelector('meta[name="theme-color"]');
    var status = document.querySelector('#status');

    function sync() {
        var light = doc.getAttribute('data-theme') === 'light';
        toggle.setAttribute('aria-pressed', String(!light));
        meta.setAttribute('content', light ? '#f6f3ee' : '#0a0b0d');
    }
    sync();
    toggle.addEventListener('click', function () {
        var light = doc.getAttribute('data-theme') === 'light';
        if (light) { doc.removeAttribute('data-theme'); } else { doc.setAttribute('data-theme', 'light'); }
        localStorage.setItem('theme', light ? 'dark' : 'light');
        sync();
    });

    document.querySelectorAll('.copy-email').forEach(function (btn) {
        var label = btn.querySelector('span');
        var text = label.textContent;
        btn.addEventListener('click', function () {
            var email = btn.getAttribute('data-email');
            var done = function (msg) {
                label.textContent = msg;
                status.textContent = msg === 'Copied' ? 'Email address copied' : 'Email address: ' + email;
                setTimeout(function () { label.textContent = text; }, 2000);
            };
            if (navigator.clipboard) {
                navigator.clipboard.writeText(email).then(function () { done('Copied'); }, function () { done(email); });
            } else {
                done(email);
            }
        });
    });

    // Sections fade in once as they scroll into view; without IntersectionObserver they are simply shown.
    var items = document.querySelectorAll('.reveal');
    if ('IntersectionObserver' in window) {
        var io = new IntersectionObserver(function (entries) {
            entries.forEach(function (e) {
                if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
            });
        }, { rootMargin: '0px 0px -10% 0px' });
        items.forEach(function (el) { io.observe(el); });
    } else {
        items.forEach(function (el) { el.classList.add('in'); });
    }
})();
