const canvas = document.getElementById('escena');
const ctx = canvas.getContext('2d');
const baseNieveEl = document.getElementById('base-nieve');

function ajustarPantalla() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
}
window.addEventListener('resize', ajustarPantalla);
ajustarPantalla();

// ==========================================
// 1. CIELO NOCTURNO Y FUGACES DE FONDO
// ==========================================
const estrellasFondo = [];
for (let i = 0; i < 250; i++) {
    estrellasFondo.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        radio: Math.random() * 1.3 + 0.2,
        alfa: Math.random() * 0.8 + 0.1,
        velocidad: (Math.random() - 0.5) * 0.015,
        color: Math.random() > 0.3 ? '#f7f46c' : '#a5f3fc',
        puedeDestellar: Math.random() < 0.25,
        intensidadDestello: 0
    });
}

let fugacesFondo = [];
function crearFugazFondo() {
    const desdeIzquierda = Math.random() > 0.5;
    fugacesFondo.push({
        x: Math.random() * canvas.width,
        y: Math.random() * (canvas.height * 0.45),
        vx: desdeIzquierda ? (Math.random() * 5 + 6) : -(Math.random() * 5 + 6),
        vy: Math.random() * 2.5 + 1.5,
        longitud: Math.random() * 40 + 25,
        vida: 1,
        decaimiento: Math.random() * 0.03 + 0.025
    });
}

// ==========================================
// 2. CONFIGURACIÓN GENERAL DE LA ESCENA
// ==========================================
// 1. Estrella nace arriba a la izquierda y viaja hasta el árbol a la derecha
const inicio = { x: -40, y: canvas.height * 0.08 };
const control = { x: canvas.width * 0.32, y: canvas.height * 0.38 };
const objetivo = { x: canvas.width * 0.67, y: canvas.height * 0.22 };

let progresoEstrella = 0;
let estrellaActiva = true;
let enCima = false;
let pulsoCima = 0;

let particulas = [];
let lluviaEstrellas = [];

const arbol = {
    iniciado: false,
    progreso: 0,
    altura: canvas.height * 0.52,
    anchoBase: Math.min(canvas.width * 0.23, 235),
    vueltas: 8,
    particulasFijas: [],
    opacidadTronco: 0,
    faseDecoracion: false,
    progresoDecoracion: 0,
    faseRegalos: false,
    progresoRegalos: 0,
    faseTexto: false,
    progresoTexto: 0 // De 0 a 2 (0..1 escribe "Felices", 1..2 escribe "Fiestas")
};

// Luces y bolas navideñas
const luces = [];
const bolas = [];
const coloresBolas = [
    { base: '#ff1e42', brillo: '#ffb3c1' }, // Rojo vivo
    { base: '#fbbf24', brillo: '#fef3c7' }, // Oro brillante
    { base: '#0ea5e9', brillo: '#bae6fd' }, // Azul eléctrico
    { base: '#e879f9', brillo: '#fae8ff' }, // Magenta vivo
    { base: '#6ff079', brillo: '#9ef7a5' }, // Verde Potente
    { base: '#7a7a7a', brillo: '#c2c2c2' }  // Plata
];

for (let i = 0; i < 70; i++) {
    const t = 0.08 + Math.random() * 0.88;
    const radioMax = Math.pow(t, 0.92) * arbol.anchoBase * 0.92;
    const offsetX = (Math.random() * 2 - 1) * radioMax;
    luces.push({
        x: objetivo.x + offsetX,
        y: objetivo.y + t * arbol.altura,
        t: t,
        color: ['#fef08a', '#ffffff', '#67e8f9', '#fde047'][Math.floor(Math.random() * 4)],
        fase: Math.random() * Math.PI * 2,
        escala: 0
    });
}

for (let i = 0; i < 24; i++) {
    const t = 0.14 + (i / 24) * 0.80;
    const radioMax = Math.pow(t, 0.92) * arbol.anchoBase * 0.85;
    const offsetX = Math.sin(i * 2.4) * radioMax;
    const paleta = coloresBolas[i % coloresBolas.length];
    bolas.push({
        x: objetivo.x + offsetX,
        y: objetivo.y + t * arbol.altura,
        t: t,
        radio: Math.random() * 3 + 6.5,
        paleta: paleta,
        escala: 0
    });
}

