// ═══════════════════════════════════════════════════════════════════
//  DIBUJOS DE LA ESCENA «FUERZAS Y LEYES DE NEWTON»
//  Pasados del boceto aprobado (capturas/escena-fuerzas/boceto.html, v2 con
//  las personas v3) a trazados sobre el lienzo de p5, con las mismas
//  coordenadas: mundo de 880 × 540, suelo en y = 420, 130 px por metro.
//  Perspectiva única: oblicua de gabinete (profundidad a 45° hacia arriba y a
//  la derecha, a mitad de escala). Luz desde arriba a la izquierda.
//  Usa forma(), R(), E(), T() y anchoT() de js/dibujo-comun.js.
// ═══════════════════════════════════════════════════════════════════

// Colores del boceto (los objetos no cambian con el tema)
const CO = {
    ink: '#071a2b', cyan: '#00c8ff', txt: '#eef7ff', mut: '#b5d3ec', cam: '#ffd84a',
    headBg: '#0e2238', headEdge: '#9fb9cc',
    F: '#ff8fd0', R: '#ffab5c', P: '#ff8f7f', N: '#c7b1ff', S: '#ffffff', V: '#5ee89a',
    Fp: '#b0287f', Rp: '#b4560a', Sp: '#24323f', Vp: '#178a55',
    A: '#ffa84d', B: '#6cb8ff', Ap: '#c25e00', Bp: '#1f6fae',
};
const INK = CO.ink;
const SW = 880, SH = 540;               // mundo (en unidades del boceto)
const YG = 420, DP = 0.5;               // suelo; profundidad oblicua
const CX_CAJA = 430, PX_CAJA = 130;     // x de la caja en pantalla y px por metro (Empujar)
let KT = 1;                             // factor de letra en el mundo (en el móvil el mundo se dibuja reducido)

// Degradados del boceto, en unidades de la caja de cada forma (como objectBoundingBox de SVG)
const rgba = (hex, a) => { const n = parseInt(hex.slice(1), 16); return `rgba(${n >> 16},${(n >> 8) & 255},${n & 255},${a})`; };
Object.assign(GR, {
    pared:     ['l', [0, 0, 0, 1], [[0, '#123456'], [0.55, '#1b4b74'], [1, '#1f5580']]],
    noche:     ['l', [0, 0, 0, 1], [[0, '#081a2e'], [0.7, '#13385c'], [1, '#2b6a96']]],
    acolchado: ['l', [0, 0, 0, 1], [[0, '#e8644a'], [1, '#b8432f']]],
    parquet:   ['l', [0, 0, 0, 1], [[0, '#b87a3e'], [0.5, '#d89a55'], [1, '#e9b26c']]],
    hieloS:    ['l', [0, 0, 0, 1], [[0, '#a9d2ee'], [0.6, '#d9effb'], [1, '#f4fbff']]],
    idealS:    ['l', [0, 0, 0, 1], [[0, '#4b3f9e'], [1, '#8f86e8']]],
    cementoS:  ['l', [0, 0, 0, 1], [[0, '#8a939b'], [0.6, '#9aa3ab'], [1, '#aab3ba']]],
    frenteS:   ['l', [0, 0, 0, 1], [[0, '#1a3550'], [1, '#0c1f33']]],
    cinta:     ['l', [0, 0, 0, 1], [[0, '#ffe066'], [0.5, '#ffd23f'], [1, '#e9b405']]],
    cajaF:     ['l', [0, 0, 1, 1], [[0, '#f2bf78'], [1, '#cf8a45']]],
    cajaT:     ['l', [0, 1, 1, 0], [[0, '#ffd896'], [1, '#f6c47c']]],
    cajaL:     ['l', [0, 0, 1, 0], [[0, '#b8742f'], [1, '#93561f']]],
    tabla:     ['l', [0, 0, 0, 1], [[0, '#e3a860'], [1, '#c47f3c']]],
    metal:     ['l', [0, 0, 1, 1], [[0, '#8aa0b2'], [1, '#3f5466']]],
    crono:     ['l', [0, 0, 0, 1], [[0, '#fbfdff'], [0.6, '#e3ebf2'], [1, '#c3d0dc']]],
    haz:       ['l', [0, 0, 0, 1], [[0, 'rgba(255,243,196,.30)'], [1, 'rgba(255,243,196,.04)']]],
    charco:    ['r', [0.5, 0.5, 0.5], [[0, 'rgba(255,244,207,.55)'], [0.6, 'rgba(255,244,207,.18)'], [1, 'rgba(255,244,207,0)']]],
    vineta:    ['r', [0.38, 0.62, 0.75], [[0.55, 'rgba(4,17,29,0)'], [1, 'rgba(4,17,29,.55)']]],
    dclBg:     ['r', [0.45, 0.4, 0.7], [[0, '#16283a'], [1, '#0d1824']]],
    cono:      ['l', [0, 0, 1, 0], [[0, 'rgba(191,233,255,.22)'], [1, 'rgba(191,233,255,.05)']]],
    vidrioV:   ['l', [0, 0, 1, 1], [[0, 'rgba(207,234,255,.30)'], [1, 'rgba(207,234,255,.08)']]],
    vallaP:    ['l', [0, 0, 1, 0], [[0, '#ffffff'], [1, '#dde8f1']]],
});

// Atajos: rectángulo, círculo y elipse con su caja (para los degradados)
const rect_ = (x, y, w, h, r, o) => forma(R(x, y, w, h, r), Object.assign({ bb: [x, y, w, h] }, o));
const circ_ = (cx, cy, r, o) => forma(E(cx, cy, r, r), Object.assign({ bb: [cx - r, cy - r, 2 * r, 2 * r] }, o));
const elip_ = (cx, cy, rx, ry, o) => forma(E(cx, cy, rx, ry), Object.assign({ bb: [cx - rx, cy - ry, 2 * rx, 2 * ry] }, o));
const f1 = (v, d = 1) => (v < -0.5 * Math.pow(10, -d) ? '−' : '') + Math.abs(v).toFixed(d).replace('.', i18n.lang === 'en' ? '.' : ',');
const ancho = (t, fs, w = 700, sys) => anchoT(t, { fs, w, sys });
// Grupo con transformación: o = { x, y, s, sx, sy, rot, op }
function grupo(o, fn) {
    const ctx = cx2(); ctx.save();
    if (o.x || o.y) ctx.translate(o.x || 0, o.y || 0);
    if (o.rot) ctx.rotate(o.rot);
    if (o.s || o.sx || o.sy) ctx.scale(o.sx || o.s || 1, o.sy || o.s || 1);
    if (o.op != null) ctx.globalAlpha *= o.op;
    try { fn(); } finally { ctx.restore(); }
}
// Polígono a partir de una lista de puntos
const poli = (pts) => 'M' + pts.map(p => p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join('L') + 'Z';
// Semilla fija por número entero (texturas que se mueven con el mundo)
const azar = (n) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };

