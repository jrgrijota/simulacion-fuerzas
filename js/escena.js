// ═══════════════════════════════════════════════════════════════════
//  ESCENA DE «FUERZAS Y LEYES DE NEWTON» (plantilla v1.1)
//  Común: js/escena-comun.js, js/arranque-comun.js, js/dibujo-comun.js, js/retos-comun.js.
//  Física: js/fisica.js. Dibujos del boceto aprobado: js/dibujo.js. Retos: js/retos.js.
//
//  Retícula «escena grande» (como Caída libre): tarjeta de la escena de
//  880 × 680 a la izquierda (mundo de 540 arriba, con el círculo «Fuerzas
//  sobre…», y mandos debajo) y columna de 434 a la derecha con el panel de
//  estado y las dos gráficas ampliables. Móvil: una columna de 370
//  (escena → círculo → mandos → panel → gráficas).
// ═══════════════════════════════════════════════════════════════════
let CV_W = 1330, CV_H = 680;       // usados por arranque-comun.js
let ESC_MOVIL = null;
let LAY = null;

const S = {
    modo: 'empujar',                // empujar | reaccion
    suelo: 'madera', m: 40, F: 0, pn: false, estela: true,
    caja: null, estado: 'listo',    // listo | marcha | reposo | fin
    persona: { x: -1.085, dir: 1, modo: 'pie', t0: -1e9, ancla: 0 },
    soltada: null,                  // { x, cara, t } dónde y cuándo se soltó
    r: { caso: 'dos', mA: 40, mB: 80, F: 200, t: 0, estado: 'listo' },
    zoom: null,                     // gráfica ampliada: 'g1' | 'g2' | null
    tag: '', tagT0: 0, selloT0: 0, selloK: '',
    retos: { crucero: 0, frenada: false },
};
const NOMBRE_SUELO = { ideal: 'sin rozamiento', hielo: 'hielo', madera: 'madera', cemento: 'cemento' };

// Colores de cada tema para lo que rodea a la escena (texto del panel, curvas en el papel)
const TEMA_PROPIO = {
    pizarra:   { gF: '#b0287f', gR: '#b4560a', gS: '#24323f', gV: '#178a55', gA: '#c25e00', gB: '#1f6fae', gW: '#6b7f90', ejePapel: '#6f8aa1', cursor: '#00c8ff', mut: '#b5d3ec', linea: '#2d6996', tagNeutro: '#9fc4e0' },
    dia:       { gF: '#b0287f', gR: '#b4560a', gS: '#24323f', gV: '#178a55', gA: '#c25e00', gB: '#1f6fae', gW: '#6b7f90', ejePapel: '#6f8aa1', cursor: '#0369a1', mut: '#3f5f7a', linea: '#a9c6de', tagNeutro: '#9fc4e0' },
    marca:     { gF: '#be185d', gR: '#c2410c', gS: '#1e293b', gV: '#047857', gA: '#c2410c', gB: '#1d4ed8', gW: '#64748b', ejePapel: '#94a3b8', cursor: '#0369a1', mut: '#475569', linea: '#cbd5e1', tagNeutro: '#cbd5e1' },
    contraste: { gF: '#ff77cc', gR: '#ffaa00', gS: '#ffffff', gV: '#00ff88', gA: '#ffaa00', gB: '#33aaff', gW: '#cccccc', ejePapel: '#ffffff', cursor: '#00ffff', mut: '#dddddd', linea: '#ffff00', tagNeutro: '#ffffff' },
};

// ═════════ RETÍCULA ═════════
function calcularEscena() {
    const movil = esMovil(), cambia = movil !== ESC_MOVIL;
    ESC_MOVIL = movil;
    const antesH = CV_H;
    LAY = movil ? retMovil() : retEscritorio();
    CV_W = LAY.W; CV_H = LAY.H;
    colocarMandos();
    return cambia || antesH !== CV_H;
}
function retEscritorio() {
    return { W: 1330, H: 680, movil: false, esc: { x: 0, y: 0, w: 880, h: 680 }, mundo: { w: 880, h: 540 },
        mandos: { x: 0, y: 540, w: 880, h: 140 }, panel: { x: 896, y: 0, w: 434, h: 290 }, graf: { x: 896, y: 306, w: 434, h: 374 } };
}
function retMovil() {
    const HE = 300, HD = 300, hM = S.modo === 'reaccion' ? 318 : 250, hP = 300, hG = 470;
    const y1 = HE + 16, y2 = y1 + HD + 16, y3 = y2 + hM + 16, y4 = y3 + hP + 16;
    return { W: 370, H: y4 + hG + 6, movil: true, esc: { x: 0, y: 0, w: 370, h: HE }, mundo: { w: 370, h: HE },
        dcl: { x: 0, y: y1, w: 370, h: HD }, mandos: { x: 0, y: y2, w: 370, h: hM }, panel: { x: 0, y: y3, w: 370, h: hP }, graf: { x: 0, y: y4, w: 370, h: hG } };
}
function colocarMandos() {
    if (!LAY) return;
    const M = LAY.mandos, m = LAY.movil;
    ['mandos-empujar', 'mandos-reaccion'].forEach(id => colocarSobreLienzo($(id), m ? { x: M.x + 16, y: M.y + 14, w: M.w - 32 } : { x: 24, y: M.y + 12, w: M.w - 48 }, CV_W, CV_H));
    colocarZoom();
}
// Vista del mundo en el móvil: el mundo del boceto (880 × 540) reducido y recortado
const MOV = { s: 0.66, x0: 118, y0: 88 };

// ═════════ TARJETAS Y PAPEL ═════════
function tarjetaE(x, y, w, h, r = 24, fill) {
    if (THEME.fun) forma(R(x + 4, y + 5, w, h, r), { f: INK, op: 0.55 });
    forma(R(x, y, w, h, r), { f: fill || THEME.cardBg, s: THEME.cardEdge, sw: 1.5 });
}
function papel(x, y, w, h) {
    if (THEME.fun) forma(R(x + 4, y + 5, w, h, 16), { f: INK, op: 0.55 });
    forma(R(x, y, w, h, 16), { f: THEME.paper, s: THEME.fun ? INK : THEME.paperLine, sw: THEME.fun ? 2.5 : 1.5 });
}

// ═════════ EMPUJAR Y FRENAR: ESTADO Y TIEMPO ═════════
function nuevaEmpujar() {
    S.caja = nuevaCaja(S.m, S.suelo); S.caja.F = S.F;
    S.estado = 'listo'; S.soltada = null;
    S.persona = { x: -1.085, dir: 1, modo: S.F ? 'empuja' : 'pie', t0: -1e9, ancla: 0 };
    S.retos.crucero = 0; S.retos.frenada = false;
}
function arrancarSiHaceFalta() {
    const c = S.caja;
    if (S.estado === 'fin') return;
    if (S.estado === 'listo' && c.F !== 0) { iniciarRegistro(c); S.estado = 'marcha'; }
    else if (S.estado === 'reposo' && c.F !== 0) S.estado = 'marcha';
}
// Cambia tu fuerza (deslizador, teclas o «Soltar»)
function fijarFuerza(F, desdeDeslizador) {
    F = Math.max(-300, Math.min(300, Math.round(F)));
    const c = S.caja, antes = S.F;
    S.F = F; c.F = F;
    if (!desdeDeslizador) { $('sl-fuerza').value = String(F); }
    pintarFuerza();
    // la persona: se pega a la caja al empujar; al soltar se queda donde estaba
    const P = S.persona, dir = Math.sign(F) || P.dir;
    if (F !== 0 && (antes === 0 || Math.sign(antes) !== Math.sign(F))) {
        P.modo = 'empuja'; P.dir = dir; P.t0 = millis(); P.ancla = c.x; S.soltada = null;
    } else if (F === 0 && antes !== 0) {
        P.modo = 'pie'; P.t0 = millis();
        P.x = c.x - P.dir * 1.085;
        S.soltada = { x: c.x - P.dir * 0.5, t: c.t };
    }
    arrancarSiHaceFalta();
}
function avanzarEmpujar(dt) {
    const c = S.caja;
    if (S.estado !== 'marcha' || dt <= 0) return;
    pasoCaja(c, dt);
    comprobarRetosCaja(dt);
    if (c.v === 0 && c.F === 0) {
        if (!c.quietaDesde) c.quietaDesde = c.t;
        else if (c.t - c.quietaDesde > 1.5) S.estado = 'reposo';
    } else c.quietaDesde = 0;
    if (c.t >= T_MAX) { S.estado = 'fin'; anunciar({ tag: 'fin-' + Date.now(), txt: i18n.t('El registro llega hasta 120 s. Pulsa «Reiniciar» para empezar otra vez.') }); }
    if (S.persona.modo === 'empuja') S.persona.x = c.x - S.persona.dir * 1.085;
}

