const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)], NS = 'http://www.w3.org/2000/svg';
const clamp = v => Math.min(1, Math.max(0, v)), ease = v => v * v * (3 - 2 * v);
// split headings into letters (overlapping pieces stay together, so holes are kept)
$$('.title path,.head path,.ah path').forEach(p => {
    const parts = p.getAttribute('d').split(/(?=M)/).map(d => { const e = document.createElementNS(NS, 'path'); e.setAttribute('d', d); p.parentNode.appendChild(e); const b = e.getBBox(); e.remove(); return { d, a: b.x, b: b.x + b.width }; }).sort((x, y) => x.a - y.a);
    const L = [];
    for (const q of parts) {
        const l = L[L.length - 1];
        if (l && q.a < l.b - 4) {
            l.d += q.d;
            l.b = Math.max(l.b, q.b);
        }
        else
            L.push({ ...q });
    }
    L.forEach((l, i) => { const e = p.cloneNode(); e.setAttribute('d', l.d); e.classList.add('letter'); e.style.animationDelay = `${i * .08}s`; p.before(e); });
    p.remove();
});
// menu: About opens its own page, the other items return to the home page
// projects page: one button shows its category, pressing it again shows everything
const grid = $('#grid'), works = $$('.pc'), filters = $$('.filter:not(.back)');
let chosen = '';
function show(cat) {
    chosen = cat;
    filters.forEach(f => { f.classList.toggle('on', f.dataset.cat == cat); f.setAttribute('aria-pressed', f.dataset.cat == cat); });
    const list = works.filter(c => !cat || c.dataset.cat == cat);
    works.forEach(c => {
        const i = list.indexOf(c);
        c.classList.toggle('off', i < 0);
        c.style.transform = cat && i >= 0 ? `translate(${720 + (i - (list.length - 1) / 2) * 344 - c.dataset.x}px,${504 - c.dataset.y}px)` : '';
    });
    grid.setAttribute('viewBox', `0 0 1440 ${cat ? 990 : 1904}`);
}
filters.forEach(f => { f.onclick = () => show(chosen == f.dataset.cat ? '' : f.dataset.cat); f.onkeydown = e => { if (e.key == 'Enter' || e.key == ' ') {
    e.preventDefault();
    f.onclick();
} }; });
const pages = $$('.page'), sync = () => { let on = false; pages.forEach(p => { const o = location.hash == '#' + p.id; p.classList.toggle('open', o); if (o) {
    on = true;
    p.scrollTop = 0;
    if (p.id == 'work')
        show('');
} }); document.documentElement.style.overflow = on ? 'hidden' : ''; };
addEventListener('hashchange', sync);
addEventListener('popstate', sync);
sync();
$$('.nav').forEach(n => n.onclick = () => {
    const go = n.dataset.go;
    if (go != 'hero') {
        location.hash = go == 'projects' ? 'work' : go;
        return;
    }
    if (location.hash) {
        history.pushState('', document.title, location.pathname + location.search);
        sync();
    }
    document.getElementById(go).scrollIntoView({ behavior: 'smooth' });
});
// loader: star circles the ring, then the top star grows into the home page
const load = $('#load'), orb = $('#orb'), big = $('#big'), t0 = performance.now(), th = -19.4 * Math.PI / 180;
const pt = u => { const x = 219 * Math.cos(u), y = 72 * Math.sin(u); return [724 + x * Math.cos(th) - y * Math.sin(th), 486 + x * Math.sin(th) + y * Math.cos(th)]; };
function intro(t) {
    const s = (t - t0) / 1000, u = .1 + ease(clamp(s / 2.6)) * Math.PI * 4, [x, y] = pt(u);
    orb.setAttribute('transform', `translate(${x - 930} ${y - 423})`);
    const z = clamp((s - 2.7) / 1.1), k = 1 + z * z * z * 70;
    big.setAttribute('transform', `translate(720 333) rotate(${z * 90}) scale(${k}) translate(-720 -333)`);
    if (s < 3.8)
        requestAnimationFrame(intro);
    else {
        load.style.opacity = 0;
        document.body.classList.remove('wait');
        setTimeout(() => load.remove(), 800);
    }
}
requestAnimationFrame(intro);
// the original dome artwork, turned around its own sphere
const cv = $('#ball'), gl = cv.getContext('webgl', { premultipliedAlpha: false });
let uRot, ready = false;
const sh = (k, s) => { const o = gl.createShader(k); gl.shaderSource(o, s); gl.compileShader(o); return o; }, pr = gl.createProgram();
gl.attachShader(pr, sh(35633, 'attribute vec2 a;void main(){gl_Position=vec4(a,0,1);}'));
gl.attachShader(pr, sh(35632, `precision highp float;uniform sampler2D t;uniform float r;
void main(){vec2 p=vec2(gl_FragCoord.x-687.,807.-(932.-gl_FragCoord.y))/710.;float d=length(p);if(d>1.)discard;
float z=sqrt(1.-d*d),a=-.09,y=p.y*cos(a)+z*sin(a),f=z*cos(a)-p.y*sin(a);
float lat=degrees(asin(clamp(y,-1.,1.))),u=fract((atan(p.x,f)+r)/6.2831853+.5);
gl_FragColor=vec4(texture2D(t,vec2(u,(90.-lat)/110.)).rgb,smoothstep(1.,.996,d));}`));
gl.linkProgram(pr);
gl.useProgram(pr);
gl.bindBuffer(34962, gl.createBuffer());
gl.bufferData(34962, new Float32Array([-1, -1, 3, -1, -1, 3]), 35044);
gl.enableVertexAttribArray(0);
gl.vertexAttribPointer(0, 2, 5126, false, 0, 0);
uRot = gl.getUniformLocation(pr, 'r');
const art = new Image();
art.onload = () => { gl.bindTexture(3553, gl.createTexture()); gl.texImage2D(3553, 0, 6408, 6408, 5121, art); [10241, 10240].forEach(k => gl.texParameteri(3553, k, 9729)); [10242, 10243].forEach(k => gl.texParameteri(3553, k, 33071)); ready = true; };
art.src = document.getElementById('globe-image').src;
// progress through the stretch where the element stays pinned
const prog = id => { const s = document.getElementById(id), el = s.matches('#spin') ? $('#ball') : s.querySelector('.pin'), r = s.getBoundingClientRect(); return clamp((parseFloat(getComputedStyle(el).top) - r.top) / (r.height - el.offsetHeight)); };
// hold on each stop, then glide to the next
const stepped = q => Math.floor(q) + ease(clamp((q % 1 - .2) / .6));
// categories: a queue, one card at a time in the middle
const cards = $$('.card'), cs = $('#cs'), W = [211, 211, 422, 218, 218];
let front = -1, rot = 0;
function cat() {
    const f = stepped(prog('cats') * (cards.length - 1));
    cards.forEach((c, i) => {
        const d = i - f, a = Math.abs(d), [x, y] = c.dataset.c.split(' ').map(Number);
        const nx = 720 + Math.sign(d) * (a < 1 ? a * 370 : 370 + (a - 1) * 245), s = (210 + 230 * ease(clamp(1 - a))) / W[i];
        c.setAttribute('transform', `translate(${nx} 2500) scale(${s}) translate(${-x} ${-y})`);
        c.style.opacity = clamp(3 - a);
    });
    const n = Math.round(f);
    if (n !== front) {
        front = n;
        [...cards.keys()].sort((a, b) => Math.abs(b - n) - Math.abs(a - n)).forEach(i => cs.appendChild(cards[i]));
    }
}
// tools: scroll moves them one by one along the arc
const tools = $$('.tool');
function orbit() {
    const n = tools.length, step = stepped(prog('tools') * (n - 1)), gap = 180 / n;
    tools.forEach((g, i) => {
        const j = ((i - step + n / 2) % n + n) % n, a = 180 - j * gap, rad = a * Math.PI / 180, [x, y] = g.dataset.c.split(' ').map(Number);
        const near = clamp(1 - Math.abs(a - 90) / gap), base = [234, 171, 142, 122, 122, 142, 171][i], size = 130 + 105 * ease(near);
        g.setAttribute('transform', `translate(${720 + 643 * Math.cos(rad)} ${4036 - 750 * Math.sin(rad)}) scale(${size / base}) translate(${-x} ${-y})`);
        g.style.opacity = clamp(Math.min(j, n - j) * 3);
    });
}
// final renders: each scroll step flips the front picture to the left and brings the next one in
function gallery() {
    const page = $('.page.open'), gal = page && page.querySelector('.gal');
    if (!gal)
        return;
    const slides = gal.querySelectorAll('.slide'), r = gal.getBoundingClientRect(), n = slides.length;
    const target = Math.min(n - 1, Math.floor(clamp(-r.top / (r.height - gal.firstElementChild.offsetHeight)) * n));
    gal.at = (gal.at || 0) + (target - (gal.at || 0)) * .09;
    const f = gal.at;
    slides.forEach((s, i) => {
        const d = i - f, a = Math.abs(d), k = Math.sign(d), x = k * (a < 1 ? a * 64 : 64 + (a - 1) * 9);
        s.style.transform = `translateX(${x}%) scale(${1 - .55 * Math.min(a, 1)}) rotateY(${-55 * Math.max(-1, Math.min(1, d))}deg)`;
        s.style.opacity = clamp(3 - a);
        s.style.zIndex = 100 - Math.round(a * 10);
    });
}
// clicking a 3D card opens its page; the 3D button there leads back
const openPage = id => { location.hash = id; };
$$('.pc[data-open]').forEach(c => { c.onclick = () => openPage(c.dataset.open); c.onkeydown = e => { if (e.key == 'Enter')
    c.onclick(); }; });