// ═════════ PABELLÓN DE NOCHE (pared con paralaje 0,35) ═════════
function pared(xc, pista, px) {
    const off = -(xc * px * 0.35), m = (v, p) => ((v % p) + p) % p, wb = YG - 62;
    rect_(0, 0, SW, wb, 0, { f: 'g:pared' });
    // ventanales altos con cielo de noche
    const hh = pista ? 150 : 190;
    for (let i = -1; i < 5; i++) {
        const x = m(off, 260) + i * 260 - 40;
        rect_(x, 40, 170, hh, 10, { f: 'g:noche', s: INK, sw: 4 });
        let est = '', estB = '';
        for (let k = 0; k < 6; k++) {
            const sx = x + 18 + ((k * 53 + i * 31 + 1000) % 140), sy = 58 + ((k * 37 + i * 17 + 1000) % 90), r = k % 3 ? 1.2 : 1.8;
            (k % 2 ? est += E(sx, sy, r, r) : estB += E(sx, sy, r, r));
        }
        forma(est, { f: '#fff', op: 0.55 }); forma(estB, { f: '#fff', op: 0.85 });
        forma(`M${x + 85} 40V${40 + hh}M${x} ${pista ? 115 : 135}H${x + 170}`, { s: '#2c5f88', sw: 5 });
        forma(`M${x + 10} 52L${x + 60} ${30 + hh}`, { s: '#fff', sw: 10, op: 0.05 });
        rect_(x - 6, 36 + hh, 182, 10, 3, { f: '#2f6a96', s: INK, sw: 2.5 });
    }
    // banderines (a media opacidad: no compiten con la caja)
    forma(`M-10 26Q${SW / 2} 46 ${SW + 10} 26`, { s: '#0b2236', sw: 2 });
    const cols = ['#ffd84a', '#ff7a59', '#00c8ff', '#5ee89a'];
    const desf = Math.floor(off * 1.1 / 44);
    for (let i = 0; i < 24; i++) {
        const x = m(off * 1.1, 44) + i * 44 - 44;
        const y = 26 + 20 * Math.sin(Math.PI * Math.max(0, Math.min(1, (x + 10) / (SW + 20)))) * 0.98;
        const col = cols[(((i - desf) % 4) + 4) % 4];
        forma(`M${x} ${y}l16 0l-8 18z`, { f: col, s: INK, sw: 1.8, lj: 'round', op: 0.5 });
    }
    if (pista) {   // valla de la pista y cristal de protección
        rect_(-4, wb - 120, SW + 8, 70, 0, { f: 'g:vidrioV', s: '#9fd3f5', sw: 2, op: 0.9 });
        let post = '', bri = '';
        for (let i = -1; i < 6; i++) { const x = m(off * 2.4, 200) + i * 200; post += `M${x} ${wb - 120}V${wb - 50}`; bri += `M${x + 20} ${wb - 112}l40 54`; }
        forma(post, { s: '#9fd3f5', sw: 3, op: 0.7 }); forma(bri, { s: '#fff', sw: 5, op: 0.18 });
        rect_(-4, wb - 56, SW + 8, 56, 0, { f: '#f4f8fc', s: INK, sw: 3 });
        rect_(-4, wb - 60, SW + 8, 10, 4, { f: '#2f7fc4', s: INK, sw: 2.5 });
        rect_(-4, wb - 14, SW + 8, 14, 0, { f: '#ffd84a', s: INK, sw: 2.5 });
        let jun = '';
        for (let i = -1; i < 8; i++) { const x = m(off * 2.4, 140) + i * 140; jun += `M${x} ${wb - 50}V${wb - 14}`; }
        forma(jun, { s: '#c4d4e2', sw: 2 });
    } else {       // zócalo acolchado rojo del pabellón
        rect_(-4, wb - 86, SW + 8, 86, 0, { f: 'g:acolchado', s: INK, sw: 3 });
        rect_(-4, wb - 86, SW + 8, 7, 0, { f: '#ff9a80', op: 0.6 });
        let a = '', b = '';
        for (let i = -1; i < 12; i++) { const x = m(off * 2.4, 96) + i * 96; a += `M${x} ${wb - 82}V${wb - 3}`; b += `M${x + 3} ${wb - 82}V${wb - 3}`; }
        forma(a, { s: '#8f3222', sw: 2.5 }); forma(b, { s: '#ff9a80', sw: 1.5, op: 0.5 });
    }
}

// ═════════ SUELO EN OBLICUA Y CINTA MÉTRICA ═════════
// v = { xc, px, cx }: x del mundo que va en pantalla en cx, px por metro
function suelo(tipo, v) {
    const wb = YG - 62, fb = YG + 22, D = fb - wb, X = (x) => v.cx + (x - v.xc) * v.px;
    const x0m = v.xc - (v.cx + 60) / v.px, x1m = v.xc + (SW - v.cx + 60) / v.px;   // metros visibles
    const fill = { madera: 'g:parquet', hielo: 'g:hieloS', ideal: 'g:idealS', cemento: 'g:cementoS' }[tipo];
    rect_(-4, wb, SW + 8, D, 0, { f: fill });
    if (tipo === 'madera') {   // tablas largas a lo ancho, juntas al tresbolillo
        let filas = '', jun = '';
        for (let r = 0; r < 5; r++) {
            const y = wb + r * D / 5; filas += `M-4 ${y}H${SW + 4}`;
            for (let j = Math.floor((x0m - 2) / 1.6); j * 1.6 < x1m + 2; j++) {
                const x = X(j * 1.6 + r * 0.53) + (fb - y) * 0.5;
                if (x < -40 || x > SW + 40) continue;
                jun += `M${x.toFixed(1)} ${y}l${-D / 10} ${D / 5}`;
            }
        }
        forma(filas, { s: '#8a5322', sw: 1.6, op: 0.55 }); forma(jun, { s: '#8a5322', sw: 1.4, op: 0.5 });
        let lin = '';   // línea de la pista pintada en profundidad, cada 6 m
        for (let k = Math.ceil((x0m - 2) / 6) * 6; k < x1m + 2; k += 6) { const x = X(k); lin += `M${x} ${fb}L${x + D} ${wb}`; }
        forma(lin, { s: '#fff', sw: 5, op: 0.85 });
        rect_(-4, wb, SW + 8, D, 0, { f: '#fff', op: 0.07 });
    }
    if (tipo === 'hielo') {    // rayas de patines, fijas al suelo
        let a = '', b = '';
        for (let j = Math.floor(x0m / 1.3) - 1; j * 1.3 < x1m + 1; j++) {
            const x = X(j * 1.3) + (azar(j) - 0.5) * 60, y = wb + 8 + azar(j + 50) * (D - 14);
            a += `M${x} ${y}q40 -4 90 3`; b += `M${x + 10} ${y + 4}q30 -2 60 2`;
        }
        forma(a, { s: '#ffffff', sw: 1.6, op: 0.8 }); forma(b, { s: '#8fbfe0', sw: 1, op: 0.7 });
    }
    if (tipo === 'ideal') {    // cuadrícula de «imaginado»
        let g = '';
        for (let k = Math.floor(x0m * 2) / 2 - 1; k < x1m + 1; k += 0.5) { const x = X(k); g += `M${x} ${fb}L${x + D} ${wb}`; }
        for (let r = 1; r < 4; r++) { const y = wb + r * D / 4; g += `M-4 ${y}H${SW + 4}`; }
        forma(g, { s: '#c9c2ff', sw: 1.2, op: 0.45 });
    }
    if (tipo === 'cemento') {  // granos fijos al suelo
        let a = '', b = '';
        for (let j = Math.floor(x0m * 4) - 2; j < x1m * 4 + 2; j++) for (let k = 0; k < 3; k++) {
            const n = j * 3 + k, x = X(j / 4 + azar(n) / 4) + 0, y = wb + 3 + azar(n + 7) * (D - 6), r = azar(n + 3) > 0.66 ? 1.6 : 1;
            if (x < -4 || x > SW + 4) continue;
            (azar(n + 11) > 0.5 ? a += E(x, y, r, r) : b += E(x, y, r, r));
        }
        forma(a, { f: '#7d868e' }); forma(b, { f: '#b9c1c8' });
    }
    forma(`M-4 ${wb}H${SW + 4}`, { s: INK, sw: 3 });
    // frente del suelo y cinta métrica
    rect_(-4, fb, SW + 8, SH - fb, 0, { f: 'g:frenteS' });
    forma(`M-4 ${fb}H${SW + 4}`, { s: INK, sw: 3.5 });
    forma(`M-4 ${fb + 2}H${SW + 4}`, { s: '#ffffff', sw: 1.5, op: 0.25 });
    const yt = fb + 14;
    rect_(-4, yt, SW + 8, 26, 0, { f: 'g:cinta', s: INK, sw: 2.5 });
    const fino = v.px >= 60 ? 1 : v.px >= 25 ? 5 : 10;              // décimas, medios metros o metros
    const cada = v.px >= 45 ? 1 : v.px >= 20 ? 2 : 5;              // rótulo cada 1, 2 o 5 m
    let mm = '', gg = '';
    for (let r = Math.ceil(x0m * 10 / fino) * fino; r <= x1m * 10; r += fino) {
        const x = X(r / 10); if (x < -5 || x > SW + 5) continue;
        const L = r % 10 === 0 ? 16 : r % 5 === 0 ? 10 : 6;
        if (r % 10) mm += `M${x.toFixed(1)} ${yt}v${L}`; else gg += `M${x.toFixed(1)} ${yt}v${L}`;
        if (r % (10 * cada) === 0) T(x + 4, yt + 21, (r < 0 ? '−' : '') + String(Math.abs(r / 10)) + (r === 0 ? ' m' : ''), { fs: 13 * KT, w: 700, c: INK, sys: true });
    }
    forma(mm, { s: INK, sw: 1.1 }); forma(gg, { s: INK, sw: 2 });
}