// ═════════ ACCIÓN Y REACCIÓN: ESTADO Y TIEMPO ═════════
function nuevaReaccion() { S.r.t = 0; S.r.estado = 'listo'; S.r.hist = []; }
function empujon() {
    if (S.modo !== 'reaccion') return;
    S.r.t = 0; S.r.estado = 'marcha'; S.r.hist = [];
    if (TIEMPO.pausa && TIEMPO.ui) TIEMPO.ui.pausar(false);
    anunciar({ tag: 'empujon-' + Date.now(), txt: S.r.caso === 'valla' ? i18n.t('A empuja la valla durante 0,5 s.') : i18n.t('A y B se empujan durante 0,5 s.') });
}
function avanzarReaccion(dt) {
    const r = S.r;
    if (r.estado !== 'marcha' || dt <= 0) return;
    r.t = Math.min(T_FIN_R, r.t + dt);
    const e = patinadores(r.mA, r.mB, r.F, r.caso, r.t);
    if (!r.hist.length || r.t - r.hist[r.hist.length - 1].t >= DT_HIST - 1e-9 || r.t >= T_FIN_R) r.hist.push({ t: r.t, FA: e.FA, FB: e.FB, vA: e.vA, vB: e.vB });
    if (r.t >= T_FIN_R) { r.estado = 'fin'; comprobarRetoTriple(); }
    else if (r.t >= T_EMPUJON && r.t - dt < T_EMPUJON) comprobarRetoTriple();
}

// ═════════ TIEMPO COMÚN ═════════
const DT_PASO = 0.05;   // un paso del transporte (⏭): 0,05 s
function avanzar() {
    // Pausa, paso a paso y cámara lenta (js/escena-comun.js, apartado 10)
    const dt = dtDelFotograma(Math.min(deltaTime || 16.7, 50) / 1000, DT_PASO);
    if (S.modo === 'empujar') avanzarEmpujar(dt); else avanzarReaccion(dt);
}
function reiniciar() {
    if (S.modo === 'empujar') { fijarFuerza(0); nuevaEmpujar(); }
    else nuevaReaccion();
    S.zoom = null; colocarZoom();
    anunciar({ tag: 'reinicio-' + Date.now(), txt: i18n.t('Vuelta al principio.') });
}

// ═════════ RETOS ═════════
function comprobarRetosCaja(dt) {
    const c = S.caja, R_ = RETOS_ESCENA;
    // Velocidad de crucero: madera, empujando, moviéndose y con resultante (casi) nula durante 3 s
    if (S.suelo === 'madera' && c.F !== 0 && Math.abs(c.v) > 0.05 && Math.abs(c.sf) <= 3) { S.retos.crucero += dt; if (S.retos.crucero >= 3) R_.hecho('crucero'); }
    else S.retos.crucero = 0;
    // Aparca en la línea
    if (c.v === 0 && c.F === 0 && c.marcas.length && Math.abs(c.x - 8) <= 0.1) R_.hecho('aparca');
    // Arranque difícil
    if (S.suelo === 'cemento' && c.m === 50 && c.v !== 0) R_.hecho('arranque');
    // Frenada limpia: en el hielo, empujando al revés hasta pararla sin que vuelva
    if (S.suelo === 'hielo' && c.v !== 0 && c.F * c.v < 0) S.retos.frenada = true;
    if (c.parada) { if (c.v === 0 && S.retos.frenada && S.suelo === 'hielo') R_.hecho('frenada'); S.retos.frenada = false; c.parada = false; }
}
function comprobarRetoTriple() {
    const r = S.r, e = patinadores(r.mA, r.mB, r.F, r.caso, r.t);
    if (r.caso === 'dos' && e.vB !== 0 && Math.abs(Math.abs(e.vA / e.vB) - 3) < 0.02) RETOS_ESCENA.hecho('triple');
}

// ═════════ MUNDO: EMPUJAR Y FRENAR ═════════
function dibujarMundoEmpujar() {
    const c = S.caja, xc = c.x, v = { xc, px: PX_CAJA, cx: CX_CAJA }, X = (x) => CX_CAJA + (x - xc) * PX_CAJA;
    pared(xc, false, PX_CAJA);
    suelo(S.suelo, v);
    foco(CX_CAJA);
    // estela: la caja cada 0,5 s, detrás de la caja
    if (S.estela) {
        const vis = c.estela.filter(e => Math.abs(X(e.x) - CX_CAJA) > PX_CAJA * 0.95 && X(e.x) > -100 && X(e.x) < SW + 100).slice(-8);
        vis.forEach((e, i) => cajaFantasma(X(e.x), YG, 0.16 + 0.05 * (i + 8 - vis.length)));
    }
    // marcas de rozamiento en la madera y el cemento (en el hielo y en el suelo ideal no quedan)
    if (S.suelo === 'madera' || S.suelo === 'cemento') {
        const col = S.suelo === 'madera' ? '#6b3a12' : '#4b5359';
        c.marcas.forEach(mk => {
            const a = X(Math.min(mk.x0, mk.x1) - 0.5), b = X(Math.max(mk.x0, mk.x1) + 0.5);
            if (b < -10 || a > SW + 10) return;
            [[-6, 0.55], [-18, 0.4]].forEach(([dy, op]) => forma(`M${Math.max(-10, a)} ${YG + dy}H${Math.min(SW + 10, b)}`, { s: col, sw: 3, lc: 'round', op }));
        });
    }
    // marca de dónde se soltó (si está a la vista) o aviso con flecha
    const sol = S.soltada && c.v !== 0 ? S.soltada : (S.soltada && Math.abs(c.x - S.soltada.x) > 0.6 ? S.soltada : null);
    // persona
    dibujarPersona(X);
    lineasVel(c.v >= 0 ? CX_CAJA - PX_CAJA / 2 : CX_CAJA + PX_CAJA / 2 + 20, YG, c.v, Math.sign(c.v) || 1);
    cajaMadera(CX_CAJA, YG);
    if (sol) {
        const sx = X(sol.x);
        if (sx > 20 && sx < SW - 20) {
            forma(`M${sx} ${YG + 34}l-9 -14h18z`, { f: CO.F, s: INK, sw: 2.2, lj: 'round' });
            etiqueta(Math.max(96, Math.min(SW - 96, sx)), YG + 92, i18n.t('la soltaste aquí'), CO.F);
        } else {
            const izq = sx <= 20;
            etiqueta(izq ? 22 : SW - 22, YG + 108, (izq ? '← ' : '') + i18n.t('soltada en x = {x} m', { x: f1(sol.x, 1) }) + (izq ? '' : ' →'), CO.F, izq ? 'start' : 'end');
        }
    }
    // cota del momento clave: en el suelo ideal, la misma distancia en cada 0,5 s
    if (S.suelo === 'ideal' && c.F === 0 && c.v !== 0 && S.estela && S.soltada) {
        const tras = c.estela.filter(e => e.t >= S.soltada.t + 0.25);
        if (tras.length >= 2) {
            const a = X(tras[tras.length - 2].x), b = X(tras[tras.length - 1].x);
            if (Math.min(a, b) > 10 && Math.max(a, b) < SW - 10) cotaSuelo(Math.min(a, b), Math.max(a, b), YG + 76, i18n.t('{d} m en cada 0,5 s', { d: f1(Math.abs(c.v) * 0.5, 1) }));
        }
    }
    vineta();
}
function dibujarPersona(X) {
    const P = S.persona, c = S.caja, h = 1.7 * PX_CAJA, k = h / 224;
    const desde = Math.min(1, (millis() - P.t0) / 350);
    let pose;
    if (P.modo === 'empuja') {
        const amp = 50, ciclo = (P.dir * (c.x - P.ancla) * PX_CAJA / k) / (2 * amp);
        const kv = Math.min(1, Math.abs(c.v) / 0.25);
        const andando = kv > 0 ? mezclaPose(POSES.empuja, poseCaminando(POSES.empuja, ((ciclo % 1) + 1) % 1, amp), kv) : POSES.empuja;
        pose = desde < 1 ? mezclaPose(POSES.pie, andando, desde) : andando;
    } else pose = desde < 1 ? mezclaPose(POSES.empuja, POSES.pie, desde) : POSES.pie;
    const sx = P.modo === 'empuja' ? CX_CAJA - P.dir * (PX_CAJA / 2 + 76) : X(P.x);
    if (sx < -200 || sx > SW + 200) return;
    personaje(sx, YG - 14, h, pose, { dir: P.dir, parpadeo: P.modo !== 'empuja' && (millis() % 4200) < 130 });
}