$$('.back').forEach(b => { b.onclick = () => { history.pushState('', '', '#work'); sync(); show('3d'); }; b.onkeydown = e => { if (e.key == 'Enter')
    b.onclick(); }; });
// the summary boxes play whenever they scroll into view
const seen = new IntersectionObserver(es => es.forEach(e => { if (e.intersectionRatio >= .3)
    e.target.classList.add('in');
else if (!e.isIntersecting)
    e.target.classList.remove('in'); }), { threshold: [0, .3] });
$$('.summary').forEach(s => seen.observe(s));
function frame() { rot += (prog('spin') * Math.PI - rot) * .1; if (ready) {
    gl.uniform1f(uRot, rot);
    gl.drawArrays(4, 0, 3);
} cat(); orbit(); gallery(); trail(); requestAnimationFrame(frame); }
// sections play their entrance when they come into view
const io = new IntersectionObserver(es => es.forEach(e => e.target.classList.toggle('in', e.isIntersecting)), { threshold: .2 });
$$('.sitefoot').forEach(f => io.observe(f));
// headings play once and then stay still
const once = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) {
    e.target.querySelectorAll('.head').forEach(h => h.classList.add('in'));
    once.unobserve(e.target);
} }), { threshold: .1 });
$$('.head').forEach(h => once.observe(h.ownerSVGElement));
// star cursor with a trail and a click burst; navy over the yellow footer
const cur = $('#cur'), star = () => { const e = cur.cloneNode(true); e.removeAttribute('id'); e.setAttribute('class', 'trail'); document.body.appendChild(e); return e; };
const tr = [0, 1, 2, 3, 4].map(() => ({ e: star(), x: -99, y: -99 }));
let mx = -99, my = -99;
const dark = y => { const f = $('.page.open') ? $('.page.open .sitefoot') : $('#foot'); return !!f && y > f.getBoundingClientRect().top; };
function trail() { let x = mx, y = my; tr.forEach((o, i) => { o.x += (x - o.x) * .35; o.y += (y - o.y) * .35; x = o.x; y = o.y; o.e.style.transform = `translate(${o.x}px,${o.y}px) scale(${1 - i * .17})`; o.e.style.opacity = Math.hypot(mx - o.x, my - o.y) > 6 ? .8 : 0; o.e.classList.toggle('dark', dark(o.y)); }); cur.classList.toggle('dark', dark(my)); }
addEventListener('pointermove', e => { if (e.pointerType != 'mouse')
    return; mx = e.clientX; my = e.clientY; [cur, ...tr.map(o => o.e)].forEach(s => s.style.display = 'block'); cur.style.transform = `translate(${mx}px,${my}px)`; cur.classList.toggle('big', !!e.target.closest('.nav,.letter,.hello,.card,.tool,.me,.pill,#send,.pc')); });
