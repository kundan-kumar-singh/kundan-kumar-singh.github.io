import { createNight, tick, tap, surge, clock, NIGHT } from './logic.js';

const $ = id => document.getElementById(id);
const stage = $('stage'), lampsEl = $('lamps'), card = $('card'), surgeBtn = $('surge');
const KEY = 'lamplighter-best';
let night = null, last = 0, raf = 0;

const say = text => { $('say').textContent = text; };
const bestText = () => {
    const b = Number(localStorage.getItem(KEY) || 0);
    return b ? `Your best: ${b >= NIGHT ? 'sunrise' : 'until ' + clock(b)}` : '';
};
$('best').textContent = bestText();

function addLamp(i) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'lamp on';
    b.innerHTML = '<span class="beam"></span><span class="pool"></span><span class="refl"></span><span class="halo"></span>' +
        '<svg class="lantern" viewBox="0 0 40 260" aria-hidden="true"><path class="iron" d="M11 260h18l-3-12h-12zM15 248h10l-1-10h-8zM18.2 62h3.6v176h-3.6zM14 58h12v5h-12zM16 54h8l2 4h-12z"/><path class="hi" d="M18.6 64h.9v172h-.9z"/><path class="glass" d="M12 24h16l-2.5 28h-11z"/><path class="lit" d="M12 24h16l-2.5 28h-11z"/><path class="iron" d="M9 24l11-12 11 12zM19 6h2v7h-2zM13 52h14v3h-14zM19.4 24h1.2v28h-1.2z"/><circle class="iron" cx="20" cy="5" r="2.2"/></svg><span class="ring"></span><span class="pips"></span>' +
        `<span class="key" aria-hidden="true">${i + 1}</span>`;
    b.addEventListener('click', () => fix(i));
    lampsEl.append(b);
}

function render() {
    night.lamps.forEach((l, i) => {
        if (!lampsEl.children[i]) addLamp(i);
        const b = lampsEl.children[i];
        const cls = `lamp ${l.state}${l.stubborn && l.state !== 'on' ? ' stubborn' : ''}${b.classList.contains('fixed') ? ' fixed' : ''}`;
        if (b.className !== cls) b.className = cls;
        const pips = l.state === 'on' ? 0 : l.need;
        const p = b.querySelector('.pips');
        if (p.childElementCount !== pips) p.innerHTML = '<i></i>'.repeat(pips);
        const label = `Lamp ${i + 1}, ${l.state === 'on' ? 'lit' : l.state === 'flicker' ? 'flickering' : 'dark'}${pips ? `, ${pips} tap${pips > 1 ? 's' : ''} to fix` : ''}`;
        if (b.getAttribute('aria-label') !== label) b.setAttribute('aria-label', label);
    });
    $('clock').textContent = clock(night.t);
    $('meter-fill').style.width = night.dark * 100 + '%';
    $('meter').setAttribute('aria-valuenow', Math.round(night.dark * 100));
    stage.style.setProperty('--dim', night.dark.toFixed(3));
    surgeBtn.disabled = night.over || night.surge < 1;
}

function fix(i) {
    if (!night || !tap(night, i)) return render();
    const b = lampsEl.children[i];
    b.classList.add('fixed');
    setTimeout(() => b.classList.remove('fixed'), 350);
    render();
}

function frame(now) {
    const dt = Math.min((now - last) / 1000, 0.1);   // a slow frame never skips ahead more than 0.1 s
    last = now;
    for (const e of tick(night, dt)) {
        if (e.type === 'flicker') say(`Lamp ${e.i + 1} is flickering`);
        if (e.type === 'dark') say(`Lamp ${e.i + 1} went dark`);
        if (e.type === 'lost' || e.type === 'won') return end();
    }
    render();
    raf = requestAnimationFrame(frame);
}

function start() {
    night = createNight(Math.random, matchMedia('(max-width: 560px)').matches ? 7 : 9);   // 7 fit one row on a phone
    lampsEl.innerHTML = '';
    stage.classList.remove('sunrise');
    card.hidden = true;
    render();
    lampsEl.children[0].focus({ preventScroll: true });
    say('The night has started. Lamps will begin to flicker.');
    last = performance.now();
    raf = requestAnimationFrame(frame);
}

function end() {
    cancelAnimationFrame(raf);
    render();
    const reached = night.won ? NIGHT : night.t;
    if (reached > Number(localStorage.getItem(KEY) || 0)) localStorage.setItem(KEY, String(reached));
    if (night.won) stage.classList.add('sunrise');
    $('card-title').textContent = night.won ? 'Sunrise. You kept the lights on until 6 am.' : `The street went dark at ${clock(night.t).replace(' ', '\u00a0')}`;
    $('card-text').textContent = night.won ? 'Every lamp made it through the night.' : 'Fix flickering lamps early: a dark lamp takes twice the work.';
    $('best').textContent = bestText();
    $('start').textContent = 'Play again';
    $('card-link').hidden = false;
    card.hidden = false;
    $('start').focus({ preventScroll: true });
    say($('card-title').textContent);
}

$('start').addEventListener('click', start);
surgeBtn.addEventListener('click', () => { if (night && surge(night)) { say('Power surge. Every lamp is lit.'); render(); } });

document.addEventListener('keydown', e => {
    if (!night || night.over || e.metaKey || e.ctrlKey || e.altKey) return;
    if (/^[1-9]$/.test(e.key)) { e.preventDefault(); fix(Number(e.key) - 1); }
    else if (e.key === 's' || e.key === 'S') { e.preventDefault(); surgeBtn.click(); }
});

// Pause while the tab is hidden, so the street does not go dark unseen
document.addEventListener('visibilitychange', () => {
    if (!night || night.over) return;
    if (document.hidden) cancelAnimationFrame(raf);
    else { last = performance.now(); raf = requestAnimationFrame(frame); }
});