// ═════════ MUNDO: ACCIÓN Y REACCIÓN ═════════
// Altura de cada patinador según su masa (para que se vea quién pesa más)
const alturaDe = (m) => 1.42 + (m - 20) / 100 * 0.46;
function vistaReaccion() {
    const r = S.r, e = patinadores(r.mA, r.mB, r.F, r.caso, r.t);
    const hA = alturaDe(r.mA), hB = alturaDe(r.mB);
    const xA = -66 * hA / 224 + e.xA, xB = r.caso === 'valla' ? 0 : 62 * hB / 224 + e.xB;
    const lo = xA - 0.9, hi = r.caso === 'valla' ? 0.9 : xB + 0.9;
    // la cámara se aleja para que quepan los dos sin pasar por debajo del círculo
    const px = Math.min(115, 520 / (hi - lo)), cx = 300;
    return { e, xA, xB, hA, hB, px, xc: (lo + hi) / 2, cx, X: (x) => cx + (x - (lo + hi) / 2) * px };
}
function poseTras(base, t) {   // tras el empujón, los brazos se abren para el equilibrio
    const k = Math.max(0, Math.min(1, (t - T_EMPUJON) / 0.3));
    return k > 0 ? mezclaPose(base, POSES.desliza, k) : base;
}
function dibujarMundoReaccion() {
    const r = S.r, V = vistaReaccion(), { e, px, X } = V;
    pared(V.xc, true, px);
    suelo('hielo', { xc: V.xc, px, cx: V.cx });
    const mid = X(0);
    foco(mid - 20);
    const oA = { patines: true, pal: PAL_A }, oB = { dir: -1, patines: true, pal: PAL_B };
    const poseA = poseTras(POSES.patina, r.t), poseB = poseTras(POSES.patinaB, r.t);
    // estela: cada patinador cada 0,5 s
    if (S.estela && r.t > 0) {
        for (let tt = 0; tt < r.t - 0.25; tt += T_ESTELA) {
            const q = patinadores(r.mA, r.mB, r.F, r.caso, tt);
            if (Math.abs(q.xA - e.xA) > 0.35) personajeFantasma(X(-66 * V.hA / 224 + q.xA), YG - 10, V.hA * px, poseTras(POSES.patina, tt), oA, 0.2);
            if (r.caso !== 'valla' && Math.abs(q.xB - e.xB) > 0.35) personajeFantasma(X(62 * V.hB / 224 + q.xB), YG - 4, V.hB * px, poseTras(POSES.patinaB, tt), oB, 0.2);
        }
    }
    if (r.caso === 'valla') vallaLateral(X(0) + 4, YG - 6, px);
    lineasVel(X(V.xA) + 30, YG - 20, e.vA * 0.8, -1);
    if (r.caso !== 'valla') lineasVel(X(V.xB) - 30, YG - 14, e.vB * 0.8, 1);
    personaje(X(V.xA), YG - 10, V.hA * px, poseA, oA);
    if (r.caso !== 'valla') personaje(X(V.xB), YG - 4, V.hB * px, poseB, oB);
    etiqueta(X(V.xA) - 20 * px / 115, YG + 92, 'A · ' + r.mA + ' kg', CO.A);
    if (r.caso !== 'valla') etiqueta(X(V.xB) + 20 * px / 115, YG + 92, 'B · ' + r.mB + ' kg', CO.B);
    else etiqueta(X(0) + 30, YG + 92, i18n.t('valla sujeta al suelo'), '#f1c84b');
    vineta();
    return { mid, V };
}

// ═════════ CÍRCULO «FUERZAS SOBRE…» ═════════
const DCL = { cx: 708, cy: 182, r: 160 };
function dclEmpujar(foco_) {
    const { cx, cy, r } = DCL, c = S.caja;
    dclMarco(cx, cy, r, foco_ ? CX_CAJA : null, YG - 52, 30);
    const P = c.m * G, KF = S.pn ? Math.min(0.6, 88 / P) : 0.6;
    recortar(E(cx, cy, r - 4, r - 4), () => {
        const yb = cy - 6;
        cajita(cx, yb);
        const F = c.F, fr = c.fr;
        if (S.pn) {
            flechaG(cx, yb, cx, yb + P * KF, CO.P, 6, 17);
            flechaG(cx, yb, cx, yb - P * KF, CO.N, 6, 17);
            etiqueta(cx + 14, yb + P * KF - 4, i18n.t('peso') + ' ' + f1(P, 0) + ' N', CO.P, 'start', 15);
            etiqueta(cx + 14, yb - P * KF + 6, i18n.t('normal') + ' ' + f1(P, 0) + ' N', CO.N, 'start', 15);
        }
        if (F) flechaG(cx, yb, cx + F * KF, yb, CO.F);
        if (fr) flechaG(cx, yb + 4, cx + fr * KF, yb + 4, CO.R);
        const ly = S.pn ? cy + 30 : cy + 40;
        const ladoF = Math.sign(F), ladoR = Math.sign(fr);
        if (F) etiqueta(S.pn ? cx + ladoF * 16 : cx + F * KF / 2 + ladoF * 34, S.pn && ladoF === ladoR ? ly - 30 : ly, i18n.t('tu fuerza') + ' ' + f1(Math.abs(F), 0) + ' N', CO.F, S.pn ? (ladoF > 0 ? 'start' : 'end') : 'middle');
        if (fr) etiqueta(S.pn ? cx + ladoR * 16 : cx + fr * KF / 2 + (F ? ladoR * 52 : ladoR * 8), ly, i18n.t('rozamiento') + ' ' + f1(Math.abs(fr), 0) + ' N', CO.R, S.pn ? (ladoR > 0 ? 'start' : 'end') : 'middle');
        if (!F && !fr && !S.pn) T(cx, cy + 44, i18n.t('ninguna fuerza horizontal'), { fs: 16, w: 600, a: 'middle', c: '#cfe3f3' });
        // fila de la velocidad (arriba) y de la resultante (abajo), con el mismo origen
        const yv = S.pn ? cy - 112 : cy - 80, ys = S.pn ? cy + 98 : cy + 72;
        forma(`M${cx} ${yv + 14}V${ys - 20}`, { s: '#cfe3f3', sw: 1.4, dash: [3, 5], op: 0.6 });
        const lv = Math.max(-118, Math.min(118, c.v * 44));
        flechaG(cx, yv, cx + lv, yv, CO.V, 6, 17);
        circ_(cx, yv, 5, { f: CO.V, s: INK, sw: 2 });
        if (S.pn) etiqueta(c.v >= 0 ? cx - 14 : cx + 14, yv + 28, 'v = ' + f1(c.v, 2) + ' m/s', CO.V, c.v >= 0 ? 'end' : 'start', 15);
        else etiqueta(cx + lv / 2, yv - 28, 'v = ' + f1(c.v, 2) + ' m/s', CO.V);
        const ls = Math.max(-118, Math.min(118, c.sf * KF));
        flechaHueca(cx, ys, ls, '#ffffff');
        if (S.pn) etiqueta(c.sf >= 0 ? cx - 16 : cx + 16, ys, i18n.t('resultante') + ' ' + f1(c.sf, 0) + ' N', CO.S, c.sf >= 0 ? 'end' : 'start', 15);
        else etiqueta(cx + ls / 2, ys + 34, i18n.t('resultante') + ' ' + f1(c.sf, 0) + ' N', CO.S);
        if (S.pn) escalaBarra(cx - 146, cy - 46, 50 * KF, '= 50 N'); else escalaBarra(cx - 78, cy - 138, 50 * KF, '= 50 N');
    });
    dclTitulo(cx, cy, r, i18n.t('Fuerzas sobre la caja'));
}
function dclReaccion(focoX) {
    const { cx, cy, r } = DCL, R_ = S.r, e = patinadores(R_.mA, R_.mB, R_.F, R_.caso, R_.t), valla = R_.caso === 'valla';
    dclMarco(cx, cy, r, focoX, YG - 128, 26);
    const PA = R_.mA * G, PB = R_.mB * G, KF = S.pn ? Math.min(0.38, 66 / Math.max(PA, valla ? PA : PB)) : Math.min(0.5, 110 / R_.F);
    recortar(E(cx, cy, r - 4, r - 4), () => {
        const xa = cx - 46, xb = cx + 46;
        if (S.pn) {
            [[xa, PA], ...(valla ? [] : [[xb, PB]])].forEach(([x, P]) => { flechaG(x, cy, x, cy + P * KF, CO.P, 5, 14); flechaG(x, cy, x, cy - P * KF, CO.N, 5, 14); });
            T(cx, cy + 112, i18n.t('peso = normal:'), { fs: 15, w: 600, a: 'middle', c: '#cfe3f3', sys: true });
            T(cx, cy + 128, 'A ' + f1(PA, 0) + ' N' + (valla ? '' : ' · B ' + f1(PB, 0) + ' N'), { fs: 15, w: 600, a: 'middle', c: '#cfe3f3', sys: true });
        }
        const cB = valla ? '#f1c84b' : CO.B;
        if (e.FA) { flechaG(xa, cy, xa + e.FA * KF, cy, cB); flechaG(xb, cy, xb - e.FA * KF, cy, CO.A); }
        ficha(xa, cy, 'A', CO.A);
        if (valla) fichaValla(xb, cy); else ficha(xb, cy, 'B', CO.B);
        if (e.FA) {
            etiqueta(cx - 76, cy + 44, (valla ? i18n.t('valla sobre A') : i18n.t('B sobre A')) + ' · ' + f1(-e.FA, 0) + ' N', cB);
            etiqueta(cx + 76, cy - 40, (valla ? i18n.t('A sobre la valla') : i18n.t('A sobre B')) + ' · ' + f1(-e.FA, 0) + ' N', CO.A);
        } else if (R_.t > 0) { T(cx, cy + 44, i18n.t('ya no se tocan:'), { fs: 15, w: 600, a: 'middle', c: '#cfe3f3' }); T(cx, cy + 64, i18n.t('ninguna fuerza horizontal'), { fs: 15, w: 600, a: 'middle', c: '#cfe3f3' }); }
        else T(cx, cy + 50, i18n.t('aún no se empujan'), { fs: 16, w: 600, a: 'middle', c: '#cfe3f3' });
        const lv = (v) => Math.max(-110, Math.min(110, v * 40));
        if (e.vA) { flechaG(xa, cy - 82, xa + lv(e.vA), cy - 82, CO.V, 6, 17); etiqueta(xa + 6, cy - 82, f1(e.vA, 2) + ' m/s', CO.V, 'start'); }
        if (e.vB) { flechaG(xb, cy + 86, xb + lv(e.vB), cy + 86, CO.V, 6, 17); etiqueta(xb - 6, cy + 86, '+' + f1(e.vB, 2) + ' m/s', CO.V, 'end'); }
        escalaBarra(cx - 104, cy - 112, 50 * KF, '= 50 N');
    });
    dclTitulo(cx, cy, r, valla ? i18n.t('Fuerzas sobre A y la valla') : i18n.t('Fuerzas sobre cada uno'));
}