// Tus 10 regalos personalizados
const regalos = [
    { offsetX: -165, ancho: 48,  alto: 38, color: '#ff1744', sombra: '#b00020', lazo: '#ffd600', escala: 0, retraso: 0 },
    { offsetX: -132, ancho: 43,  alto: 52, color: '#00b0ff', sombra: '#0069c0', lazo: '#ffffff', escala: 0, retraso: 0.09 },
    { offsetX: -98,  ancho: 52,  alto: 40, color: '#00e676', sombra: '#00a152', lazo: '#ff0000', escala: 0, retraso: 0.18 },
    { offsetX: -65,  ancho: 35,  alto: 38, color: '#ff9100', sombra: '#c56200', lazo: '#ff1744', escala: 0, retraso: 0.27 },
    { offsetX: -36,  ancho: 66,  alto: 20, color: '#7512a3', sombra: '#4c036e', lazo: '#f717ff', escala: 0, retraso: 0.36 },
    { offsetX: 28,   ancho: 42,  alto: 48, color: '#ff1e00', sombra: '#b91600', lazo: '#1768ff', escala: 0, retraso: 0.45 },
    { offsetX: 66,   ancho: 43,  alto: 42, color: '#ff00d4', sombra: '#bd029e', lazo: '#d1e000', escala: 0, retraso: 0.54 },
    { offsetX: 100,  ancho: 35,  alto: 34, color: '#000dbd', sombra: '#000dbd', lazo: '#00b818', escala: 0, retraso: 0.63 },
    { offsetX: 142,  ancho: 54,  alto: 38, color: '#fffc34', sombra: '#c2bf24', lazo: '#4d4d4d', escala: 0, retraso: 0.72 },
    { offsetX: 152,  ancho: 120, alto: 10, color: '#10cde6', sombra: '#0aa5b9', lazo: '#ff1744', escala: 0, retraso: 0.81 }
];

// ==========================================
// 3. FUNCIONES AUXILIARES
// ==========================================
function puntoEnCurva(t) {
    const x = (1 - t) * (1 - t) * inicio.x + 2 * (1 - t) * t * control.x + t * t * objetivo.x;
    const y = (1 - t) * (1 - t) * inicio.y + 2 * (1 - t) * t * control.y + t * t * objetivo.y;
    return { x, y };
}

function emitirPolvoEstelar(x, y, cantidad, esExplosion = false, paletaPersonalizada = null) {
    const colores = paletaPersonalizada || ['#ffffff', '#d4d85a', '#22d3ee', '#ffb9b9', '#67e8f9', '#ff6f1c'];
    for (let i = 0; i < cantidad; i++) {
        const angulo = Math.random() * Math.PI * 2;
        const velocidad = esExplosion ? Math.random() * 3.5 + 0.5 : Math.random() * 0.9;
        particulas.push({
            x: x + (Math.random() - 0.5) * 4,
            y: y + (Math.random() - 0.5) * 4,
            vx: Math.cos(angulo) * velocidad,
            vy: Math.sin(angulo) * velocidad + (esExplosion ? 0 : 0.15),
            radio: Math.random() * 1.6 + 0.4,
            vida: 1,
            decaimiento: esExplosion ? Math.random() * 0.015 + 0.008 : Math.random() * 0.014 + 0.006,
            color: colores[Math.floor(Math.random() * colores.length)]
        });
    }
}

function crearNieveDesdeEstrella(suave = false) {
    const colores = ['#ffffff', '#e0f2fe', '#ffd700', '#a5f3fc'];
    const angulo = Math.PI / 2 + (Math.random() - 0.5) * 1.15;
    const velocidad = suave ? (Math.random() * 1.4 + 0.8) : (Math.random() * 2.4 + 1.6);

    lluviaEstrellas.push({
        x: objetivo.x + (Math.random() - 0.5) * 14,
        y: objetivo.y + 14,
        vx: Math.cos(angulo) * velocidad,
        vy: Math.sin(angulo) * velocidad,
        radio: suave ? (Math.random() * 1.4 + 1) : (Math.random() * 2.1 + 1.2),
        vida: 1,
        decaimiento: suave ? 0.006 : (Math.random() * 0.01 + 0.007),
        color: colores[Math.floor(Math.random() * colores.length)]
    });
}