// ═════════ CAJA DE MADERA EN OBLICUA (1,0 · 0,8 · 0,6 m) ═════════
function cajaMadera(cx, yb, px = PX_CAJA) {
    const w = 1.0 * px, h = 0.8 * px, d = 0.6 * px * DP, x0 = cx - w / 2, y0 = yb - h;
    // sombra de contacto, hacia atrás y a la derecha (desenfocada)
    const ctx = cx2(), filtro = 'filter' in ctx;
    if (filtro) ctx.filter = 'blur(1.6px)';
    forma(`M${x0 - 6} ${yb + 3}L${x0 + d + 8} ${yb - d}H${x0 + w + d + 22}L${x0 + w + 14} ${yb + 3}Z`, { f: INK, op: 0.38 });
    if (filtro) ctx.filter = 'none';
    // cara superior y lateral
    forma(`M${x0} ${y0}L${x0 + d} ${y0 - d}H${x0 + w + d}L${x0 + w} ${y0}Z`, { f: 'g:cajaT', bb: [x0, y0 - d, w + d, d], s: INK, sw: 3.5, lj: 'round' });
    let tt = '';
    for (let i = 1; i < 4; i++) { const t = i / 4; tt += `M${x0 + d * t} ${y0 - d * t}H${x0 + w + d * t}`; }
    forma(tt, { s: '#c98a45', sw: 2, op: 0.8 });
    forma(`M${x0 + w} ${y0}L${x0 + w + d} ${y0 - d}V${yb - d}L${x0 + w} ${yb}Z`, { f: 'g:cajaL', bb: [x0 + w, y0 - d, d, h + d], s: INK, sw: 3.5, lj: 'round' });
    let ll = '';
    for (let i = 1; i < 3; i++) { const yy = y0 + i * h / 3; ll += `M${x0 + w} ${yy}l${d} ${-d}`; }
    forma(ll, { s: '#6e3f14', sw: 2, op: 0.8 });
    // cara frontal: marco, tablas con veta, travesaño en diagonal y cantoneras
    rect_(x0, y0, w, h, 3, { f: 'g:cajaF', s: INK, sw: 3.5 });
    let veta = '';
    for (let i = 0; i < 3; i++) {
        const hh = (h - 24) / 3, yy = y0 + 12 + i * hh;
        rect_(x0 + 12, yy, w - 24, hh, 0, { f: 'g:tabla', s: '#8a5322', sw: 1.5 });
        veta += `M${x0 + 20} ${yy + hh * 0.4}q${w * 0.2} -4 ${w * 0.4} 1t${w * 0.32} 0`;
    }
    forma(veta, { s: '#a8692e', sw: 1.3, op: 0.7 });
    const diag = `M${x0 + 14} ${y0 + h - 14}L${x0 + w - 14} ${y0 + 14}`;
    forma(diag, { s: INK, sw: 17, lc: 'round' });
    forma(diag, { s: '#e8ae66', sw: 12, lc: 'round' });
    forma(`M${x0 + 18} ${y0 + h - 20}L${x0 + w - 20} ${y0 + 16}`, { s: '#ffd59a', sw: 3, lc: 'round', op: 0.8 });
    forma(R(x0, y0, w, h, 3), { s: '#9b5f27', sw: 12, op: 0.55 });
    forma(R(x0 + 6, y0 + 6, w - 12, h - 12, 0), { s: '#f6c98a', sw: 1.6, op: 0.7 });
    forma(R(x0, y0, w, h, 3), { s: INK, sw: 3.5 });
    [[x0, y0, 1, 1], [x0 + w, y0, -1, 1], [x0, yb, 1, -1], [x0 + w, yb, -1, -1]].forEach(([a, b, sx, sy]) => {
        forma(`M${a} ${b}h${sx * 20}v${sy * 7}h${-sx * 13}v${sy * 13}h${-sx * 7}z`,
            { f: 'g:metal', bb: [Math.min(a, a + sx * 20), Math.min(b, b + sy * 20), 20, 20], s: INK, sw: 2, lj: 'round' });
        circ_(a + sx * 6, b + sy * 6, 1.8, { f: '#dbe6ee' });
    });
    forma(`M${x0 + 8} ${y0 + 4}H${x0 + w * 0.55}`, { s: '#fff', sw: 3, op: 0.45, lc: 'round' });
}
// Caja de la estela: translúcida, solo el contorno de luz
function cajaFantasma(cx, yb, op, px = PX_CAJA) {
    const w = px, h = 0.8 * px, d = 0.6 * px * DP, x0 = cx - w / 2, y0 = yb - h;
    grupo({ op }, () => {
        forma(`M${x0} ${y0}L${x0 + d} ${y0 - d}H${x0 + w + d}L${x0 + w} ${y0}Z M${x0 + w} ${y0}L${x0 + w + d} ${y0 - d}V${yb - d}L${x0 + w} ${yb}Z`, { f: '#ffe2b0', s: '#fff', sw: 2 });
        rect_(x0, y0, w, h, 0, { f: '#ffd9a0', s: '#fff', sw: 2.5 });
    });
}