// ═════════ LECTURAS, RÓTULO Y SELLO (encima del mundo) ═════════
function hud(m) {
    const c = S.caja, emp = S.modo === 'empujar';
    const rot = emp ? (S.suelo === 'ideal' ? i18n.t('suelo ideal sin rozamiento · estela: la caja cada 0,5 s') : i18n.t('eje x hacia la derecha · estela: la caja cada 0,5 s'))
        : i18n.t('eje x hacia la derecha · rozamiento de los patines casi nulo');
    if (!m) {
        rotuloEsc(16, 14, rot);
        lectura(16, 54, 't', f1(emp ? c.t : S.r.t, 2) + ' s', CO.mut);
        if (emp) lectura(184, 54, 'v', f1(c.v, 2) + ' m/s', CO.V);
    } else {
        grupo({ x: 10, y: 10, s: 0.72 }, () => {
            lectura(0, 0, 't', f1(emp ? c.t : S.r.t, 2) + ' s', CO.mut);
            if (emp) lectura(168, 0, 'v', f1(c.v, 2) + ' m/s', CO.V);
        });
    }
    // sello del momento clave
    let k = '', tit = '', sub = '';
    if (emp && S.suelo === 'ideal' && c.F === 0 && c.v !== 0 && S.soltada && c.t - S.soltada.t >= 0.6) { k = 'sola'; tit = i18n.t('¡SIGUE SOLA!'); sub = i18n.t('nadie la empuja: {v} m/s', { v: f1(Math.abs(c.v), 1) }); }
    if (!emp && S.r.t > 0 && S.r.t <= 2.8) { k = 'iguales'; tit = i18n.t('¡IGUALES!'); sub = S.r.caso === 'valla' ? i18n.t('{f} N y {f} N, en sentidos opuestos', { f: S.r.F }) : i18n.t('{f} N y {f} N, en sentidos opuestos', { f: S.r.F }); }
    if (k !== S.selloK) { S.selloK = k; S.selloT0 = millis(); }
    if (k) {
        if (!m) selloPapel(emp ? 60 : 22, emp ? 128 : 122, tit, sub, S.selloT0);
        else grupo({ x: 12, y: 64, s: 0.62 }, () => selloPapel(0, 0, tit, sub, S.selloT0));
    }
}

// ═════════ PANEL DE ESTADO ═════════
const nN = (v) => f1(Math.abs(v) < 0.5 ? 0 : v, 0);
function sentido(v) { return Math.abs(v) < 0.5 ? '' : v > 0 ? i18n.t('(hacia la derecha)') : i18n.t('(hacia la izquierda)'); }
function ecuacionSuma(F, fr, sf) {
    if (!fr) return 'ΣF = ' + nN(F) + ' N';
    return 'ΣF = ' + nN(F) + (fr < 0 ? ' − ' : ' + ') + f1(Math.abs(fr), 0) + ' = ' + nN(sf) + ' N';
}
function estadoPanel() {
    if (S.modo === 'reaccion') return estadoReaccion();
    const c = S.caja, s = SUELOS[S.suelo], F = c.F, v = c.v, sf = c.sf, fk = s.md * c.m * G, fsMax = s.me * c.m * G;
    const nom = i18n.t(NOMBRE_SUELO[S.suelo]);
    const eqs = [ecuacionSuma(F, c.fr, sf) + '  ' + sentido(sf), 'a = ΣF / m = ' + nN(sf) + ' / ' + c.m + ' = ' + f1(Math.abs(sf) < 0.5 ? 0 : sf / c.m, 2) + ' m/s²'];
    const o = { tag2: nom + ' · ' + c.m + ' kg', eq: eqs };
    if (S.estado === 'listo') return Object.assign(o, { k: 'reposo', tag: i18n.t('EN REPOSO'), col: THEME.tagNeutro, msg: i18n.t('La caja está quieta. Arrastra «Tu fuerza» (o pulsa → en el teclado) para empujarla y mira qué fuerzas actúan sobre ella.') });
    if (v === 0) {
        if (F !== 0) return Object.assign(o, { k: 'quieta', tag: i18n.t('QUIETA'), col: CO.N, msg: i18n.t('Empujas con {f} N, pero la caja no se mueve: el rozamiento estático iguala tu fuerza ({f} N). Puede llegar hasta {m} N.', { f: f1(Math.abs(F), 0), m: f1(fsMax, 0) }) });
        return Object.assign(o, { k: 'parada', tag: i18n.t('PARADA'), col: THEME.tagNeutro, msg: c.marcas.length ? i18n.t('El rozamiento la ha frenado hasta pararla en x = {x} m. Ahora, quieta y sin empujar, ninguna fuerza horizontal actúa sobre ella.', { x: f1(c.x, 2) }) : i18n.t('La caja está quieta y nadie la empuja: ninguna fuerza horizontal actúa sobre ella.') });
    }
    if (F !== 0) {
        if (Math.abs(sf) < 1.5) return Object.assign(o, { k: 'constante', tag: i18n.t('VELOCIDAD CONSTANTE'), col: CO.V, msg: i18n.t('Empujas con {f} N y el rozamiento frena con {r} N: se equilibran. La resultante es cero y la caja sigue a la misma velocidad.', { f: f1(Math.abs(F), 0), r: f1(fk, 0) }) });
        if (sf * v > 0) return Object.assign(o, { k: 'acelera', tag: i18n.t('ACELERA'), col: CO.F, msg: c.fr ? i18n.t('Empujas con {f} N y el rozamiento frena con {r} N. Gana tu fuerza por {d} N: por eso la caja va cada vez más deprisa.', { f: f1(Math.abs(F), 0), r: f1(Math.abs(c.fr), 0), d: f1(Math.abs(sf), 0) }) : i18n.t('Empujas con {f} N y no hay rozamiento: la resultante es tu fuerza y la caja va cada vez más deprisa.', { f: f1(Math.abs(F), 0) }) });
        if (F * v < 0) return Object.assign(o, { k: 'frena-reves', tag: i18n.t('FRENA'), col: CO.R, msg: i18n.t('Empujas al revés mientras la caja avanza: tu fuerza y el rozamiento apuntan los dos en contra de la velocidad. Frena cada vez más.') });
        return Object.assign(o, { k: 'frena-poco', tag: i18n.t('FRENA'), col: CO.R, msg: i18n.t('Empujas con {f} N, pero el rozamiento frena con {r} N: la resultante va al revés que la velocidad y la caja va cada vez más despacio.', { f: f1(Math.abs(F), 0), r: f1(Math.abs(c.fr), 0) }) });
    }
    if (c.fr) return Object.assign(o, { k: 'frena', tag: i18n.t('FRENA'), col: CO.R, msg: i18n.t('Ya no la empujas y sigue avanzando. La única fuerza horizontal es el rozamiento, que apunta al revés que la velocidad: por eso va cada vez más despacio.') + (S.suelo === 'hielo' ? ' ' + i18n.t('En el hielo el rozamiento es pequeño: frena muy poco a poco.') : '') });
    const hace = S.soltada ? c.t - S.soltada.t : 0;
    return Object.assign(o, { k: 'sola', tag: i18n.t('VELOCIDAD CONSTANTE'), col: CO.V, msg: i18n.t('Nadie la empuja desde hace {t} s y sigue a {v} m/s. Sin rozamiento nada la frena: para seguir moviéndose no hace falta ninguna fuerza.', { t: f1(hace, 1), v: f1(Math.abs(v), 2) }) });
}
function estadoReaccion() {
    const r = S.r, e = patinadores(r.mA, r.mB, r.F, r.caso, r.t), valla = r.caso === 'valla';
    const aA = -r.F / r.mA, aB = r.F / r.mB;
    if (r.t === 0) return { k: 'listos', tag: i18n.t('LISTOS'), col: THEME.tagNeutro, tag2: valla ? i18n.t('A · {m} kg', { m: r.mA }) : 'A · ' + r.mA + ' kg · B · ' + r.mB + ' kg',
        msg: valla ? i18n.t('A está quieta junto a la valla. Pulsa «¡Empuja la valla!»: A empujará la valla con las manos durante 0,5 s.') : i18n.t('A y B están quietos sobre el hielo. Pulsa «¡Empujaos!»: A empujará a B con las manos durante 0,5 s. ¿Quién saldrá más deprisa?'),
        eq: valla ? [i18n.t('Sobre A: a = −{f} / {m} = {a} m/s²', { f: r.F, m: r.mA, a: f1(aA, 2) })] : [i18n.t('Sobre A: a = −{f} / {m} = {a} m/s²', { f: r.F, m: r.mA, a: f1(aA, 2) }), i18n.t('Sobre B: a = +{f} / {m} = +{a} m/s²', { f: r.F, m: r.mB, a: f1(aB, 2) })] };
    const eq = valla ? [i18n.t('Sobre A: a = −{f} / {m} = {a} m/s²', { f: r.F, m: r.mA, a: f1(aA, 2) }), i18n.t('Sobre la valla: la sujeta el suelo, no se mueve')]
        : [i18n.t('Sobre A: a = −{f} / {m} = {a} m/s²', { f: r.F, m: r.mA, a: f1(aA, 2) }), i18n.t('Sobre B: a = +{f} / {m} = +{a} m/s²', { f: r.F, m: r.mB, a: f1(aB, 2) })];
    if (e.empujando) return { k: 'empujon', tag: i18n.t('EMPUJÓN'), col: CO.cam, tag2: i18n.t('{t} s de 0,50 s', { t: f1(r.t, 2) }), eq,
        msg: valla ? i18n.t('A empuja la valla y, a la vez, la valla empuja a A con la misma fuerza: {f} N. La valla no se mueve porque está sujeta al suelo; A sí, porque va sobre patines.', { f: r.F })
            : i18n.t('A empuja a B y, a la vez, B empuja a A con la misma fuerza: {f} N. Actúan sobre cuerpos distintos y no se anulan.', { f: r.F }) + ' ' + (r.mA === r.mB ? i18n.t('Tienen la misma masa: salen igual de rápido.') : r.mA < r.mB ? i18n.t('A tiene menos masa: sale más deprisa.') : i18n.t('B tiene menos masa: sale más deprisa.')) };
    const vtxt = (v) => f1(v, 2);
    return { k: 'separan', tag: valla ? i18n.t('SE ALEJA') : i18n.t('SE SEPARAN'), col: CO.V, tag2: f1(r.t, 2) + ' s', eq: valla ? [i18n.t('vA = aA · 0,5 s = {v} m/s', { v: vtxt(e.vA) })] : [i18n.t('vA = aA · 0,5 s = {v} m/s', { v: vtxt(e.vA) }), i18n.t('vB = aB · 0,5 s = +{v} m/s', { v: vtxt(e.vB) })],
        msg: valla ? i18n.t('Ya no toca la valla: ninguna fuerza horizontal. A sigue a velocidad constante ({v} m/s). Lo que la empujó hacia atrás fue la valla.', { v: vtxt(e.vA) })
            : i18n.t('Ya no se tocan: ninguna fuerza horizontal. Cada uno sigue a velocidad constante: A a {a} m/s y B a +{b} m/s.', { a: vtxt(e.vA), b: vtxt(e.vB) }) + (r.mA !== r.mB ? ' ' + i18n.t('Con la misma fuerza, quien tiene menos masa sale más deprisa.') : '') };
}
// Parte un texto en líneas que caben en w (con T de dibujo-comun)
function partir(txt, w, o) {
    const pal = pegarUnidades(txt).split(' '), out = []; let l = '';
    for (const p of pal) { const prueba = l ? l + ' ' + p : p; if (l && anchoT(prueba, o) > w) { out.push(l); l = p; } else l = prueba; }
    if (l) out.push(l);
    return out;
}
function dibujarPanel() {
    const P = LAY.panel, m = LAY.movil, e = estadoPanel();
    if (e.k !== S.tag) { S.tag = e.k; S.tagT0 = millis(); anunciar({ tag: e.k, txt: e.tag + '. ' + e.msg }); }
    tarjetaE(P.x, P.y, P.w, P.h, m ? 22 : 24, THEME.panelBg);
    const px = P.x + (m ? 18 : 24), ancho_ = P.w - (m ? 36 : 48);
    // rótulo con un pequeño salto al cambiar
    const fsT = m ? 16 : 17, tw = anchoT(e.tag, { fs: fsT, w: 700 }) + 34, sal = salto(S.tagT0);
    grupo({ x: px + tw / 2, y: P.y + 37, s: sal }, () => {
        if (THEME.fun) forma(R(-tw / 2 + 3, -15, tw, 36, 18), { f: INK });
        forma(R(-tw / 2, -18, tw, 36, 18), { f: e.col, s: INK, sw: 2.5 });
        T(0, 6, e.tag, { fs: fsT, w: 700, a: 'middle', c: INK });
    });
    if (e.tag2 && anchoT(e.tag2, { fs: 15, w: 600, sys: true }) < ancho_ - tw - 12) T(P.x + P.w - (m ? 18 : 24), P.y + 43, e.tag2, { fs: 15, w: 600, c: THEME.mut, a: 'end', sys: true });
    const fs = m ? 17 : 18.5, lead = m ? 24 : 26;
    const lin = partir(e.msg, ancho_, { fs, w: 500 });
    lin.forEach((l, i) => T(px, P.y + 90 + i * lead, l, { fs, w: 500, c: THEME.text }));
    const ly = P.y + 90 + lin.length * lead - 6;
    forma(`M${px} ${ly}H${P.x + P.w - (m ? 18 : 24)}`, { s: THEME.linea, sw: 1.4 });
    e.eq.forEach((q, i) => T(px, ly + 32 + i * 30, q, { fs: m ? 16 : 17, w: 600, c: THEME.text }));
}