function puntoEspiralArbol(t) {
    const angulo = t * Math.PI * 2 * arbol.vueltas;
    const radioActual = Math.pow(t, 0.92) * arbol.anchoBase;
    const x = objetivo.x + Math.cos(angulo) * radioActual;
    const y = objetivo.y + t * arbol.altura + Math.sin(angulo) * (radioActual * 0.14);
    const profundidad = Math.sin(angulo);
    return { x, y, profundidad };
}

// ==========================================
// 4. FUNCIONES DE DIBUJO POR CAPAS
// ==========================================
function dibujarCieloFondo() {
    estrellasFondo.forEach(e => {
        e.alfa += e.velocidad;
        if (e.alfa <= 0.1 || e.alfa >= 0.9) e.velocidad *= -1;
        if (e.puedeDestellar && e.intensidadDestello <= 0 && Math.random() < 0.002) {
            e.intensidadDestello = 1;
        }
        ctx.beginPath();
        ctx.arc(e.x, e.y, e.radio, 0, Math.PI * 2);
        ctx.fillStyle = e.color;
        ctx.globalAlpha = e.alfa;
        ctx.fill();

        if (e.intensidadDestello > 0) {
            const tam = e.intensidadDestello * 7;
            ctx.save();
            ctx.strokeStyle = '#ffffff';
            ctx.lineWidth = 0.9;
            ctx.globalAlpha = e.intensidadDestello * 0.9;
            ctx.beginPath();
            ctx.moveTo(e.x - tam, e.y);
            ctx.lineTo(e.x + tam, e.y);
            ctx.moveTo(e.x, e.y - tam);
            ctx.lineTo(e.x, e.y + tam);
            ctx.stroke();
            ctx.restore();
            e.intensidadDestello -= 0.025;
        }
    });
    ctx.globalAlpha = 1;
}

function dibujarFugacesFondo() {
    if (Math.random() < 0.012 && fugacesFondo.length < 2) crearFugazFondo();
    for (let i = fugacesFondo.length - 1; i >= 0; i--) {
        const f = fugacesFondo[i];
        const mag = Math.hypot(f.vx, f.vy);
        const colaX = f.x - (f.vx / mag) * f.longitud;
        const colaY = f.y - (f.vy / mag) * f.longitud;

        const grad = ctx.createLinearGradient(f.x, f.y, colaX, colaY);
        grad.addColorStop(0, `rgba(255, 255, 255, ${f.vida * 0.85})`);
        grad.addColorStop(0.4, `rgba(165, 243, 252, ${f.vida * 0.4})`);
        grad.addColorStop(1, 'rgba(255, 255, 255, 0)');

        ctx.beginPath();
        ctx.moveTo(f.x, f.y);
        ctx.lineTo(colaX, colaY);
        ctx.strokeStyle = grad;
        ctx.lineWidth = 1.4;
        ctx.lineCap = 'round';
        ctx.stroke();

        f.x += f.vx;
        f.y += f.vy;
        f.vida -= f.decaimiento;
        if (f.vida <= 0) fugacesFondo.splice(i, 1);
    }
}

function actualizarYDibujarLluviaEstrellas() {
    if (arbol.iniciado && arbol.progreso < 1) {
        for (let k = 0; k < 4; k++) crearNieveDesdeEstrella(false);
    } else if (arbol.faseTexto && Math.random() < 0.45) {
        crearNieveDesdeEstrella(true);
    }

    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (let i = lluviaEstrellas.length - 1; i >= 0; i--) {
        const g = lluviaEstrellas[i];
        const parpadeo = Math.random() > 0.2 ? g.vida : g.vida * 0.4;

        ctx.strokeStyle = g.color;
        ctx.lineWidth = g.radio * 0.85;
        ctx.globalAlpha = Math.max(0, parpadeo * 0.75);
        ctx.beginPath();
        ctx.moveTo(g.x, g.y);
        ctx.lineTo(g.x - g.vx * 2.5, g.y - g.vy * 2.5);
        ctx.stroke();

        ctx.beginPath();
        ctx.arc(g.x, g.y, g.radio, 0, Math.PI * 2);
        ctx.fillStyle = '#ffffff';
        ctx.globalAlpha = Math.max(0, parpadeo);
        ctx.fill();

        g.x += g.vx;
        g.y += g.vy;
        g.vida -= g.decaimiento;
        if (g.vida <= 0 || g.y > canvas.height) lluviaEstrellas.splice(i, 1);
    }
    ctx.restore();
}

