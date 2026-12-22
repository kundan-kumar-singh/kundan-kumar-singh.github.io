// Lamplighter rules, kept free of the page so they can be tested on their own.
export const NIGHT = 75;            // seconds from 9 pm to 6 am
const FILL = 0.045;                 // darkness added per dark lamp per second
const DRAIN = 0.05;                 // darkness removed per second while every lamp works
const lerp = (a, b, p) => a + (b - a) * p;

const lamp = () => ({ state: 'on', need: 0, timer: 0, stubborn: false });

export function createNight(rand = Math.random, max = 9) {
    return { max, t: 0, lamps: Array.from({ length: 5 }, lamp), dark: 0, next: 1.5, surge: 1, over: false, won: false, rand };
}

// 5 lamps at first, one more at 11 pm, 1 am, 3 am and 4 am, up to max
export const lampCount = (t, max = 9) => { const h = t / NIGHT * 9; return Math.min(max, 5 + (h >= 2) + (h >= 4) + (h >= 6) + (h >= 7)); };

function fail(n, i) {
    const p = n.t / NIGHT, l = n.lamps[i];
    l.stubborn = p > 0.45 && n.rand() < 0.2;
    l.state = 'flicker';
    l.need = l.stubborn ? 3 : 1;
    l.timer = lerp(2.6, 1.3, p) * (l.stubborn ? 1.4 : 1);
}

export function tick(n, dt) {
    const ev = [];
    if (n.over) return ev;
    n.t += dt;
    const p = Math.min(n.t / NIGHT, 1);
    while (n.lamps.length < lampCount(n.t, n.max)) { n.lamps.push(lamp()); ev.push({ type: 'newlamp', i: n.lamps.length - 1 }); }
    n.lamps.forEach((l, i) => {
        if (l.state !== 'flicker') return;
        l.timer -= dt;
        if (l.timer <= 0) { l.state = 'dark'; l.need = l.stubborn ? 3 : 2; ev.push({ type: 'dark', i }); }
    });
    n.next -= dt;
    if (n.next <= 0) {
        const times = p > 0.4 && n.rand() < 0.25 ? 2 : 1;
        for (let k = 0; k < times; k++) {
            const on = n.lamps.map((l, i) => l.state === 'on' ? i : -1).filter(i => i >= 0);
            if (!on.length) break;
            const i = on[Math.floor(n.rand() * on.length)];
            fail(n, i); ev.push({ type: 'flicker', i });
        }
        n.next = lerp(2.0, 0.7, p) * (0.7 + 0.6 * n.rand());
    }
    const dark = n.lamps.filter(l => l.state === 'dark').length;
    n.dark = Math.min(1, Math.max(0, n.dark + (dark ? dark * FILL : -DRAIN) * dt));
    if (n.dark >= 1) { n.over = true; ev.push({ type: 'lost' }); }
    else if (n.t >= NIGHT) { n.over = true; n.won = true; ev.push({ type: 'won' }); }
    return ev;
}

// Returns true once the lamp is working again
export function tap(n, i) {
    const l = n.lamps[i];
    if (n.over || !l || l.state === 'on') return false;
    if (--l.need > 0) return false;
    Object.assign(l, lamp());
    return true;
}

export function surge(n) {
    if (n.over || n.surge < 1) return false;
    n.lamps.forEach(l => Object.assign(l, lamp()));
    n.surge = 0;
    return true;
}

// 0 -> "9:00 pm", NIGHT -> "6:00 am", shown in 10-minute steps
export function clock(t) {
    const m = 21 * 60 + Math.floor(Math.min(t, NIGHT) / NIGHT * 54) * 10;
    const h = Math.floor(m / 60) % 24, mm = String(m % 60).padStart(2, '0');
    return `${h % 12 || 12}:${mm} ${h < 12 ? 'am' : 'pm'}`;
}