// ═════════ GRÁFICAS (siempre visibles, en papel) ═════════
const pasoT = (tm) => [0.25, 0.5, 1, 2, 5, 10, 20, 50, 100].find(d => tm / d <= 7) || 100;
function rango(lo, hi, n = 4) {
    if (hi - lo < 1e-6) hi = lo + 1;
    const bruto = (hi - lo) / n, p = Math.pow(10, Math.floor(Math.log10(bruto)));
    const paso = [1, 2, 2.5, 5, 10].map(k => k * p).find(s => s >= bruto - 1e-9);
    return { y0: Math.floor(lo / paso + 1e-9) * paso, y1: Math.ceil(hi / paso - 1e-9) * paso, dy: paso };
}
// La parte fija de cada gráfica (papel, cuadrícula, números, título y leyenda) se pinta en un lienzo aparte
const CAPAS_GRAF = new Map();
function capaGrafica(x, y, w, h, clave0, pinta) {
    const pd = pixelDensity(), M = 8, clave = [clave0, w, h, temaActual(), pd, ESC_MOVIL].join('|');
    let c = CAPAS_GRAF.get(x + '|' + y);
    if (!c || c.clave !== clave) {
        const cv = c ? c.cv : document.createElement('canvas');
        cv.width = Math.ceil((w + 2 * M) * pd); cv.height = Math.ceil((h + 2 * M) * pd);
        const ctx = cv.getContext('2d');
        ctx.setTransform(pd, 0, 0, pd, (M - x) * pd, (M - y) * pd);
        CTX_FUERA = ctx;
        try { pinta(); } finally { CTX_FUERA = null; }
        c = { clave, cv }; CAPAS_GRAF.set(x + '|' + y, c);
        if (CAPAS_GRAF.size > 12) CAPAS_GRAF.delete(CAPAS_GRAF.keys().next().value);
    }
    drawingContext.drawImage(c.cv, x - M, y - M, w + 2 * M, h + 2 * M);
}
// o = { tit, ud, u, t1, dt, y0, y1, dy, series: [{ pts: [[t, v]…], c, lab, w, disc }], tramos: [[t0, t1, col, lab]], cursor }
function grafica(x, y, w, h, o, G) {
    const mv = LAY.movil && !G, L = x + (G ? 64 : 50), Rr = x + w - (G ? 24 : 16), Tp = y + (G ? 62 : mv ? 80 : 52), B = y + h - (G ? 34 : 26);
    const X = (t) => L + t / o.t1 * (Rr - L), Y = (v) => B - (v - o.y0) / (o.y1 - o.y0) * (B - Tp);
    const fsE = G ? 15 : 13, fsL = G ? 16 : 14.5;
    const clave = [o.tit, o.ud, o.t1, o.dt, o.y0, o.y1, o.dy, G, o.series.map(s => s.lab + s.c + (s.disc ? 'd' : '')).join(',')].join('|');
    capaGrafica(x, y, w, h, clave, () => {
        papel(x, y, w, h);
        T(x + (G ? 22 : 16), y + (G ? 30 : 24), o.tit, { fs: G ? 19 : 15, w: 700, c: THEME.paperInk });
        let rej = '';
        for (let t = 0; t <= o.t1 + 1e-9; t += o.dt) rej += `M${X(t)} ${Tp}V${B}`;
        for (let v = o.y0; v <= o.y1 + 1e-9; v += o.dy) if (Math.abs(v) > 1e-9) rej += `M${L} ${Y(v)}H${Rr}`;
        forma(rej, { s: THEME.paperGrid, sw: 1 });
        if (o.y0 <= 1e-9) forma(`M${L} ${Y(0)}H${Rr}`, { s: THEME.ejePapel, sw: 1.8 });
        const dec = o.dt < 1 ? (o.dt < 0.5 ? 2 : 1) : 0;
        for (let t = 0; t <= o.t1 + 1e-9; t += o.dt) if (t < o.t1 - 1e-9) T(X(t), B + (G ? 21 : 17), i18n.num(+t.toFixed(2), Math.abs(t - Math.round(t)) < 1e-9 ? 0 : dec), { fs: fsE, a: 'middle', c: THEME.paperInk, sys: true });
        const salto_ = (B - Tp) / Math.round((o.y1 - o.y0) / o.dy) < (G ? 26 : 20) ? 2 : 1;
        for (let v = o.y0; v <= o.y1 + 1e-9; v += o.dy) if (Math.round((v - o.y0) / o.dy) % salto_ === 0) T(L - 7, Y(v) + (G ? 5 : 4), f1(+v.toFixed(3), Math.abs(v - Math.round(v)) < 1e-9 ? 0 : 1), { fs: fsE, a: 'end', c: THEME.paperInk, sys: true });
        T(Rr + 4, B + (G ? 21 : 17), 't (s)', { fs: fsE, w: 700, a: 'end', c: THEME.paperInk, sys: true });
        T(L + 2, Tp - (G ? 10 : 8), o.ud, { fs: fsE, w: 600, c: THEME.paperInk, sys: true });
        // leyenda, a la derecha, en la fila de las unidades
        let lx = Rr - (G ? 50 : mv ? 0 : 34); let yl = Tp - (G ? 14 : mv ? 32 : 12);
        // si con la letra a 15 px reales pisaría la unidad del eje, baja dentro de la gráfica, con borde de papel
        const anchoLey = o.series.reduce((a, se) => a + anchoT(se.lab, { fs: fsL, w: 700, sys: true }) + 28, 0);
        const dentro = !mv && lx - anchoLey < L + anchoT(o.ud, { fs: fsE, w: 600, sys: true }) + 10;
        if (dentro) { lx = Rr - 4; yl = Tp + 12; }
        o.series.slice().reverse().forEach(se => {
            const ww = anchoT(se.lab, { fs: fsL, w: 700, sys: true }) + 28; lx -= ww;
            forma(`M${lx} ${yl}h18`, { s: se.c, sw: se.disc ? 2.4 : 4, dash: se.disc ? [5, 4] : null });
            T(lx + 22, yl + fsL * 0.36, se.lab, { fs: fsL, w: 700, c: se.c, sys: true, ...(dentro ? { borde: THEME.paper, bw: 4 } : {}) });
        });
    });
    // tramos (empujas, frena, sigue sola) y curvas
    recortar(R(L, Tp - 2, Rr - L, B - Tp + 4, 0), () => {
        (o.tramos || []).forEach(([t0, t1, col, lab]) => {
            forma(R(X(t0), Tp, X(t1) - X(t0), B - Tp, 0), { f: col, op: 0.22 });
            if (lab && X(t1) - X(t0) > anchoT(lab, { fs: 15, w: 700, sys: true }) + 12) T((X(t0) + X(t1)) / 2, B - 8, lab, { fs: 15, w: 700, a: 'middle', c: THEME.paperInk, sys: true });
        });
    });
    recortar(R(L - 6, Tp - 8, Rr - L + 12, B - Tp + 16, 0), () => {
        o.series.forEach(se => {
            const p = se.pts; if (!p.length) return;
            const paso = Math.max(1, Math.floor(p.length / 500));
            let d = '';
            for (let i = 0; i < p.length; i += paso) d += (d ? 'L' : 'M') + X(p[i][0]).toFixed(1) + ' ' + Y(p[i][1]).toFixed(1);
            const u = p[p.length - 1]; d += 'L' + X(u[0]).toFixed(1) + ' ' + Y(u[1]).toFixed(1);
            if (!se.disc) forma(d, { s: INK, sw: 7, lj: 'round', op: 0.22 });
            forma(d, { s: se.c, sw: se.w || 3.6, lj: 'round', lc: 'round', dash: se.disc ? [7, 5] : null });
            circ_(X(u[0]), Y(u[1]), G ? 7 : 5, { f: se.c, s: INK, sw: 2 });
            if (G) etiquetaPapel(Math.min(Rr - 60, X(u[0]) + 60), Y(u[1]) - 16, se.lab + ': ' + f1(u[1], o.u === 'N' ? 0 : 2) + ' ' + o.u, se.c, 15);
        });
    });
    if (o.cursor != null) forma(`M${X(o.cursor)} ${Tp - 4}V${B}`, { s: THEME.cursor, sw: 2.6 });
}
function etiquetaPapel(x, y, lab, col, fs) {
    const w = anchoT(lab, { fs, w: 700, sys: true }) + 18, h = letraLegible(fs) + 10;
    forma(R(x - w / 2, y - h / 2, w, h, h / 2), { f: THEME.paper, s: col, sw: 2 });
    T(x, y + letraLegible(fs) * 0.36, lab, { fs, w: 700, a: 'middle', c: col, sys: true });
}
// Tramos de la caja a partir de lo guardado: empujas, frena o sigue sola
function tramosCaja(hist) {
    const out = []; let cur = null;
    const tipo = (q) => q.F !== 0 ? 'e' : q.v !== 0 ? (q.fr !== 0 ? 'f' : 's') : '';
    const COL = { e: '#ff9ad8', f: '#ffab5c', s: '#5ee89a' }, LAB = { e: 'empujas', f: 'frena', s: 'sigue sola' };
    hist.forEach((q, i) => {
        const k = tipo(q), t0 = i ? hist[i - 1].t : 0;
        if (cur && cur.k === k) cur.t1 = q.t;
        else { if (cur && cur.k) out.push(cur); cur = { k, t0, t1: q.t }; }
    });
    if (cur && cur.k) out.push(cur);
    return out.map(c => [c.t0, c.t1, COL[c.k], i18n.t(LAB[c.k])]);
}
function seriesGraficas() {
    if (S.modo === 'reaccion') {
        const r = S.r, h = r.hist || [], valla = r.caso === 'valla';
        const tram = r.t > 0 ? [[0, Math.min(r.t, T_EMPUJON), '#ffd84a', '']] : [];
        return {
            g1: { tit: i18n.t('Fuerza sobre cada patinador'), ud: 'F (N)', u: 'N', t1: T_FIN_R, dt: 0.5, cursor: r.t, tramos: tram, ...rango(-Math.max(100, r.F * 1.2), Math.max(100, r.F * 1.2)),
                series: [{ pts: h.map(q => [q.t, q.FA]), c: THEME.gA, lab: i18n.t('sobre A') }, { pts: h.map(q => [q.t, q.FB || (valla && q.t < T_EMPUJON ? r.F : 0)]), c: valla ? THEME.gW : THEME.gB, lab: valla ? i18n.t('sobre la valla') : i18n.t('sobre B') }] },
            g2: { tit: i18n.t('Velocidad de cada patinador'), ud: 'v (m/s)', u: 'm/s', t1: T_FIN_R, dt: 0.5, cursor: r.t, tramos: tram,
                ...rango(Math.min(-1, r.hist.length ? Math.min(...h.map(q => q.vA)) * 1.1 : -1, -r.F * 0.5 / r.mA * 1.1), Math.max(1, valla ? 0.5 : r.F * 0.5 / r.mB * 1.1)),
                series: valla ? [{ pts: h.map(q => [q.t, q.vA]), c: THEME.gA, lab: 'A' }] : [{ pts: h.map(q => [q.t, q.vA]), c: THEME.gA, lab: 'A' }, { pts: h.map(q => [q.t, q.vB]), c: THEME.gB, lab: 'B' }] },
        };
    }
    const c = S.caja, h = c.hist, tm = Math.max(5, c.t), dt = pasoT(tm), t1 = Math.ceil(tm / dt - 1e-9) * dt;
    let fl = -50, fh = 50, vl = 0, vh = 1;
    h.forEach(q => { fl = Math.min(fl, q.F, q.fr, q.sf); fh = Math.max(fh, q.F, q.fr, q.sf); vl = Math.min(vl, q.v); vh = Math.max(vh, q.v); });
    const tram = tramosCaja(h), cur = S.estado === 'listo' ? null : c.t;
    const ser = [{ pts: h.map(q => [q.t, q.F]), c: THEME.gF, lab: i18n.t('tu fuerza'), disc: true, w: 2.6 }];
    if (S.suelo !== 'ideal') ser.push({ pts: h.map(q => [q.t, q.fr]), c: THEME.gR, lab: i18n.t('rozamiento'), disc: true, w: 2.6 });
    ser.push({ pts: h.map(q => [q.t, q.sf]), c: THEME.gS, lab: 'ΣF', w: 4.2 });
    return {
        g1: { tit: i18n.t('Fuerzas frente al tiempo'), ud: 'F (N)', u: 'N', t1, dt, cursor: cur, tramos: tram.map(q => [q[0], q[1], q[2], '']), ...rango(fl, fh), series: ser },
        g2: { tit: i18n.t('Velocidad frente al tiempo'), ud: 'v (m/s)', u: 'm/s', t1, dt, cursor: cur, tramos: tram, ...rango(vl, vh), series: [{ pts: h.map(q => [q.t, q.v]), c: THEME.gV, lab: 'v' }] },
    };
}
function zonasGraficas() {
    const G = LAY.graf, gap = 12, h = (G.h - gap) / 2;
    return { g1: { x: G.x, y: G.y, w: G.w, h }, g2: { x: G.x, y: G.y + h + gap, w: G.w, h } };
}
function dibujarGraficas() {
    const g = seriesGraficas(), Z = zonasGraficas(), m = LAY.movil;
    if (m && S.zoom) { const G = LAY.graf; grafica(G.x, G.y, G.w, G.h, g[S.zoom], true); return; }
    grafica(Z.g1.x, Z.g1.y, Z.g1.w, Z.g1.h, g.g1);
    grafica(Z.g2.x, Z.g2.y, Z.g2.w, Z.g2.h, g.g2);
    if (S.zoom && !m) {   // escritorio: la ampliada, sobre el mundo (los mandos siguen a mano)
        forma(`M0 ${SH}V24Q0 0 24 0H${SW - 24}Q${SW} 0 ${SW} 24V${SH}Z`, { f: THEME.panelBg });
        grafica(18, 18, SW - 36, SH - 36, g[S.zoom], true);
    }
}
function colocarZoom() {
    if (!LAY) return;
    const Z = zonasGraficas(), m = LAY.movil;
    ['g1', 'g2'].forEach(k => {
        const b = $('zoom-' + k); if (!b) return;
        const z = m && S.zoom === k ? Z.g1 : Z[k];
        colocarSobreLienzo(b, { x: z.x + z.w - 40, y: z.y + 8, w: 28 }, CV_W, CV_H);
        b.hidden = !!(m && S.zoom && S.zoom !== k);
        b.setAttribute('aria-pressed', String(S.zoom === k));
        b.textContent = S.zoom === k && m ? '✕' : '⤢';
    });
    const c = $('zoom-cerrar');
    colocarSobreLienzo(c, { x: SW - 18 - 40, y: 26, w: 32 }, CV_W, CV_H);
    c.hidden = m || !S.zoom;
}
function ampliar(k) {
    S.zoom = S.zoom === k ? null : k;
    colocarZoom();
    const g = seriesGraficas();
    anunciar({ tag: 'zoom-' + S.zoom + '-' + Date.now(), txt: S.zoom ? i18n.t('{g}, ampliada. Esc para volver.', { g: g[k].tit }) : i18n.t('Gráfica de nuevo en su sitio.') });
}

