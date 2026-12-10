const canvas = document.getElementById('estrellas');
const ctx = canvas.getContext('2d');

function resize() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
}

resize();
window.addEventListener('resize', resize);

// Estrellas Fijas

const estrellas = [];

for (let i = 0; i < 200; i++) {
    estrellas.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        radius: Math.random() * 2 + 0.5,
        alpha: Math.random(),
        velocidad: (Math.random() * 0.02) + 0.005
    });
}

// Estrella Fugaces

const fugaces = [];

function crearFugaz() {

    fugaces.push({
        x: Math.random() * canvas.width * 0.5,
        y: Math.random() * canvas.height * 0.3,
        velocidad: 15 + Math.random() * 10,
        longitud: 100 + Math.random() * 80,
        vida: 1
    });

}

// Animación

function animar() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Estrellas Parpadeantes
    estrellas.forEach(estrella => {

        estrella.alpha += estrella.velocidad;

        if (estrella.alpha >= 1 || estrella.alpha <= 0.1) {
            estrella.velocidad *= -1;
        }
        
        ctx.beginPath();
        ctx.arc(estrella.x, estrella.y, estrella.radius, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255, 255, 255, ${estrella.alpha})`;
        ctx.shadowBlur = 8;
        ctx.shadowColor = '#ffffff';

        ctx.fill();
    });

    // Probabilidad de crear una estrella fugaz
    if (Math.random() < 0.003) {
        crearFugaz();
    }

    // Dibujar estrellas fugaces
    for (let i = fugaces.length - 1; i >= 0; i--) {
        const f = fugaces[i];
        ctx.beginPath();
        ctx.moveTo(f.x, f.y);
        ctx.lineTo(f.x - f.longitud, f.y - f.longitud * 0.35);

        ctx.strokeStyle = `rgba(255, 255, 255, ${f.vida})`;
        ctx.lineWidth = 2;
        ctx.shadowBlur = 15;
        ctx.shadowColor = '#ffffff';
        ctx.stroke();

        f.x += f.velocidad;
        f.y += f.velocidad * 0.35;
        f.vida -= 0.01;

        if (f.vida <= 0) {
            fugaces.splice(i, 1);
        }
    }

    requestAnimationFrame(animar);
}

animar();
