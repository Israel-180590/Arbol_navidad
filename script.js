const canvas = document.getElementById('escena');
const ctx = canvas.getContext('2d');

function ajustarPantalla() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
}
window.addEventListener('resize', ajustarPantalla);
ajustarPantalla();

// Punto donde estará la punta del árbol
const objetivo = {
    x: canvas.width/2,
    y: canvas.height * 0.22
};

// Estrella fugaz
let estrellaFugaz = {
    x: -50,
    y: canvas.height * 0.1,
    vx: 14,
    vy:2.2,
    estela: [],
    activa: true,
    destello: 0
};

function animar() {
    //Fondo negro
    ctx.fillStyle = 'rgba(0, 0, 0, 0.25)';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

if (estrellaFugaz.activa) {
        // Guardar posiciones para la cola de luz
        estrellaFugaz.estela.push({x: estrellaFugaz.x, y: estrellaFugaz.y });
        if (estrellaFugaz.estela.length > 25) {
            estrellaFugaz.estela.shift();
        }

        // Dibujar estela
        for (let i = 0; i < estrellaFugaz.estela.length; i++) {
            const punto = estrellaFugaz.estela[i];
            const opacidad = i / estrellaFugaz.estela.length;
            const radio = opacidad * 4;

            ctx.beginPath();
            ctx.arc(punto.x, punto.y, radio, 0, Math.PI * 2);
            ctx.fillStyle = `rgba(255, 240, 180, ${opacidad})`;
            ctx.fill();
        }

        // Cabeza brillante de la estrella
        ctx.beginPath();
        ctx.arc(estrellaFugaz.x, estrellaFugaz.y, 5, 0, Math.PI * 2);
        ctx.fillStyle = '#ffffff';
        ctx.shadowBlur = 20;
        ctx.shadowColor = '#ffd700';
        ctx.fill();
        ctx.shadowBlur = 0;

        // Mover hacia el centro superior
        estrellaFugaz.x += estrellaFugaz.vx;
        estrellaFugaz.y += estrellaFugaz.vy;

        // Detectar cuando llega a la punta del árbol
        if (estrellaFugaz.x >= objetivo.x) {
            estrellaFugaz.activa = false;
            estrellaFugaz.destello = 0.01; // Inicio del destello
        }
    } else if (estrellaFugaz.destello > 0) {
        // Destello donde nacerá el árbol
        ctx.beginPath();
        ctx.arc(objetivo.x, objetivo.y, estrellaFugaz.destello * 35, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255, 223, 100, ${1 - estrellaFugaz.destello})`;
        ctx.fill();

        estrellaFugaz.destello +=0.04;
        if (estrellaFugaz.destello >= 1) {
            estrellaFugaz.destello = 0;
            // Paso 2
        }
    }

    requestAnimationFrame(animar);
}

// Pausa de 1 segundo
setTimeout(() => {
    animar();
}, 1000);