// ═════════ BUCLE ═════════
function setup() {
    if (document.fonts) { document.fonts.load('600 16px Fredoka'); document.fonts.load('700 16px Fredoka'); }
    calcularEscena();
    pixelDensity(1);   // fitCanvas la sube a la que se ve (arranque-comun.js)
    const cv = createCanvas(CV_W, CV_H);
    cv.parent('canvas-container');
    cv.elt.setAttribute('role', 'img');
    cv.elt.setAttribute('aria-label', i18n.t('Escena: en un pabellón, una persona empuja una caja de madera sobre el suelo elegido, o dos patinadores se empujan en una pista de hielo. Un círculo muestra las fuerzas, la velocidad y la resultante; a la derecha, el panel de estado y las gráficas de fuerzas y velocidad. Los cambios importantes se leen en voz alta.'));
    frameRate(60);
    iniciarSelectorTema();
    nuevaEmpujar(); nuevaReaccion();
    iniciarEventos();
    cambiarModo('empujar', true);
    fitCanvas();
    aplicarUrl();
    document.addEventListener('visibilitychange', () => { if (document.hidden) noLoop(); else loop(); });
    if (window.ResizeObserver) new ResizeObserver(colocarSello).observe($('escena'));
    window.addEventListener('resize', colocarSello);
    setTimeout(colocarSello, 50);
}
function draw() {
    actualizarTema(TEMA_PROPIO);
    vigilarRendimiento();
    clear();
    avanzar();
    const m = LAY.movil, E1 = LAY.esc;
    // tarjeta de la escena: el mundo recortado a sus esquinas redondeadas
    tarjetaE(E1.x, E1.y, E1.w, E1.h, m ? 22 : 24);
    let foco_ = null;
    const mundo = () => {
        if (S.modo === 'empujar') { dibujarMundoEmpujar(); foco_ = CX_CAJA; }
        else foco_ = dibujarMundoReaccion().mid;
    };
    if (!m) {
        if (!S.zoom) {
            recortar(`M0 24A24 24 0 0 1 24 0H${SW - 24}A24 24 0 0 1 ${SW} 24V${SH}H0Z`, () => {
                KT = 1; mundo();
                hud(false);
                if (S.modo === 'empujar') dclEmpujar(true); else dclReaccion(foco_);
            });
        }
        forma(`M0 ${SH}H${SW}`, { s: THEME.cardEdge, sw: 1.5 });
    } else {
        recortar(R(0, 0, LAY.mundo.w, LAY.mundo.h, 22), () => {
            grupo({ s: MOV.s }, () => grupo({ x: S.modo === 'reaccion' ? -20 : -MOV.x0, y: -MOV.y0 }, () => { KT = 1 / MOV.s; mundo(); KT = 1; }));
            hud(true);
        });
        const D = LAY.dcl;
        tarjetaE(D.x, D.y, D.w, D.h, 22);
        grupo({ x: D.w / 2, y: D.y + 136, s: 0.76 }, () => grupo({ x: -DCL.cx, y: -DCL.cy }, () => { if (S.modo === 'empujar') dclEmpujar(false); else dclReaccion(null); }));
        tarjetaE(LAY.mandos.x, LAY.mandos.y, LAY.mandos.w, LAY.mandos.h, 22);
    }
    dibujarPanel();
    dibujarGraficas();
}

