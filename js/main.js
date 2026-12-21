(function () {
    'use strict';
    var doc = document.documentElement;
    document.querySelector('#theme-toggle').addEventListener('click', function () {
        var light = doc.getAttribute('data-theme') === 'light';
        if (light) { doc.removeAttribute('data-theme'); } else { doc.setAttribute('data-theme', 'light'); }
        localStorage.setItem('theme', light ? 'dark' : 'light');
    });
})();