function dibujarDestelloReal(x, y, escala = 1) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(escala, escala);
    ctx.globalCompositeOperation = 'lighter';

    const gradiente = ctx.createRadialGradient(0, 0, 0, 0, 0, 85);
    gradiente.addColorStop(0, 'rgba(255, 255, 255, 1)');
    gradiente.addColorStop(0.15, 'rgba(255, 189, 184, 0.85)');
    gradiente.addColorStop(0.4, 'rgba(251, 254, 84, 0.37)');
    gradiente.addColorStop(1, 'rgba(0, 0, 0, 0)');

    ctx.fillStyle = gradiente;
    ctx.beginPath();
    ctx.arc(0, 0, 75, 0, Math.PI * 2);
    ctx.fill();

    const dibujarRayo = (longitud, grosor, angulo) => {
        ctx.save();
        ctx.rotate(angulo);
        const gradRayo = ctx.createLinearGradient(-longitud, 0, longitud, 0);
        gradRayo.addColorStop(0, 'rgba(255, 255, 255, 0)');
        gradRayo.addColorStop(0.5, 'rgba(255, 255, 255, 0.95)');
        gradRayo.addColorStop(1, 'rgba(255, 255, 255, 0)');
        ctx.fillStyle = gradRayo;
        ctx.beginPath();
        ctx.ellipse(0, 0, longitud, grosor, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
    };

    dibujarRayo(68, 2.4, 0);
    dibujarRayo(68, 2.4, Math.PI / 2);
    dibujarRayo(40, 1.4, Math.PI / 4);
    dibujarRayo(40, 1.4, -Math.PI / 4);
    ctx.restore();
}

function dibujarCuerpoVerdeArbol() {
    if (!arbol.iniciado || arbol.progreso <= 0) return;

    ctx.save();
    const alturaVisible = arbol.altura * arbol.progreso;
    ctx.beginPath();
    ctx.rect(objetivo.x - arbol.anchoBase * 1.2, objetivo.y, arbol.anchoBase * 2.4, alturaVisible + 15);
    ctx.clip();

    const niveles = 5;
    for (let n = 0; n < niveles; n++) {
        const tInicio = n * 0.17;
        const tFin = Math.min(1, tInicio + 0.34);
        const yTop = objetivo.y + tInicio * arbol.altura;
        const yBot = objetivo.y + tFin * arbol.altura;
        const anchoNivel = Math.pow(tFin, 0.92) * arbol.anchoBase * 0.98;

        const gradVerde = ctx.createLinearGradient(objetivo.x - anchoNivel, yTop, objetivo.x + anchoNivel, yBot);
        gradVerde.addColorStop(0, '#022c22');
        gradVerde.addColorStop(0.35, '#065f46');
        gradVerde.addColorStop(0.5, '#047857');
        gradVerde.addColorStop(0.75, '#064e3b');
        gradVerde.addColorStop(1, '#022c22');

        ctx.fillStyle = gradVerde;
        ctx.beginPath();
        ctx.moveTo(objetivo.x, yTop);
        ctx.quadraticCurveTo(
            objetivo.x + anchoNivel * 0.50, yTop + (yBot - yTop) * 0.72,
            objetivo.x + anchoNivel, yBot
        );
        ctx.quadraticCurveTo(
            objetivo.x, yBot + 14,
            objetivo.x - anchoNivel, yBot
        );
        ctx.quadraticCurveTo(
            objetivo.x - anchoNivel * 0.50, yTop + (yBot - yTop) * 0.72,
            objetivo.x, yTop
        );
        ctx.closePath();
        ctx.fill();
    }
    ctx.restore();
}