// ═════════ INTERFAZ ═════════
function marcar(sel, activo, attr = 'aria-checked') { document.querySelectorAll(sel).forEach(b => b.setAttribute(attr, String(activo(b)))); }
function pintarFuerza() {
    const sl = $('sl-fuerza'), F = +sl.value, a = 50 + Math.min(0, F) / 6, b = 50 + Math.max(0, F) / 6;
    sl.style.setProperty('--a', a + '%'); sl.style.setProperty('--b', b + '%');
    const v = $('val-fuerza');
    v.textContent = F === 0 ? (S.caja && S.caja.t > 0 ? i18n.t('0 N · soltada') : '0 N') : (F < 0 ? '← ' : '') + Math.abs(F) + ' N' + (F > 0 ? ' →' : '');
    v.classList.toggle('activa', F !== 0);
    sl.setAttribute('aria-valuetext', F === 0 ? i18n.t('0 N, sin empujar') : Math.abs(F) + ' N ' + (F > 0 ? i18n.t('hacia la derecha') : i18n.t('hacia la izquierda')));
}
function actualizarUI() {
    const b = document.body.classList;
    ['empujar', 'reaccion'].forEach(k => b.toggle('modo-' + k, k === S.modo));
    marcar('[data-modo]', x => x.dataset.modo === S.modo, 'aria-selected');
    marcar('[data-suelo]', x => x.dataset.suelo === S.suelo);
    marcar('[data-caso]', x => x.dataset.caso === S.r.caso);
    ['sw-pn', 'sw-pn2'].forEach(id => $(id).setAttribute('aria-checked', String(S.pn)));
    ['sw-estela', 'sw-estela2'].forEach(id => $(id).setAttribute('aria-checked', String(S.estela)));
    $('val-masa').textContent = S.m + ' kg';
    $('val-ma').textContent = S.r.mA + ' kg'; $('val-mb').textContent = S.r.mB + ' kg'; $('val-empujon').textContent = S.r.F + ' N';
    ['sl-masa', 'sl-ma', 'sl-mb', 'sl-empujon'].forEach(id => pintarRelleno($(id)));
    const valla = S.r.caso === 'valla';
    document.querySelector('.bloque-mb').classList.toggle('apagado', valla);
    $('sl-mb').disabled = valla;
    document.querySelector('.txt-empujon').textContent = valla ? i18n.t('¡Empuja la valla!') : i18n.t('¡Empujaos!');
    pintarFuerza();
    escribirFrase();
}
function escribirFrase() {
    if (S.modo === 'empujar') { const s = SUELOS[S.suelo]; $('frase').innerHTML = `<strong>${i18n.t(s.l1)}</strong><br><em>${i18n.t(s.l2)}</em>`; }
    else $('frase').innerHTML = `<strong>${i18n.t('pista de hielo · rozamiento casi nulo')}</strong><br><em>${S.r.caso === 'valla' ? i18n.t('A empuja la valla 0,5 s con las manos') : i18n.t('se empujan 0,5 s con las manos')}</em>`;
}
function cambiarModo(m, forzar) {
    if (m === S.modo && !forzar) return;
    S.modo = m; S.zoom = null;
    actualizarUI();
    rehacerComposicion();
    colocarSello();
}
function rehacerComposicion() {
    calcularEscena();
    if (typeof resizeCanvas === 'function' && document.querySelector('#canvas-container canvas')) resizeCanvas(CV_W, CV_H);
    fitCanvas();
}
function interruptor(id, fn) { $(id).addEventListener('click', () => { fn(); actualizarUI(); }); }
function iniciarEventos() {
    document.querySelectorAll('[data-modo]').forEach(b => b.addEventListener('click', () => cambiarModo(b.dataset.modo)));
    document.querySelectorAll('[data-suelo]').forEach(b => b.addEventListener('click', () => {
        if (S.suelo === b.dataset.suelo) return;
        S.suelo = b.dataset.suelo; const F = S.F; nuevaEmpujar(); fijarFuerza(0); if (F) fijarFuerza(F);
        actualizarUI();
        anunciar({ tag: 'suelo-' + S.suelo, txt: i18n.t(SUELOS[S.suelo].nombre) + ': ' + i18n.t(SUELOS[S.suelo].l1) });
    }));
    document.querySelectorAll('[data-caso]').forEach(b => b.addEventListener('click', () => { S.r.caso = b.dataset.caso; nuevaReaccion(); actualizarUI(); }));
    $('sl-fuerza').addEventListener('input', (e) => fijarFuerza(+e.target.value, true));
    $('btn-soltar').addEventListener('click', () => fijarFuerza(0));
    $('sl-masa').addEventListener('input', (e) => {
        S.m = +e.target.value;
        if (S.estado === 'listo' || (S.caja.v === 0 && S.caja.F === 0)) { const x = S.caja.x; if (S.estado === 'listo') nuevaEmpujar(); S.caja.m = S.m; S.caja.x = x; }
        else S.caja.m = S.m;
        actualizarUI();
    });
    ['sl-ma', 'sl-mb', 'sl-empujon'].forEach(id => $(id).addEventListener('input', (e) => {
        const k = { 'sl-ma': 'mA', 'sl-mb': 'mB', 'sl-empujon': 'F' }[id];
        S.r[k] = +e.target.value; nuevaReaccion(); actualizarUI();
    }));
    $('btn-empujon').addEventListener('click', empujon);
    interruptor('sw-pn', () => { S.pn = !S.pn; avisarEscala(); });
    interruptor('sw-pn2', () => { S.pn = !S.pn; avisarEscala(); });
    interruptor('sw-estela', () => { S.estela = !S.estela; });
    interruptor('sw-estela2', () => { S.estela = !S.estela; });
    $('btn-reiniciar').addEventListener('click', reiniciar);
    $('check-pantalla').addEventListener('change', (e) => {
        try {
            if (e.target.checked && document.documentElement.requestFullscreen) document.documentElement.requestFullscreen();
            else if (!e.target.checked && document.fullscreenElement) document.exitFullscreen();
        } catch (err) { /* nada */ }
    });
    // gráficas ampliables
    ['g1', 'g2'].forEach(k => $('zoom-' + k).addEventListener('click', () => ampliar(k)));
    $('zoom-cerrar').addEventListener('click', () => { if (S.zoom) ampliar(S.zoom); });
    // paneles
    iniciarPopover('btn-ayuda', 'panel-ayuda');
    document.querySelectorAll('[data-reenvia]').forEach(b => b.addEventListener('click', (e) => { e.stopPropagation(); $(b.dataset.reenvia).click(); }));
    // Pausa, paso adelante y cámara lenta (js/escena-comun.js)
    iniciarTransporte({ hueco: '#transporte' });
    iniciarEnlaceClase({ ruta: 'fuerzas', parametros: parametrosClase, nota: notaClase });
    ayudaTeclado('panel-ayuda', [i18n.t('← →: cambiar tu fuerza de 10 en 10 N'), i18n.t('S: soltar la caja'), i18n.t('E: empujarse (en «Acción y reacción»)')]);
    // teclas propias: ← → fuerza, S soltar, E empujón, R reiniciar, Esc gráfica ampliada
    document.addEventListener('keydown', (e) => {
        if (e.ctrlKey || e.metaKey || e.altKey || focoEscribe(e)) return;
        if (e.key === 'Escape' && S.zoom && !document.querySelector('.panel-flotante:not([hidden]), .panel-retos:not([hidden])')) { ampliar(S.zoom); return; }
        if (e.target.closest('input, select, textarea, [role="radiogroup"], [role="tablist"]')) return;
        const k = e.key.toLowerCase();
        if (S.modo === 'empujar' && (e.key === 'ArrowRight' || e.key === 'ArrowLeft') && !e.target.closest('button')) { e.preventDefault(); fijarFuerza(S.F + (e.key === 'ArrowRight' ? 10 : -10)); }
        else if (k === 's' && S.modo === 'empujar') fijarFuerza(0);
        else if (k === 'e' && S.modo === 'reaccion') empujon();
        else if (k === 'r' && !e.target.closest('button')) reiniciar();
    });
    // en los carriles, las flechas pasan a la opción vecina
    document.querySelectorAll('.carril[role="radiogroup"], .carril[role="tablist"]').forEach(grupo_ => {
        grupo_.addEventListener('keydown', (e) => {
            const paso = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
            if (!paso) return;
            const bs = [...grupo_.querySelectorAll('.carril-btn')].filter(x => x.offsetParent), i = bs.indexOf(document.activeElement);
            if (i < 0) return;
            e.preventDefault(); const b = bs[(i + paso + bs.length) % bs.length]; b.focus(); b.click();
        });
    });
    if (window.ResizeObserver) { const ro = new ResizeObserver(() => { fitCanvas(); colocarSello(); }); document.querySelectorAll('.barra-sup, .barra-sus').forEach(n => ro.observe(n)); }
    document.addEventListener('fullscreenchange', () => { if (!document.fullscreenElement) $('check-pantalla').checked = false; setTimeout(() => { fitCanvas(); colocarSello(); }, 100); });
    document.querySelectorAll('.theme-opt').forEach(b => b.addEventListener('click', () => { try { localStorage.setItem('sim-fuerzas-tema', b.dataset.theme); } catch (e) { /* nada */ } }));
    const t = temaActual(), clave = { pizarra: 'dark', dia: 'light', marca: 'marca', contraste: 'contrast' }[t];
    document.querySelectorAll('.theme-opt').forEach(b => b.classList.toggle('active', b.dataset.theme === clave));
}
function avisarEscala() {
    anunciar({ tag: 'pn-' + S.pn + Date.now(), txt: S.pn ? i18n.t('Peso y normal a la vista. La escala de las flechas se reduce para que quepan.') : i18n.t('Peso y normal ocultos. Las flechas vuelven a su escala.') });
}

