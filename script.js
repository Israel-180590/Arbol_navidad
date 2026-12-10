const canvas = document.getElementById('escena');
const ctx = canvas.getContext('2d');

function ajustarPantalla() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
}
window.addEventListener('resize', ajustarPantalla);
ajustarPantalla();

// Campo de estrellas, estrellas que brillan aleatoriamente
const estrellasFondo = [];
for (let i = 0; i < 220; i++) {
    estrellasFondo.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        radio: Math.random() * 1.3 + 0.2,
        alfa: Math.random() * 0.8 + 0.1,
        velocidad: (Math.random() - 0.5) * 0.015,
        color: Math.random() > 0.3 ? '#ffffff' : '#a5f3fc',
        // Brillo de estrellas aleatorias
        puedeDestellar: Math.random() < 0.25,
        intensidadDestello: 0
    });
}

// Pequeñas estrellas fugaces
let fugacesFondo = [];

function crearFugazFondo() {
    const desdeIzquierda = Math.random() > 0.5;
    fugacesFondo.push({
        x: Math.random() * canvas.width,
        y: Math.random() * (canvas.height * 0.45),
        vx: desdeIzquierda ? (Math.random() * 5 + 6) : -(Math.random() * 5 + 6),
        vy: Math.random() * 2.5 + 1.5,
        longitud: Math.random() * 35 + 25, // Cortas y sutiles
        vida: 1,
        decaimiento: Math.random() * 0.03 + 0.025
    });
}

// Trayectoria de la estrella principal
const inicio = { x: canvas.width * 0.85, y: canvas.height * 1.05 };
const control = { x: canvas.width * 0.62, y: canvas.height * 0.55 };
const objetivo = { x: canvas.width * 0.5, y: canvas.height * 0.22 };

let progreso = 0;
let estrellaActiva = true;
let enCima = false;
let pulsoCima = 0;

// Micropartículas densas para la estela principal
let particulas = [];

function puntoEnCurva(t) {
    const x = (1 - t) * (1 - t) * inicio.x + 2 * (1 - t) * t * control.x + t * t * objetivo.x;
    const y = (1 - t) * (1 - t) * inicio.y + 2 * (1 - t) * t * control.y + t * t * objetivo.y;
    return { x, y };
}

function emitirPolvoEstelar(x, y, cantidad, esExplosion = false) {
    const colores = ['#ffffff', '#e0f2fe', '#22d3ee', '#06b6d4', '#67e8f9'];

    for (let i = 0; i < cantidad; i++) {
        const angulo = Math.random() * Math.PI * 2;
        const velocidad = esExplosion
            ? Math.random() * 3.5 + 0.5
            : Math.random() * 0.9;

        particulas.push({
            x: x + (Math.random() - 0.5) * 4,
            y: y + (Math.random() - 0.5) * 4,
            vx: Math.cos(angulo) * velocidad,
            vy: Math.sin(angulo) * velocidad + (esExplosion ? 0 : 0.15),
            radio: Math.random() * 1.6 + 0.4,
            vida: 1,
            decaimiento: esExplosion
                ? Math.random() * 0.015 + 0.008
                : Math.random() * 0.012 + 0.005,
            color: colores[Math.floor(Math.random() * colores.length)]
        });
    }
}

// Dibuja el cielo estrellado con destellos aleatorios en cruz
function dibujarCieloFondo() {
    estrellasFondo.forEach(e => {
        e.alfa += e.velocidad;
        if (e.alfa <= 0.1 || e.alfa >= 0.9) e.velocidad *= -1;

        // Activar destello aleatorio ocasional
        if (e.puedeDestellar && e.intensidadDestello <= 0 && Math.random() < 0.002) {
            e.intensidadDestello = 1;
        }

        // Punto base de la estrella
        ctx.beginPath();
        ctx.arc(e.x, e.y, e.radio, 0, Math.PI * 2);
        ctx.fillStyle = e.color;
        ctx.globalAlpha = e.alfa;
        ctx.fill();

        // Si está destellando, dibuja pequeña cruz luminosa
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

// Dibuja las pequeñas estrellas fugaces lejanas
function dibujarFugacesFondo() {
    // Probabilidad baja de generar una estrella fugaz
    if (Math.random() < 0.012 && fugacesFondo.length < 2) {
        crearFugazFondo();
    }

    for (let i = fugacesFondo.length - 1; i >= 0; i--) {
        const f = fugacesFondo[i];

        // Calcular dirección normalizada para dibujar la cola detrás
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

        // Pequeña cabeza brillante
        ctx.beginPath();
        ctx.arc(f.x, f.y, 1.3, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255, 255, 255, ${f.vida})`;
        ctx.fill();

        f.x += f.vx;
        f.y += f.vy;
        f.vida -= f.decaimiento;

        if (f.vida <= 0) {
            fugacesFondo.splice(i, 1);
        }
    }
}

// Dibuja el destello óptico real (Lens Flare con rayos)
function dibujarDestelloReal(x, y, escala = 1) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(escala, escala);
    ctx.globalCompositeOperation = 'lighter';

    const gradiente = ctx.createRadialGradient(0, 0, 0, 0, 0, 55);
    gradiente.addColorStop(0, 'rgba(255, 255, 255, 1)');
    gradiente.addColorStop(0.15, 'rgba(207, 250, 254, 0.85)');
    gradiente.addColorStop(0.4, 'rgba(226, 219, 26, 0.45)');
    gradiente.addColorStop(1, 'rgba(0, 0, 0, 0)');

    ctx.fillStyle = gradiente;
    ctx.beginPath();
    ctx.arc(0, 0, 55, 0, Math.PI * 2);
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

    dibujarRayo(48, 1.8, 0);
    dibujarRayo(48, 1.8, Math.PI / 2);
    dibujarRayo(28, 1.1, Math.PI / 4);
    dibujarRayo(28, 1.1, -Math.PI / 4);

    ctx.restore();
}

function animar() {
    ctx.globalCompositeOperation = 'source-over';
    ctx.fillStyle = '#020408';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // 1. Fondo vivo (estrellas con destello + fugaces lejanas)
    dibujarCieloFondo();
    dibujarFugacesFondo();

    // 2. Micropartículas luminosas de la estrella principal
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

        if (p.vida <= 0) {
            particulas.splice(i, 1);
        }
    }
    ctx.globalAlpha = 1;

    // 3. Estrella principal
    if (estrellaActiva) {
        const posActual = puntoEnCurva(progreso);
        const paso = 0.0085;

        const subPasos = 6;
        for (let s = 0; s < subPasos; s++) {
            const tSub = progreso + (paso * s) / subPasos;
            const pSub = puntoEnCurva(tSub);
            emitirPolvoEstelar(pSub.x, pSub.y, 4, false);
        }

        dibujarDestelloReal(posActual.x, posActual.y, 1);

        progreso += paso;
        if (progreso >= 1) {
            estrellaActiva = false;
            enCima = true;
            emitirPolvoEstelar(objetivo.x, objetivo.y, 70, true);
        }
    } else if (enCima) {
        pulsoCima += 0.05;
        const escalaLatido = 1.15 + Math.sin(pulsoCima) * 0.12;

        if (Math.random() < 0.4) {
            emitirPolvoEstelar(objetivo.x, objetivo.y, 1, false);
        }

        dibujarDestelloReal(objetivo.x, objetivo.y, escalaLatido);

        // AQUÍ EMPEZARÁ EL PASO 2
    }

    requestAnimationFrame(animar);
}

setTimeout(() => {
    animar();
}, 1500);