function dibujarBaseYRegalos() {
    if (!arbol.faseRegalos) return;

    const baseArbolY = objetivo.y + arbol.altura + 6;
    const altoTronco = arbol.altura * 0.13;
    const sueloY = baseArbolY + altoTronco;

    // Alinear la base de nieve CSS exactamente debajo del árbol a la derecha
    if (!baseNieveEl.classList.contains('visible')) {
        baseNieveEl.style.left = `${objetivo.x}px`;
        baseNieveEl.style.top = `${sueloY - 12}px`;
        baseNieveEl.style.width = `${arbol.anchoBase * 2.25}px`;
        baseNieveEl.classList.add('visible');
    }

    if (arbol.progresoRegalos < 1) {
        arbol.progresoRegalos += 0.018;
    } else if (!arbol.faseTexto) {
        arbol.faseTexto = true; // Cuando ya aparecieron el árbol y regalos, empieza la escritura
    }

    regalos.forEach(reg => {
        if (arbol.progresoRegalos > reg.retraso && reg.escala < 1) {
            reg.escala = Math.min(1, reg.escala + 0.055);
        }
        if (reg.escala <= 0) return;

        ctx.save();
        const rx = objetivo.x + reg.offsetX;
        const ry = sueloY + 6;
        ctx.translate(rx, ry);
        ctx.scale(reg.escala, reg.escala);

        ctx.fillStyle = 'rgba(2, 6, 23, 0.45)';
        ctx.beginPath();
        ctx.ellipse(0, 2, reg.ancho * 0.58, 6, 0, 0, Math.PI * 2);
        ctx.fill();

        const gradCaja = ctx.createLinearGradient(-reg.ancho / 2, -reg.alto, reg.ancho / 2, 0);
        gradCaja.addColorStop(0, reg.color);
        gradCaja.addColorStop(1, reg.sombra);

        ctx.fillStyle = gradCaja;
        ctx.beginPath();
        ctx.roundRect(-reg.ancho / 2, -reg.alto, reg.ancho, reg.alto, 4);
        ctx.fill();

        ctx.fillStyle = reg.lazo;
        ctx.fillRect(-4.5, -reg.alto, 9, reg.alto);

        ctx.fillStyle = 'rgba(0, 0, 0, 0.25)';
        ctx.fillRect(-reg.ancho / 2, -reg.alto + 9, reg.ancho, 4);

        ctx.fillStyle = reg.color;
        ctx.beginPath();
        ctx.roundRect(-reg.ancho / 2 - 2.5, -reg.alto - 2, reg.ancho + 5, 11, 3);
        ctx.fill();

        ctx.fillStyle = reg.lazo;
        ctx.fillRect(-4.5, -reg.alto - 2, 9, 11);

        ctx.fillStyle = reg.lazo;
        ctx.beginPath();
        ctx.ellipse(-7, -reg.alto - 5, 7.5, 4.5, -0.35, 0, Math.PI * 2);
        ctx.ellipse(7, -reg.alto - 5, 7.5, 4.5, 0.35, 0, Math.PI * 2);
        ctx.fill();

        ctx.beginPath();
        ctx.arc(0, -reg.alto - 4, 3.5, 0, Math.PI * 2);
        ctx.fill();

        ctx.restore();
    });
}