// ═════════ ENLACE PARA CLASE Y DIRECCIÓN CON AJUSTES ═════════
function parametrosClase(p) {
    if (S.modo === 'reaccion') {
        p.set('modo', 'reaccion');
        if (S.r.caso !== 'dos') p.set('caso', S.r.caso);
        p.set('ma', S.r.mA); if (S.r.caso !== 'valla') p.set('mb', S.r.mB); p.set('f', S.r.F);
    } else {
        if (S.suelo !== 'madera') p.set('suelo', S.suelo);
        if (S.m !== 40) p.set('masa', S.m);
        if (S.F) p.set('fuerza', S.F);
    }
    if (S.pn) p.set('pesonormal', '1');
    if (!S.estela) p.set('estela', '0');
}
function notaClase(partes) {
    if (S.modo === 'reaccion') partes.push(S.r.caso === 'valla' ? i18n.t('«Contra la valla» con A de {a} kg y {f} N', { a: S.r.mA, f: S.r.F }) : i18n.t('«Acción y reacción» con A de {a} kg, B de {b} kg y {f} N', { a: S.r.mA, b: S.r.mB, f: S.r.F }));
    else partes.push(i18n.t('la caja de {m} kg sobre {s}', { m: S.m, s: i18n.t(NOMBRE_SUELO[S.suelo]) }) + (S.F ? ', ' + i18n.t('empujando con {f} N', { f: S.F }) : ''));
}
function aplicarUrl() {
    const si = (v) => ['1', 'si', 'sí', 'true'].includes(v);
    const pulsar = (sel) => (v) => { const b = document.querySelector(sel(v)); if (b) b.click(); };
    const sw = (ids, campo) => (v) => { if (si(v) !== S[campo]) $(ids[0]).click(); };
    aplicarParametrosUrl({
        tema:       (v) => { const k = { simulaciencia: 'marca', marca: 'marca', claro: 'light', oscuro: 'dark', contraste: 'contrast' }[v]; const b = k && document.querySelector(`.theme-opt[data-theme="${k}"]`); if (b) b.click(); },
        modo:       (v) => { const k = { empujar: 'empujar', frenar: 'empujar', reaccion: 'reaccion', 'acción': 'reaccion', accion: 'reaccion' }[v]; if (k) cambiarModo(k); },
        suelo:      pulsar((v) => `[data-suelo="${{ sin: 'ideal', ideal: 'ideal', hielo: 'hielo', madera: 'madera', cemento: 'cemento' }[v] || v}"]`),
        masa:       urlParam.range('sl-masa'),
        caso:       pulsar((v) => `[data-caso="${v}"]`),
        ma:         urlParam.range('sl-ma'),
        mb:         urlParam.range('sl-mb'),
        f:          urlParam.range('sl-empujon'),
        fuerza:     (v) => { const n = parseFloat(v.replace(',', '.')); if (isFinite(n)) fijarFuerza(n); },
        pesonormal: sw(['sw-pn'], 'pn'),
        estela:     sw(['sw-estela'], 'estela'),
        ritmo:      TIEMPO.ui.urlParam.ritmo,
        pausa:      TIEMPO.ui.urlParam.pausa,
        retos:      (v) => { if (si(v)) abrirRetos(); },
    });
}

// ═════════ SELLO simulaciencia.es ═════════
// En escritorio, en vertical a la derecha de la escena si cabe (como en el boceto); si no, abajo.
function colocarSello() {
    const a = document.querySelector('.sc-sello'), esc = $('escena');
    if (!a || !esc) return;
    const panel = a.offsetParent || esc.parentElement;
    const re = esc.getBoundingClientRect(), rp = panel.getBoundingClientRect();
    const libre = rp.right - re.right, alto = a.offsetHeight || 22, largo = a.offsetWidth || 130;
    if (!esMovil() && libre >= alto + 12) {
        a.classList.add('sc-vertical');
        const cx = re.right - rp.left + Math.min(libre / 2, 8 + alto / 2);
        const cy = re.top - rp.top + re.height * 0.62;
        Object.assign(a.style, { left: (cx - largo / 2) + 'px', top: (cy - alto / 2) + 'px', right: 'auto', bottom: 'auto', transform: 'rotate(-90deg)' });
    } else {
        a.classList.remove('sc-vertical');
        ['left', 'top', 'right', 'bottom', 'transform'].forEach(k => { a.style[k] = ''; });
    }
}

// ── Móvil girado (escena-comun v1.6) ─────────────────────────────
// Lo principal, entero y grande; lo demás, en pestañas (rectángulos en unidades del lienzo de escritorio)
window.LETRA_APAISADO = true;
const MANDOS_LADO = ['mandos-empujar', 'mandos-reaccion'];   // en el móvil girado, los mandos de debajo de la escena van a la columna izquierda
window.VISTAS_APAISADO = [
    { nombre: 'Experimento', x: 0, y: 0, w: 884, h: 540, mandos: MANDOS_LADO },
    { nombre: 'Explicación', x: 888, y: 0, w: 442, h: 298, mandos: MANDOS_LADO },
    { nombre: 'Gráficas', x: 888, y: 298, w: 442, h: 382, mandos: MANDOS_LADO },
];
