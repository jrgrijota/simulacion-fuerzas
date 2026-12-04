// ═══════════════════════════════════════════════════════════════════
//  FÍSICA DE LA ESCENA «FUERZAS Y LEYES DE NEWTON»
//  · Empujar y frenar: una caja sobre un suelo con rozamiento estático y
//    dinámico distintos. Eje x hacia la derecha; g = 9,8 N/kg.
//  · Acción y reacción: dos patinadores (o uno contra la valla) que se
//    empujan durante 0,5 s con una fuerza constante; el rozamiento de los
//    patines se desprecia.
// ═══════════════════════════════════════════════════════════════════
const G = 9.8;
// Coeficientes aproximados, como en las tablas escolares (estático, dinámico)
const SUELOS = {
    ideal:   { me: 0, md: 0, nombre: 'Sin rozamiento', col: '#8f86e8', l1: 'suelo ideal: μ = 0', l2: 'no existe; el hielo se acerca' },
    hielo:   { me: 0.05, md: 0.03, nombre: 'Hielo', col: '#cfe8f7', l1: 'μ estático 0,05 · μ dinámico 0,03', l2: 'madera sobre hielo · aproximados' },
    madera:  { me: 0.40, md: 0.30, nombre: 'Madera', col: '#d79a55', l1: 'μ estático 0,40 · μ dinámico 0,30', l2: 'madera sobre madera · aproximados' },
    cemento: { me: 0.60, md: 0.50, nombre: 'Cemento', col: '#a9b2ba', l1: 'μ estático 0,60 · μ dinámico 0,50', l2: 'madera sobre cemento · aproximados' },
};
const DT_FIS = 1 / 240;          // paso interno de la física
const DT_HIST = 1 / 30;          // cada cuánto se guarda un punto de las gráficas
const T_ESTELA = 0.5;            // la estela: una caja cada 0,5 s
const T_MAX = 120;               // al llegar aquí, el registro se para

// ── Empujar y frenar ─────────────────────────────────────────────
function nuevaCaja(m, suelo) {
    return { t: 0, x: 0, v: 0, a: 0, F: 0, fr: 0, sf: 0, m, suelo, estatico: true,
        hist: [], estela: [], marcas: [], tHist: -1, tEst: 0,
        quietaDesde: 0, empezada: false, fin: false };
}
// Fuerzas en este instante (sin mover nada): rozamiento y resultante
function fuerzasCaja(c) {
    const s = SUELOS[c.suelo], N = c.m * G, fsMax = s.me * N, fk = s.md * N;
    if (c.v === 0) {
        if (Math.abs(c.F) <= fsMax + 1e-9) return { fr: -c.F, sf: 0, estatico: true, fsMax, fk, N };
        const fr = -Math.sign(c.F) * fk; return { fr, sf: c.F + fr, estatico: false, fsMax, fk, N };
    }
    const fr = -Math.sign(c.v) * fk; return { fr, sf: c.F + fr, estatico: false, fsMax, fk, N };
}
function pasoCaja(c, dt) {
    let rest = dt;
    while (rest > 1e-12) {
        const h = Math.min(DT_FIS, rest); rest -= h;
        const f = fuerzasCaja(c);
        c.fr = f.fr; c.sf = f.sf; c.estatico = f.estatico; c.a = f.sf / c.m;
        const v0 = c.v; let v1 = v0 + c.a * h;
        // Si la velocidad cruza el cero, la caja se para en ese instante; luego el rozamiento estático decide
        if (v0 !== 0 && Math.sign(v1) !== Math.sign(v0)) {
            const tc = Math.abs(v0 / c.a);
            c.x += v0 * tc / 2; v1 = 0;
            c.v = 0; const f2 = fuerzasCaja(c);
            c.fr = f2.fr; c.sf = f2.sf; c.estatico = f2.estatico; c.a = f2.sf / c.m;
            if (!f2.estatico) { c.v = c.a * (h - tc); c.x += c.v * (h - tc) / 2; }
            c.parada = true;
        } else { c.x += (v0 + v1) / 2 * h; c.v = Math.abs(v1) < 1e-12 ? 0 : v1; }
        c.t += h;
        if (c.t >= c.tEst - 1e-9) { c.estela.push({ t: c.tEst, x: c.x }); c.tEst += T_ESTELA; }
        if (c.t - c.tHist >= DT_HIST - 1e-9) { c.hist.push({ t: c.t, x: c.x, v: c.v, F: c.F, fr: c.fr, sf: c.sf }); c.tHist = c.t; }
        // marcas de rozamiento: un tramo por cada vez que desliza
        if (c.v !== 0) {
            const mk = c.marcas[c.marcas.length - 1];
            if (!mk || mk.cerrada) c.marcas.push({ x0: c.x, x1: c.x, cerrada: false }); else mk.x1 = c.x;
        } else if (c.marcas.length) c.marcas[c.marcas.length - 1].cerrada = true;
    }
    // valores del instante para dibujar
    const f = fuerzasCaja(c);
    c.fr = f.fr; c.sf = f.sf; c.estatico = f.estatico; c.a = f.sf / c.m;
}
// Primer punto de las gráficas (al empezar)
function iniciarRegistro(c) {
    const f = fuerzasCaja(c);
    c.fr = f.fr; c.sf = f.sf;
    c.hist.push({ t: c.t, x: c.x, v: c.v, F: c.F, fr: c.fr, sf: c.sf }); c.tHist = c.t;
    if (!c.estela.length) { c.estela.push({ t: 0, x: c.x }); c.tEst = T_ESTELA; }
}

// ── Acción y reacción ────────────────────────────────────────────
const T_EMPUJON = 0.5, T_FIN_R = 3;
// caso 'dos': A (izquierda) y B (derecha) se empujan con las manos
// caso 'valla': A empuja la valla, que está sujeta al suelo y no se mueve
function patinadores(mA, mB, F, caso, t) {
    const te = Math.min(t, T_EMPUJON), tras = Math.max(0, t - T_EMPUJON);
    const aA = -F / mA, aB = caso === 'valla' ? 0 : F / mB;
    const vA = aA * te, vB = aB * te;
    return {
        t, empujando: t > 0 && t < T_EMPUJON,
        FA: t < T_EMPUJON ? -F : 0, FB: t < T_EMPUJON && caso !== 'valla' ? F : 0,
        aA: t < T_EMPUJON ? aA : 0, aB: t < T_EMPUJON ? aB : 0,
        vA, vB, xA: 0.5 * aA * te * te + vA * tras, xB: 0.5 * aB * te * te + vB * tras,
    };
}