// ═════════ VALLA LATERAL DE LA PISTA (caso «Contra la valla») ═════════
// Un tramo de valla en la misma oblicua, sujeto al suelo con dos patas de acero
function vallaLateral(x, yb, px) {
    const w = 0.22 * px, h = 1.15 * px, d = 0.9 * px * DP, y0 = yb - h;
    forma(`M${x - 4} ${yb + 3}L${x + d + 6} ${yb - d}H${x + w + d + 26}L${x + w + 18} ${yb + 3}Z`, { f: INK, op: 0.32 });
    forma(`M${x} ${y0}L${x + d} ${y0 - d}H${x + w + d}L${x + w} ${y0}Z`, { f: '#2f7fc4', s: INK, sw: 3, lj: 'round' });
    forma(`M${x + w} ${y0}L${x + w + d} ${y0 - d}V${yb - d}L${x + w} ${yb}Z`, { f: '#c9d7e3', s: INK, sw: 3, lj: 'round' });
    rect_(x, y0, w, h, 2, { f: 'g:vallaP', s: INK, sw: 3 });
    rect_(x, y0, w, 0.1 * px, 2, { f: '#2f7fc4', s: INK, sw: 2.5 });
    rect_(x, yb - 0.14 * px, w, 0.14 * px, 0, { f: '#ffd84a', s: INK, sw: 2.5 });
    forma(`M${x + w * 0.3} ${y0 + 0.16 * px}V${yb - 0.2 * px}`, { s: '#fff', sw: 3, op: 0.8, lc: 'round' });
    // patas atornilladas al suelo
    [x + w + 4, x + w + d * 0.6].forEach((px2, i) => {
        forma(`M${px2} ${yb - 0.3 * px - i * d * 0.6}l${0.28 * px} ${0.3 * px * 0.9}`, { s: INK, sw: 7, lc: 'round' });
        forma(`M${px2} ${yb - 0.3 * px - i * d * 0.6}l${0.28 * px} ${0.3 * px * 0.9}`, { s: '#8aa0b2', sw: 4, lc: 'round' });
    });
}

// ═════════ FLECHAS Y ETIQUETAS ═════════
function flechaG(x1, y1, x2, y2, col, w = 7, hd = 20) {
    const a = Math.atan2(y2 - y1, x2 - x1), L = Math.hypot(x2 - x1, y2 - y1); if (L < 4) return;
    hd = Math.min(hd, L * 0.75);
    const bx = x2 - hd * Math.cos(a), by = y2 - hd * Math.sin(a), nx = -Math.sin(a), ny = Math.cos(a), hw = hd * 0.62;
    const head = `M${x2} ${y2}L${bx + nx * hw} ${by + ny * hw}L${bx - nx * hw} ${by - ny * hw}Z`;
    forma(`M${x1} ${y1}L${bx} ${by}`, { s: INK, sw: w + 6, lc: 'round' });
    forma(head, { f: INK, s: INK, sw: 6, lj: 'round' });
    forma(`M${x1} ${y1}L${bx + Math.cos(a) * 2} ${by + Math.sin(a) * 2}`, { s: col, sw: w, lc: 'round' });
    forma(head, { f: col, s: col, sw: 1.5, lj: 'round' });
    forma(`M${x1 + nx * w * 0.18} ${y1 + ny * w * 0.18 - 1}L${bx} ${by - 1}`, { s: '#fff', sw: w * 0.25, lc: 'round', op: 0.45 });
}
// Resultante: flecha hueca (o un punto con anillo si vale cero)
function flechaHueca(x, y, dx, col) {
    if (Math.abs(dx) < 4) { circ_(x, y, 9, { s: col, sw: 3 }); circ_(x, y, 3, { f: col }); return; }
    const a = dx > 0 ? 1 : -1, x2 = x + dx, cab = Math.min(20, Math.abs(dx) * 0.7);
    const p = `M${x} ${y - 7}H${x2 - a * cab}V${y - 17}L${x2} ${y}L${x2 - a * cab} ${y + 17}V${y + 7}H${x}Z`;
    forma(p, { f: INK, s: INK, sw: 8, lj: 'round' });
    forma(p, { f: '#ffffff', fo: 0.12, s: col, sw: 3.2, lj: 'round' });
}
// Etiqueta en píldora del color de la fuerza; an = 'middle' | 'start' | 'end'
// ETQ_CIRC: si hay un círculo { cx, cy, r }, la etiqueta se mete dentro de él
let ETQ_CIRC = null;
function etiqueta(x, y, t, col, an = 'middle', fs = 16) {
    fs *= KT;
    const w = ancho(t, fs) + 20 * KT, h = letraLegible(fs) + 11 * KT;
    let x0 = an === 'middle' ? x - w / 2 : an === 'end' ? x - w : x;
    if (ETQ_CIRC) {
        const { cx, cy, r } = ETQ_CIRC, dy = Math.max(Math.abs(y - h / 2 - cy), Math.abs(y + h / 2 - cy));
        const media = Math.sqrt(Math.max(0, (r - 8) * (r - 8) - dy * dy));
        x0 = Math.max(cx - media, Math.min(cx + media - w, x0));
    }
    forma(R(x0 + 2, y - h / 2 + 3, w, h, h / 2), { f: INK });
    forma(R(x0, y - h / 2, w, h, h / 2), { f: '#0f2338', s: col, sw: 2 });
    T(x0 + w / 2, y + letraLegible(fs) * 0.36, t, { fs, w: 700, a: 'middle', c: col });
    return w;
}
// Lectura de un reloj de mano (t, v)
function lectura(x, y, lab, val, col, w = 156) {
    grupo({ x, y, s: KT }, () => {
        rect_(4, 6, w, 60, 16, { f: INK, op: 0.5 });
        rect_(0, 0, w, 60, 16, { f: 'g:crono', s: INK, sw: 3 });
        rect_(9, 9, w - 18, 42, 10, { f: CO.headBg, s: CO.headEdge, sw: 2 });
        T(22, 36, lab, { fs: 17, w: 700, c: col });
        T(w - 19, 38, val, { fs: 23, w: 700, a: 'end', c: '#fff' });
        rect_(14, 12, 44, 4, 2, { f: '#fff', op: 0.12 });
    });
}
// Rótulo de la escena (arriba a la izquierda)
function rotuloEsc(x, y, t) {
    const fs = 15 * KT, w = ancho(t, fs, 400, true) + 26 * KT, h = 30 * KT;
    forma(R(x, y, w, h, h / 2), { f: '#06182a', op: 0.72 });
    T(x + 13 * KT, y + h * 0.68, t, { fs, c: '#dcebf6', sys: true });
}
// Cota sobre el suelo (p. ej. «1,5 m en cada 0,5 s»)
function cotaSuelo(xa, xb, y, lab) {
    forma(`M${xa} ${y - 7}v14M${xb} ${y - 7}v14M${xa + 3} ${y}H${xb - 3}`, { s: CO.cam, sw: 2.4 });
    etiqueta((xa + xb) / 2, y, lab, CO.cam, 'middle', 15);
}

// ═════════ FOCO: HAZ DE LUZ, CHARCO, LÍNEAS DE VELOCIDAD Y VIÑETA ═════════
function foco(x) {
    forma(`M${x - 40} -10L${x + 40} -10L${x + 190} ${YG + 20}L${x - 170} ${YG + 20}Z`, { f: 'g:haz', bb: [x - 170, -10, 360, YG + 30] });
    elip_(x + 20, YG - 12, 220, 46, { f: 'g:charco' });
}
function lineasVel(x0, yb, v, dir = 1) {
    const av = Math.abs(v); if (av < 0.2) return;
    [[-82, 1], [-52, 0.8], [-24, 0.6]].forEach(([dy, k], i) => {
        const L = Math.min(150, 30 + 28 * av) * k, xs = x0 - dir * (14 + i * 8);
        forma(`M${xs} ${yb + dy}h${-dir * L}`, { s: '#ffffff', sw: 5 - i, lc: 'round', op: 0.55 - i * 0.1 });
    });
}
function vineta() { rect_(0, 0, SW, SH, 0, { f: 'g:vineta' }); }