function dibujarLazosCopa(escala) {
    if (escala <= 0) return;

    const baseCopaY = objetivo.y + arbol.altura * 0.985;
    const desplazamientoX = arbol.anchoBase * 0.99;
    const posiciones = [
        { x: objetivo.x - desplazamientoX, y: baseCopaY, inclinacion: -0.30 },
        { x: objetivo.x + desplazamientoX, y: baseCopaY, inclinacion: 0.30 }
    ];

    posiciones.forEach(pos => {
        ctx.save();
        ctx.translate(pos.x, pos.y);
        ctx.rotate(pos.inclinacion);
        ctx.scale(escala * 2, escala * 2);

        ctx.shadowBlur = 10;
        ctx.shadowColor = 'rgba(255, 23, 68, 0.75)';

        ctx.fillStyle = '#d50000';
        ctx.beginPath();
        ctx.moveTo(-8, 10);
        ctx.lineTo(-16, 28);
        ctx.lineTo(-8, 25);
        ctx.lineTo(-3, 30);
        ctx.lineTo(0, 6);
        ctx.fill();

        ctx.beginPath();
        ctx.moveTo(3, 4);
        ctx.lineTo(16, 28);
        ctx.lineTo(8, 25);
        ctx.lineTo(3, 30);
        ctx.lineTo(0, 6);
        ctx.fill();

        const gradLazo = ctx.createRadialGradient(0, 0, 2, 0, 0, 22);
        gradLazo.addColorStop(0, '#ff5252');
        gradLazo.addColorStop(0.6, '#df1010');
        gradLazo.addColorStop(1, '#9b0000');
        ctx.fillStyle = gradLazo;

        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.bezierCurveTo(-22, -16, -26, 14, 0, 4);
        ctx.fill();

        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.bezierCurveTo(22, -16, 26, 14, 0, 4);
        ctx.fill();

        ctx.strokeStyle = '#9c0000';
        ctx.lineWidth = 0.3;
        ctx.stroke();

        ctx.fillStyle = '#ffd600';
        ctx.beginPath();
        ctx.roundRect(-5, -5, 10, 11, 3);
        ctx.fill();

        ctx.restore();
    });
}

function dibujarArbolYDecoracion() {
    if (!arbol.iniciado) return;

    if (arbol.progreso < 1) {
        const pasoArbol = 0.0065;
        const subPasos = 13;
        for (let s = 0; s < subPasos; s++) {
            const tSub = Math.min(1, arbol.progreso + (pasoArbol * s) / subPasos);
            const pt = puntoEspiralArbol(tSub);
            const coloresArbol = ['#34d399', '#6ee7b7', '#22d3ee', '#a7f3d0', '#fde047', '#ffffff'];
            for (let p = 0; p < 5; p++) {
                arbol.particulasFijas.push({
                    x: pt.x + (Math.random() - 0.5) * 14,
                    y: pt.y + (Math.random() - 0.5) * 9,
                    radio: Math.random() * 2.1 + 0.8,
                    color: coloresArbol[Math.floor(Math.random() * coloresArbol.length)],
                    fase: Math.random() * Math.PI * 2,
                    profundidad: pt.profundidad
                });
            }
            if (s === 0) {
                emitirPolvoEstelar(pt.x, pt.y, 2, false, ['#ffffff', '#6ee7b7', '#ffd700']);
            }
        }
        arbol.progreso += pasoArbol;
    } else {
        if (arbol.opacidadTronco < 1) arbol.opacidadTronco += 0.035;
        if (!arbol.faseDecoracion) arbol.faseDecoracion = true;
    }

    // Tronco
    if (arbol.opacidadTronco > 0) {
        ctx.save();
        const baseArbolY = objetivo.y + arbol.altura + 6;
        const anchoTronco = arbol.anchoBase * 0.18;
        const altoTronco = arbol.altura * 0.14;
        const gradTronco = ctx.createLinearGradient(
            objetivo.x - anchoTronco / 2, baseArbolY,
            objetivo.x + anchoTronco / 2, baseArbolY
        );
        gradTronco.addColorStop(0, `rgba(92, 51, 23, ${arbol.opacidadTronco})`);
        gradTronco.addColorStop(0.5, `rgba(146, 88, 42, ${arbol.opacidadTronco})`);
        gradTronco.addColorStop(1, `rgba(68, 36, 15, ${arbol.opacidadTronco})`);
        ctx.fillStyle = gradTronco;
        ctx.beginPath();
        ctx.roundRect(objetivo.x - anchoTronco / 2, baseArbolY, anchoTronco, altoTronco, 4);
        ctx.fill();
        ctx.restore();
    }

    // Cuerpo verde
    dibujarCuerpoVerdeArbol();

    // Espirales luminosas (tu filtro fluido intacto)
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const tiempo = Date.now() * 0.004;
    for (let i = 0; i < arbol.particulasFijas.length; i++) {
        const pt = arbol.particulasFijas[i];
        if (pt.profundidad >= -0.25) continue;

        const brillo = 0.65 + Math.sin(tiempo + pt.fase) * 0.35;
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, pt.radio, 0, Math.PI * 2);
        ctx.fillStyle = pt.color;
        ctx.globalAlpha = Math.max(0.25, brillo);
        ctx.fill();
    }
    if (arbol.progreso < 1) {
        const puntaActual = puntoEspiralArbol(arbol.progreso);
        dibujarDestelloReal(puntaActual.x, puntaActual.y, 0.45);
    }
    ctx.restore();

    // Luces, bolas y lazos
    if (arbol.faseDecoracion) {
        if (arbol.progresoDecoracion < 1) {
            arbol.progresoDecoracion += 0.016;
        } else if (!arbol.faseRegalos) {
            arbol.faseRegalos = true;
        }

        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        luces.forEach(luz => {
            if (arbol.progresoDecoracion >= luz.t * 0.9 && luz.escala < 1) {
                luz.escala = Math.min(1, luz.escala + 0.06);
            }
            if (luz.escala <= 0) return;

            const parpadeo = 0.5 + Math.sin(tiempo * 1.8 + luz.fase) * 0.5;
            ctx.beginPath();
            ctx.arc(luz.x, luz.y, 3.3 * luz.escala, 0, Math.PI * 2);
            ctx.fillStyle = luz.color;
            ctx.globalAlpha = parpadeo;
            ctx.fill();
        });
        ctx.restore();

        bolas.forEach(bola => {
            if (arbol.progresoDecoracion >= bola.t * 0.95 && bola.escala < 1) {
                bola.escala = Math.min(1, bola.escala + 0.05);
            }
            if (bola.escala <= 0) return;

            ctx.save();
            ctx.translate(bola.x, bola.y);
            ctx.scale(bola.escala, bola.escala);

            const gradBola = ctx.createRadialGradient(-2.5, -2.5, 1, 0, 0, bola.radio);
            gradBola.addColorStop(0, bola.paleta.brillo);
            gradBola.addColorStop(0.45, bola.paleta.base);
            gradBola.addColorStop(1, '#0f172a');

            ctx.fillStyle = gradBola;
            ctx.beginPath();
            ctx.arc(0, 0, bola.radio, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
        });

        const escalaLazos = Math.max(0, Math.min(1, (arbol.progresoDecoracion - 0.7) * 3.3));
        dibujarLazosCopa(escalaLazos);
    }
}