addEventListener('pointerdown', e => {
    if (e.pointerType != 'mouse')
        return;
    for (let i = 0; i < 8; i++) {
        const s = star(), a = i * Math.PI / 4;
        s.style.display = 'block';
        if (dark(e.clientY))
            s.classList.add('dark');
        s.animate([{ transform: `translate(${e.clientX}px,${e.clientY}px)`, opacity: 1 }, { transform: `translate(${e.clientX + 60 * Math.cos(a)}px,${e.clientY + 60 * Math.sin(a)}px) scale(.2)`, opacity: 0 }], { duration: 550, easing: 'ease-out' }).onfinish = () => s.remove();
    }
});
requestAnimationFrame(frame);
// contact form: FormSubmit forwards each message to this inbox
const EMAIL = 'majodtabbakh@gmail.com';
const form = $('#form'), say = m => $('#status').textContent = m, fields = [...form.querySelectorAll('input,textarea')];
let busy = false;
async function send() {
    if (busy)
        return;
    fields.forEach(f => f.classList.toggle('bad', !f.value.trim() || !f.checkValidity()));
    if (form.querySelector('.bad'))
        return say('Please fill in every field correctly.');
    if (!EMAIL)
        return say('The inbox is not connected yet.');
    if (location.protocol == 'file:')
        return say('Put the site online first: a local file cannot send.');
    busy = true;
    say('Sending…');
    try {
        const r = await fetch('https://formsubmit.co/ajax/' + EMAIL, { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify(Object.fromEntries(fields.map(f => [f.name, f.value]))) });
        const d = await r.json();
        if (!r.ok || String(d.success) != 'true')
            throw d;
        form.reset();
        say('Message sent. Thank you!');
    }
    catch (e) {
        say(/activat/i.test(e && e.message) ? 'Activate the form from the email sent to your Gmail, then retry.' : 'Could not send. Please try again.');
    }
    busy = false;
}
$('#send').onclick = send;
$('#send').onkeydown = e => { if (e.key == 'Enter' || e.key == ' ') {
    e.preventDefault();
    send();
} };
form.onsubmit = e => { e.preventDefault(); send(); };
form.onkeydown = e => { if (e.key == 'Enter' && e.target.tagName == 'INPUT') {
    e.preventDefault();
    send();
} };