// ═════════ SELLO DEL MOMENTO CLAVE (papel crema girado −5°) ═════════
function selloPapel(x, y, t, sub, t0) {
    const fsT = 23 * KT, fsS = 15 * KT;
    const w = Math.max(316 * KT, ancho(t, fsT) + 50 * KT, ancho(sub, fsS, 600) + 40 * KT), h = 82 * KT;
    const e = salto(t0);
    grupo({ x: x + w / 2, y: y + h / 2, rot: -5 * Math.PI / 180, s: e }, () => {
        rect_(-w / 2 + 3, -h / 2 + 4, w, h, 10, { f: INK, op: 0.35 });
        rect_(-w / 2, -h / 2, w, h, 10, { f: '#fff6d6', s: '#a5281b', sw: 3.5 });
        rect_(-w / 2 + 5, -h / 2 + 5, w - 10, h - 10, 7, { s: '#a5281b', sw: 1.2 });
        T(0, -h / 2 + 38 * KT, t, { fs: fsT, w: 700, a: 'middle', c: '#a5281b' });
        T(0, -h / 2 + 63 * KT, sub, { fs: fsS, w: 600, a: 'middle', c: '#a5281b' });
    });
}

// ═════════ CÍRCULO «FUERZAS SOBRE…» (como el modelo de las demás escenas) ═════════
// cx, cy, r: círculo; fx, fy, fw: zona señalada en el mundo (null en el móvil)
function dclMarco(cx, cy, r, fx, fy, fw, titulo) {
    if (fx != null) {
        forma(`M${fx} ${fy - fw}L${cx - r * 0.25} ${cy - r * 0.97}L${cx - r * 0.25} ${cy + r * 0.97}L${fx} ${fy + fw}Z`, { f: 'g:cono', bb: [fx, cy - r, cx - r * 0.25 - fx, 2 * r] });
        circ_(fx, fy, fw, { s: CO.cyan, sw: 2.5, dash: [5, 4] });
    }
    ETQ_CIRC = { cx, cy, r };
    circ_(cx + 5, cy + 7, r, { f: INK, op: 0.5 });
    circ_(cx, cy, r, { f: 'g:dclBg' });
    recortar(E(cx, cy, r - 4, r - 4), () => {
        let g = '';
        for (let k = -r; k <= r; k += 24) g += `M${cx + k} ${cy - r}V${cy + r}M${cx - r} ${cy + k}H${cx + r}`;
        forma(g, { s: '#2a4660', sw: 1 });
    });
    circ_(cx, cy, r, { s: INK, sw: 10 });
    circ_(cx, cy, r - 1, { s: CO.cyan, sw: 2.5, dash: [10, 7] });
}
function dclTitulo(cx, cy, r, titulo) {
    ETQ_CIRC = null;
    const tw = ancho(titulo, 16) + 36;
    rect_(cx - tw / 2 + 3, cy + r - 3, tw, 34, 17, { f: INK });
    rect_(cx - tw / 2, cy + r - 6, tw, 34, 17, { f: '#0f2c45', s: CO.cyan, sw: 2.2 });
    T(cx, cy + r + 16, titulo, { fs: 16, w: 700, a: 'middle', c: CO.txt });
}
// La caja en pequeño, en el centro del círculo
function cajita(cx, cy) {
    const w = 58, h = 46, d = 12;
    forma(`M${cx - w / 2} ${cy - h / 2}l${d} ${-d}h${w}l${-d} ${d}z`, { f: '#f6c47c', s: INK, sw: 2.5, lj: 'round' });
    forma(`M${cx + w / 2} ${cy - h / 2}l${d} ${-d}v${h}l${-d} ${d}z`, { f: '#a8652a', s: INK, sw: 2.5, lj: 'round' });
    rect_(cx - w / 2, cy - h / 2, w, h, 2, { f: '#e2a65e', s: INK, sw: 2.5 });
    forma(`M${cx - w / 2 + 6} ${cy + h / 2 - 6}L${cx + w / 2 - 6} ${cy - h / 2 + 6}`, { s: '#b9783a', sw: 5, lc: 'round' });
    circ_(cx, cy, 4.5, { f: '#fff', s: INK, sw: 2 });
}
// Ficha redonda de un patinador (A o B) o de la valla
function ficha(x, y, l, col) {
    circ_(x + 3, y + 4, 24, { f: INK, op: 0.5 });
    circ_(x, y, 24, { f: col, s: INK, sw: 3 });
    circ_(x - 8, y - 9, 6, { f: '#fff', op: 0.45 });
    T(x, y + 7, l, { fs: 20, w: 700, a: 'middle', c: INK });
}
function fichaValla(x, y) {
    rect_(x - 12 + 3, y - 30 + 4, 24, 60, 4, { f: INK, op: 0.5 });
    rect_(x - 12, y - 30, 24, 60, 4, { f: '#f4f8fc', s: INK, sw: 3 });
    rect_(x - 12, y - 30, 24, 8, 3, { f: '#2f7fc4', s: INK, sw: 2 });
    rect_(x - 12, y + 20, 24, 10, 0, { f: '#ffd84a', s: INK, sw: 2 });
}
// Barra de escala de las flechas (= 50 N)
function escalaBarra(x, y, px, lab) {
    forma(`M${x} ${y}h${px}`, { s: '#cfe3f3', sw: 3 });
    forma(`M${x} ${y - 6}v12M${x + px} ${y - 6}v12`, { s: '#cfe3f3', sw: 2 });
    T(x + px + 8, y + 5, lab, { fs: 15, c: '#cfe3f3', sys: true });
}