// 3. ESCRITURA CALIGRÁFICA ANIMADA A LA IZQUIERDA ("Felices" -> "Fiestas")
function dibujarFelicesFiestas() {
    if (!arbol.faseTexto) return;

    if (arbol.progresoTexto < 2) {
        arbol.progresoTexto = Math.min(2, arbol.progresoTexto + 0.018);
    }

    const centroIzqX = canvas.width * 0.28;
    const linea1Y = canvas.height * 0.41;
    const linea2Y = canvas.height * 0.64;
    const tamFuente = Math.min(canvas.width * 0.13, 185);

    ctx.save();
    ctx.font = `${tamFuente}px "Great Vibes", cursive`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    // Degradado dorado elegante para las letras
    const gradTexto = ctx.createLinearGradient(centroIzqX - 180, linea1Y - 60, centroIzqX + 180, linea2Y + 60);
    gradTexto.addColorStop(0, '#fef9c3');
    gradTexto.addColorStop(0.5, '#fde047');
    gradTexto.addColorStop(1, '#f59e0b');

    // --- PALABRA 1: "Felices" (progreso 0 -> 1) ---
    const prog1 = Math.min(1, arbol.progresoTexto);
    const ancho1 = ctx.measureText('Felices').width + 40;
    const inicioX1 = centroIzqX - ancho1 / 2;
    const limiteX1 = inicioX1 + ancho1 * prog1;

    ctx.save();
    ctx.beginPath();
    ctx.rect(inicioX1, linea1Y - tamFuente * 0.8, ancho1 * prog1, tamFuente * 1.6);
    ctx.clip();

    ctx.fillStyle = gradTexto;
    ctx.shadowBlur = 28;
    ctx.shadowColor = '#f59e0b';
    ctx.fillText('Felices', centroIzqX, linea1Y);
    ctx.restore();

    // Chispa que escribe "Felices"
    if (prog1 > 0 && prog1 < 1) {
        const yOnda = linea1Y + Math.sin(prog1 * 18) * 14;
        dibujarDestelloReal(limiteX1, yOnda, 0.55);
        if (Math.random() < 0.6) {
            emitirPolvoEstelar(limiteX1, yOnda, 2, false, ['#ffffff', '#fef08a', '#f59e0b']);
        }
    }

    // --- PALABRA 2: "Fiestas" (progreso 1 -> 2) ---
    if (arbol.progresoTexto > 1) {
        const prog2 = Math.min(1, arbol.progresoTexto - 1);
        const ancho2 = ctx.measureText('Fiestas!').width + 40;
        const inicioX2 = centroIzqX - ancho2 / 2;
        const limiteX2 = inicioX2 + ancho2 * prog2;

        ctx.save();
        ctx.beginPath();
        ctx.rect(inicioX2, linea2Y - tamFuente * 0.8, ancho2 * prog2, tamFuente * 1.6);
        ctx.clip();

        ctx.fillStyle = gradTexto;
        ctx.shadowBlur = 24;
        ctx.shadowColor = '#f59e0b';
        ctx.fillText('Fiestas', centroIzqX, linea2Y);
        ctx.restore();

        // Chispa que escribe "Fiestas"
        if (prog2 > 0 && prog2 < 1) {
            const yOnda2 = linea2Y + Math.sin(prog2 * 18) * 14;
            dibujarDestelloReal(limiteX2, yOnda2, 0.55);
            if (Math.random() < 0.6) {
                emitirPolvoEstelar(limiteX2, yOnda2, 2, false, ['#ffffff', '#fef08a', '#f59e0b']);
            }
        }
    }

    ctx.restore();
}