// ═════════ PERSONAJES (v3): miembros afilados con un solo contorno, torso con hombros,
// manos con pulgar, cara en 3/4 con expresión según la pose y ropa con detalle ═════════
const POSES = {
    empuja:  { hip: [-56, -94], kB: [-90, -52], fB: [-126, -8], kF: [-10, -56], fF: [-18, -8], S: [18, -144], Hd: [50, -172], tilt: 38, xm: -104, aF: [[22, -140], [48, -116], [72, -92]], aB: [[12, -136], [38, -110], [62, -86]], cara: 'esfuerzo' },
    pie:     { hip: [0, -98], kB: [-6, -50], fB: [-16, -8], kF: [12, -50], fF: [18, -8], S: [0, -160], Hd: [6, -192], aF: [[6, -156], [38, -160], [68, -172]], aB: [[-6, -152], [-14, -122], [-8, -94]], cara: 'alegre' },
    patina:  { hip: [-6, -98], kB: [-20, -50], fB: [-32, -12], kF: [8, -52], fF: [14, -12], S: [4, -160], Hd: [12, -191], aF: [[10, -154], [40, -140], [66, -128]], aB: [[2, -150], [32, -134], [58, -122]], cara: 'concentrado' },
    patinaB: { hip: [-6, -98], kB: [-20, -50], fB: [-32, -12], kF: [8, -52], fF: [14, -12], S: [4, -160], Hd: [12, -191], aF: [[10, -154], [38, -132], [62, -114]], aB: [[2, -150], [30, -126], [54, -108]], cara: 'concentrado' },
    // Deslizándose tras el empujón: brazos abiertos para el equilibrio
    desliza: { hip: [-4, -98], kB: [-18, -50], fB: [-30, -12], kF: [10, -52], fF: [16, -12], S: [2, -160], Hd: [8, -191], aF: [[8, -154], [30, -128], [52, -112]], aB: [[-4, -150], [-28, -128], [-48, -112]], cara: 'alegre' },
};
const V2 = { add: (a, b) => [a[0] + b[0], a[1] + b[1]], sub: (a, b) => [a[0] - b[0], a[1] - b[1]], mul: (a, k) => [a[0] * k, a[1] * k], len: (a) => Math.hypot(a[0], a[1]) };
const nrm = (a, b) => { const d = V2.sub(b, a), L = V2.len(d) || 1; return [-d[1] / L, d[0] / L]; };
const pp = (p) => p[0].toFixed(1) + ' ' + p[1].toFixed(1);
// Mezcla de dos poses (para pasar de una a otra sin saltos)
function mezclaPose(a, b, k) {
    const m = (p, q) => Array.isArray(p[0]) ? p.map((u, i) => m(u, q[i])) : [p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k];
    const o = {};
    for (const key in a) o[key] = Array.isArray(a[key]) ? m(a[key], b[key]) : key === 'tilt' ? (a.tilt || 0) + ((b.tilt || 0) - (a.tilt || 0)) * k : (k < 0.5 ? a[key] : b[key]);
    return o;
}
function trozo(a, b, w1, w2) {
    const n = nrm(a, b);
    return `M${pp(V2.add(a, V2.mul(n, w1 / 2)))}L${pp(V2.add(b, V2.mul(n, w2 / 2)))}L${pp(V2.sub(b, V2.mul(n, w2 / 2)))}L${pp(V2.sub(a, V2.mul(n, w1 / 2)))}Z`;
}
// Miembro de dos tramos: contorno de tinta común (sin costuras) y relleno encima
function miembro(p, ws, col, luz) {
    const [a, b, c] = p, d = trozo(a, b, ws[0], ws[1]) + trozo(b, c, ws[1], ws[2]);
    const j = (q, w) => E(q[0], q[1], w / 2, w / 2);
    const all = d + j(a, ws[0]) + j(b, ws[1]);
    forma(all, { f: INK, s: INK, sw: 7, lj: 'round' });
    forma(all, { f: col });
    if (luz) { const n1 = nrm(a, b); forma(`M${pp(V2.add(a, V2.mul(n1, -ws[0] * 0.22)))}L${pp(V2.add(b, V2.mul(n1, -ws[1] * 0.22)))}`, { s: luz, sw: ws[1] * 0.2, lc: 'round', op: 0.55 }); }
}
function zapatilla(f, pal, patin) {
    const [x, y] = f;
    if (patin) {
        forma(`M${x - 14} ${y + 2}V${y - 26}Q${x - 12} ${y - 32} ${x - 2} ${y - 30}L${x + 4} ${y - 14}Q${x + 22} ${y - 12} ${x + 26} ${y - 2}V${y + 2}Z`, { f: '#f7f9fc', s: INK, sw: 3.5, lj: 'round' });
        forma(`M${x - 8} ${y - 24}l8 3M${x - 7} ${y - 18}l9 3M${x - 5} ${y - 12}l9 2`, { s: '#9fb3c4', sw: 2, lc: 'round' });
        forma(`M${x - 14} ${y - 4}H${x + 26}`, { s: '#d2dce6', sw: 3 });
        forma(`M${x - 8} ${y + 2}v6M${x + 18} ${y + 2}v6`, { s: INK, sw: 4 });
        const cu = `M${x - 20} ${y + 9}H${x + 26}Q${x + 33} ${y + 9} ${x + 33} ${y + 3}`;
        forma(cu, { s: INK, sw: 7, lc: 'round' }); forma(cu, { s: '#e8eef4', sw: 3.5, lc: 'round' });
        return;
    }
    forma(`M${x - 15} ${y + 1}V${y - 13}Q${x - 14} ${y - 19} ${x - 4} ${y - 18}L${x + 6} ${y - 14}Q${x + 22} ${y - 12} ${x + 27} ${y - 4}V${y + 1}Z`, { f: pal.zap, s: INK, sw: 3.5, lj: 'round' });
    forma(`M${x - 2} ${y - 15}l4 6M${x + 4} ${y - 13}l3 6`, { s: '#fff', sw: 2.2, lc: 'round' });
    forma(`M${x - 12} ${y - 8}q10 4 22 -1`, { s: pal.zapAcc, sw: 3.5, lc: 'round' });
    rect_(x - 17, y - 2, 46, 9, 4.5, { f: '#fff', s: INK, sw: 3 });
    forma(`M${x - 12} ${y + 2.5}h34`, { s: '#d4dbe2', sw: 1.6 });
}
function mano(p, ang) {
    const [x, y] = p, tx = x + Math.cos(ang - 1.1) * 8, ty = y + Math.sin(ang - 1.1) * 8;
    grupo({ x: tx, y: ty, rot: ang }, () => elip_(0, 0, 5, 4.2, { f: '#f6c7a1', s: INK, sw: 3 }));
    grupo({ x, y, rot: ang }, () => elip_(0, 0, 11, 9.5, { f: '#f6c7a1', s: INK, sw: 3.5 }));
    forma(`M${x + Math.cos(ang) * 6 - 3} ${y + Math.sin(ang) * 6 - 4}q3 1 5 4`, { s: '#d99a76', sw: 1.8, lc: 'round' });
}
function torso(H, S, pal) {
    const L = V2.len(V2.sub(S, H)), u = V2.mul(V2.sub(S, H), 1 / L), n = [-u[1], u[0]];
    const P_ = (t, k) => V2.add(V2.add(H, V2.mul(u, t * L)), V2.mul(n, k));   // n apunta hacia delante (la cara)
    const d = `M${pp(P_(-0.04, -25))}L${pp(P_(-0.04, 25))}Q${pp(P_(0.25, 30))} ${pp(P_(0.5, 27))}Q${pp(P_(0.78, 32))} ${pp(P_(0.9, 26))}Q${pp(P_(1.04, 18))} ${pp(P_(1.02, 8))}L${pp(P_(1.02, -12))}Q${pp(P_(1.04, -26))} ${pp(P_(0.88, -29))}Q${pp(P_(0.55, -31))} ${pp(P_(0.4, -27))}Q${pp(P_(0.2, -26))} ${pp(P_(-0.04, -25))}Z`;
    forma(d, { f: pal.sud, s: INK, sw: 4, lj: 'round' });
    // sombra de la espalda y brillo del pecho
    forma(`M${pp(P_(0, -21))}Q${pp(P_(0.5, -26))} ${pp(P_(0.9, -24))}L${pp(P_(0.86, -14))}Q${pp(P_(0.5, -16))} ${pp(P_(0.04, -12))}Z`, { f: pal.sudD, op: 0.85 });
    forma(`M${pp(P_(0.62, 20))}Q${pp(P_(0.78, 24))} ${pp(P_(0.9, 18))}`, { s: pal.sudL, sw: 4, lc: 'round', op: 0.8 });
    // goma de la cintura, bolsillo canguro, capucha y cordones
    forma(`M${pp(P_(-0.04, -25))}L${pp(P_(-0.04, 25))}L${pp(P_(0.1, 26))}L${pp(P_(0.1, -25))}Z`, { f: pal.sudD, s: INK, sw: 3, lj: 'round' });
    forma(`M${pp(P_(0.14, 24))}L${pp(P_(0.42, 26))}Q${pp(P_(0.44, 10))} ${pp(P_(0.34, 4))}L${pp(P_(0.14, 2))}Z`, { f: pal.sudD, s: INK, sw: 2.6, lj: 'round', op: 0.95 });
    forma(`M${pp(P_(0.9, -22))}Q${pp(P_(1.18, -26))} ${pp(P_(1.12, -6))}Q${pp(P_(1.02, 2))} ${pp(P_(0.96, -4))}`, { f: pal.sudD, s: INK, sw: 3.2, lj: 'round' });
    forma(`M${pp(P_(0.98, 10))}L${pp(P_(0.8, 12))}M${pp(P_(0.98, 16))}L${pp(P_(0.82, 18))}`, { s: '#fff', sw: 2.4, lc: 'round' });
}
function cabeza(Hd, pal, cara, tilt, parpadeo) {
    const [x0, y0] = Hd;
    grupo({ x: x0, y: y0, rot: (tilt || 0) * Math.PI / 180 }, () => {
        const x = 0, y = 0;
        if (pal.peinado === 'coleta') {
            forma(`M${x - 20} ${y - 12}C${x - 46} ${y - 16} ${x - 56} ${y + 4} ${x - 50} ${y + 26}C${x - 46} ${y + 12} ${x - 36} ${y + 2} ${x - 22} ${y}Z`, { f: pal.pelo, s: INK, sw: 3.5, lj: 'round' });
            forma(`M${x - 44} ${y - 4}q-4 10 -4 20`, { s: pal.peloL, sw: 2.5, lc: 'round' });
            circ_(x - 24, y - 8, 5, { f: pal.coletero, s: INK, sw: 2.5 });
        }
        forma(`M${x - 6} ${y + 20}L${x - 4} ${y + 34}L${x + 10} ${y + 34}L${x + 10} ${y + 20}Z`, { f: pal.pielD, s: INK, sw: 3 });
        elip_(x, y, 27, 28, { f: pal.piel, s: INK, sw: 4 });
        forma(`M${x - 22} ${y + 12}Q${x - 6} ${y + 30} ${x + 14} ${y + 24}`, { s: pal.pielD, sw: 4, op: 0.6 });
        elip_(x - 13, y + 5, 5, 7, { f: pal.piel, s: INK, sw: 2.8 });
        forma(`M${x - 14} ${y + 2}q2.5 3 0 6`, { s: pal.pielD, sw: 1.8 });
        // ojos en 3/4 (cerrados con esfuerzo o al parpadear), cejas, nariz, boca y colorete
        const ojo = (ex, rx, ry) => {
            if (cara === 'esfuerzo' || parpadeo) forma(`M${ex - rx} ${y - 1}q${rx} -4 ${rx * 2} 0`, { s: INK, sw: 3.2, lc: 'round' });
            else { elip_(ex, y - 2, rx, ry, { f: '#fff', s: INK, sw: 2.2 }); elip_(ex + rx * 0.35, y - 1, rx * 0.62, ry * 0.64, { f: INK }); circ_(ex + rx * 0.5, y - 3.5, 1.6, { f: '#fff' }); }
        };
        ojo(x + 10, 5.6, 7); ojo(x + 22.5, 3.6, 6.2);
        if (cara === 'esfuerzo') forma(`M${x + 4} ${y - 12}l11 4M${x + 19} ${y - 8}l7 -3`, { s: INK, sw: 3, lc: 'round' });
        else forma(`M${x + 5} ${y - 13}q6 -3 11 0M${x + 19} ${y - 12}q4 -2 7 0`, { s: INK, sw: 2.6, lc: 'round' });
        forma(`M${x + 26} ${y + 1}q4 5 -1 8`, { s: INK, sw: 2.4, lc: 'round' });
        if (cara === 'esfuerzo') {
            rect_(x + 9, y + 12, 15, 8, 3.5, { f: '#fff', s: INK, sw: 2.4 });
            forma(`M${x + 11} ${y + 16}h11`, { s: INK, sw: 1.2 });
            forma(`M${x - 20} ${y - 14}q-4 6 0 10`, { s: '#7fd0ff', sw: 3, lc: 'round' });
            circ_(x - 20, y - 2, 2.6, { f: '#7fd0ff' });
        } else if (cara === 'alegre') {
            forma(`M${x + 8} ${y + 11}Q${x + 16} ${y + 23} ${x + 25} ${y + 11}Z`, { f: '#7a2e2e', s: INK, sw: 2.6, lj: 'round' });
            forma(`M${x + 12} ${y + 17}q5 3 10 0`, { s: '#ff8f8f', sw: 3 });
        } else forma(`M${x + 10} ${y + 14}q6 4 12 -1`, { s: INK, sw: 2.8, lc: 'round' });
        elip_(x + 6, y + 10, 6, 4, { f: '#ff8a8a', op: 0.45 });
        // pelo o gorro por delante
        if (pal.peinado === 'gorro') {
            forma(`M${x - 28} ${y - 4}Q${x - 30} ${y - 34} ${x} ${y - 36}Q${x + 28} ${y - 34} ${x + 28} ${y - 8}Z`, { f: pal.gorro, s: INK, sw: 3.5, lj: 'round' });
            forma(`M${x - 29} ${y - 6}Q${x} ${y - 14} ${x + 29} ${y - 8}L${x + 29} ${y - 1}Q${x} ${y - 6} ${x - 30} ${y + 2}Z`, { f: pal.gorroB, s: INK, sw: 3, lj: 'round' });
            let r = ''; for (let i = -2; i < 3; i++) r += `M${x + i * 10} ${y - 30}v14`;
            forma(r, { s: pal.gorroB, sw: 2, op: 0.7 });
            circ_(x - 2, y - 40, 8, { f: '#fff', s: INK, sw: 3 });
            forma(`M${x - 12} ${y + 2}Q${x - 18} ${y + 16} ${x - 12} ${y + 22}`, { s: pal.pelo, sw: 6, lc: 'round' });
        } else if (pal.peinado === 'coleta') {
            forma(`M${x - 27} ${y + 4}C${x - 32} ${y - 26} ${x - 8} ${y - 36} ${x + 12} ${y - 30}C${x + 28} ${y - 24} ${x + 31} ${y - 12} ${x + 28} ${y - 4}C${x + 20} ${y - 14} ${x + 10} ${y - 16} ${x + 4} ${y - 12}C${x + 2} ${y - 4} ${x - 4} ${y - 2} ${x - 6} ${y - 8}C${x - 12} ${y - 6} ${x - 18} ${y - 2} ${x - 20} ${y + 8}Z`, { f: pal.pelo, s: INK, sw: 3.5, lj: 'round' });
            forma(`M${x - 6} ${y - 27}q12 -5 22 2`, { s: pal.peloL, sw: 3, lc: 'round' });
        } else {
            forma(`M${x - 27} ${y + 6}C${x - 34} ${y - 22} ${x - 16} ${y - 38} ${x + 4} ${y - 34}C${x + 8} ${y - 36} ${x + 12} ${y - 34} ${x + 14} ${y - 32}C${x + 26} ${y - 28} ${x + 31} ${y - 16} ${x + 28} ${y - 6}L${x + 22} ${y - 12}L${x + 16} ${y - 6}L${x + 10} ${y - 13}L${x + 2} ${y - 7}C${x - 6} ${y - 10} ${x - 14} ${y - 2} ${x - 18} ${y + 8}Z`, { f: pal.pelo, s: INK, sw: 3.5, lj: 'round' });
            forma(`M${x - 10} ${y - 26}q10 -6 20 -2`, { s: pal.peloL, sw: 3, lc: 'round' });
        }
    });
}
const PAL_BASE = { sud: '#ff7a59', sudD: '#d9543b', sudL: '#ffc2ad', pan: '#3c63a8', panD: '#2a4a85', panL: '#6f93d6', piel: '#f6c7a1', pielD: '#e3a47e', pelo: '#3b2416', peloL: '#6e4a33', zap: '#2c3f5c', zapAcc: '#00c8ff', peinado: 'coleta', coletero: '#ffd84a', gorro: '#ff5e7e', gorroB: '#ffd1dc' };
const PAL_A = Object.assign({}, PAL_BASE, { sud: '#ff9f43', sudD: '#d97a1e', sudL: '#ffd29a', pan: '#3a4f86', panD: '#283a66', panL: '#6a80b8', peinado: 'gorro', pelo: '#7a3e1c' });
const PAL_B = Object.assign({}, PAL_BASE, { sud: '#3d8ee8', sudD: '#2a6bc0', sudL: '#9fcaff', pan: '#2e3550', panD: '#1f2439', panL: '#4e5a80', peinado: 'corto', pelo: '#24160e', peloL: '#5a3d2a' });

// Rodilla por cinemática inversa: muslo L1 y espinilla L2, la rodilla hacia delante (+x)
function rodilla(hip, pie, L1, L2) {
    const dx = pie[0] - hip[0], dy = pie[1] - hip[1], dd = Math.min(Math.hypot(dx, dy), L1 + L2 - 0.5);
    const a = Math.atan2(dy, dx), c = Math.acos(Math.max(-1, Math.min(1, (L1 * L1 + dd * dd - L2 * L2) / (2 * L1 * dd))));
    return [hip[0] + L1 * Math.cos(a - c), hip[1] + L1 * Math.sin(a - c)];
}
// Pose con los pies caminando: fase (0–1) del paso; amp: lo que avanza un pie en una zancada
function poseCaminando(base, fase, amp) {
    const P = JSON.parse(JSON.stringify(base));
    const L1 = V2.len(V2.sub(base.kB, base.hip)), L2 = V2.len(V2.sub(base.fB, base.kB));
    const xm = base.xm != null ? base.xm : (base.fB[0] + base.fF[0]) / 2;
    const pieEn = (f) => {   // f = 0: atrás; 0,5: delante (apoyado de 0 a 0,5; en el aire de 0,5 a 1)
        const apoyo = f < 0.5, u = apoyo ? f / 0.5 : (f - 0.5) / 0.5;
        const x = apoyo ? xm + amp / 2 - u * amp : xm - amp / 2 + u * amp;
        return [x, -8 - (apoyo ? 0 : Math.sin(u * Math.PI) * 16)];
    };
    P.fF = pieEn(fase % 1); P.fB = pieEn((fase + 0.5) % 1);
    P.kF = rodilla(V2.add(base.hip, [8, 0]), [P.fF[0], P.fF[1] - 8], L1, L2);
    P.kB = rodilla(base.hip, [P.fB[0], P.fB[1] - 8], L1, L2);
    return P;
}
// Personaje: x, yb (pies), altura h en px, pose (nombre u objeto), o = { dir, pal, patines, parpadeo }
function personaje(x, yb, h, pose, o = {}) {
    const P = typeof pose === 'string' ? POSES[pose] : pose, k = h / 224, d = o.dir || 1, pal = o.pal || PAL_BASE;
    grupo({ x, y: yb, sx: d * k, sy: k }, () => {
        elip_((P.fB[0] + P.fF[0]) / 2 + 4, 3, Math.abs(P.fB[0] - P.fF[0]) / 2 + 34, 8, { f: INK, op: 0.35 });
        const angB = Math.atan2(P.aB[2][1] - P.aB[1][1], P.aB[2][0] - P.aB[1][0]), angF = Math.atan2(P.aF[2][1] - P.aF[1][1], P.aF[2][0] - P.aF[1][0]);
        // brazo de atrás (en sombra), piernas y zapatillas
        miembro(P.aB, [21, 18, 16], pal.sudD); mano(P.aB[2], angB);
        miembro([P.hip, P.kB, [P.fB[0], P.fB[1] - 8]], [31, 25, 20], pal.panD);
        zapatilla(P.fB, pal, o.patines);
        miembro([V2.add(P.hip, [8, 0]), P.kF, [P.fF[0], P.fF[1] - 8]], [31, 25, 20], pal.pan, pal.panL);
        forma(`M${P.kF[0] - 6} ${P.kF[1] - 2}q6 4 12 0`, { s: pal.panD, sw: 2.2, lc: 'round' });
        zapatilla(P.fF, pal, o.patines);
        torso(P.hip, P.S, pal);
        cabeza(P.Hd, pal, P.cara, P.tilt, o.parpadeo);
        // brazo de delante con puño de la sudadera
        miembro(P.aF, [21, 18, 16], pal.sud, pal.sudL);
        const c = P.aF[2], b = P.aF[1], uu = V2.mul(V2.sub(c, b), 1 / V2.len(V2.sub(c, b))), cp = V2.sub(c, V2.mul(uu, 9));
        forma(trozo(V2.sub(cp, V2.mul(uu, 6)), cp, 18, 18), { f: pal.sudD, s: INK, sw: 2.6, lj: 'round' });
        mano(c, angF);
    });
}
// Sprite translúcido de un personaje (para la estela): se pinta una vez y se copia
const SPRITES_P = new Map();
function personajeFantasma(x, yb, h, pose, o, op) {
    const pd = Math.min(2, pixelDensity()), clave = [Math.round(h), typeof pose === 'string' ? pose : JSON.stringify(pose).length, o.dir || 1, o.pal && o.pal.sud, !!o.patines, pd].join('|');
    let sp = SPRITES_P.get(clave);
    if (!sp) {
        const W = Math.ceil(h * 1.4), H = Math.ceil(h * 1.25), cv = document.createElement('canvas');
        cv.width = W * pd; cv.height = H * pd;
        const ctx = cv.getContext('2d'); ctx.setTransform(pd, 0, 0, pd, 0, 0);
        CTX_FUERA = ctx;
        try { personaje(W / 2, H - 6, h, pose, o); } finally { CTX_FUERA = null; }
        sp = { cv, W, H }; SPRITES_P.set(clave, sp);
        if (SPRITES_P.size > 40) SPRITES_P.delete(SPRITES_P.keys().next().value);
    }
    const ctx = cx2(), a0 = ctx.globalAlpha;
    ctx.globalAlpha = a0 * op;
    ctx.drawImage(sp.cv, x - sp.W / 2, yb - sp.H + 6, sp.W, sp.H);
    ctx.globalAlpha = a0;
}