// ==========================================
// 5. BUCLE PRINCIPAL DE ANIMACIÓN
// ==========================================
function animar() {
    ctx.globalCompositeOperation = 'source-over';
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    dibujarCieloFondo();
    dibujarFugacesFondo();
    actualizarYDibujarLluviaEstrellas();
    dibujarArbolYDecoracion();
    dibujarBaseYRegalos();
    dibujarFelicesFiestas();

    // Micropartículas sueltas
    ctx.globalCompositeOperation = 'lighter';
    for (let i = particulas.length - 1; i >= 0; i--) {
        const p = particulas[i];
        const parpadeo = Math.random() > 0.15 ? p.vida : p.vida * 0.4;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radio, 0, Math.PI * 2);
        ctx.fillStyle = p.color;
        ctx.globalAlpha = Math.max(0, parpadeo);
        ctx.fill();

        p.x += p.vx;
        p.y += p.vy;
        p.vida -= p.decaimiento;
        if (p.vida <= 0) particulas.splice(i, 1);
    }
    ctx.globalAlpha = 1;

    // Estrella fugaz desde arriba izquierda -> cima del árbol a la derecha
    if (estrellaActiva) {
        const posActual = puntoEnCurva(progresoEstrella);
        const paso = 0.009;
        for (let s = 0; s < 6; s++) {
            const pSub = puntoEnCurva(progresoEstrella + (paso * s) / 6);
            emitirPolvoEstelar(pSub.x, pSub.y, 4, false);
        }
        dibujarDestelloReal(posActual.x, posActual.y, 1);

        progresoEstrella += paso;
        if (progresoEstrella >= 1) {
            estrellaActiva = false;
            enCima = true;
            arbol.iniciado = true;
            emitirPolvoEstelar(objetivo.x, objetivo.y, 70, true);
        }
    } else if (enCima) {
        pulsoCima += 0.05;
        const escalaLatido = 1.15 + Math.sin(pulsoCima) * 0.13;
        if (Math.random() < 0.4) emitirPolvoEstelar(objetivo.x, objetivo.y, 1, false);
        dibujarDestelloReal(objetivo.x, objetivo.y, escalaLatido);
    }

    requestAnimationFrame(animar);
}

setTimeout(() => {
    animar();
}, 1000);