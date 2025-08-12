const canvas = document.getElementById('canvas');
const ctx = canvas.getContext('2d');

const Broadrigo = new Image();
Broadrigo.src = 'broadrigo.jpg';

function sizeCanvas() {
    let WX, WY;
    if (window.innerWidth) {
        WX = window.innerWidth;
        WY = window.innerHeight;
    } else {
        WX = document.body.clientWidth;
        WY = document.body.clientHeight;
    }

    canvas.height = WY * devicePixelRatio;
    canvas.width = WX * devicePixelRatio;
}
sizeCanvas();
window.addEventListener('resize', sizeCanvas);

function drawStar(x, y, size, life) {
    let alpha = 1;
    if (life < 0.2) {
        alpha = 5 * life;
    } else if (life >= 0.2 && life < 0.5) {
        alpha = 1;
    } else {
        alpha = 2 - 2 * life;
    }

    ctx.beginPath();
    ctx.arc(x, y, size, 0, 2 * Math.PI);
    ctx.fillStyle = `rgba(255, 255, 255, ${alpha})`;
    ctx.fill();
}

const stars = [];

function randomIntFromInterval(min, max) {
    return Math.floor(Math.random() * (max - min + 1) + min);
}

function createStar() {
    const size = randomIntFromInterval(1, 6);
    return {
        x: randomIntFromInterval(0, canvas.width),
        y: randomIntFromInterval(0, canvas.height),
        size: size,
        speed: randomIntFromInterval(3000, 6000),
        life: 0,
    };
}

for (let i = 0; i < 50; i += 1) {
    const star = createStar();
    star.life = Math.random();
    console.log(star);
    stars.push(star);
}

const broadrigoHeight = 333;
let broadrigoWidth = 748;
let broadrigoX = randomIntFromInterval(0, canvas.width - broadrigoWidth);
let broadrigoY = randomIntFromInterval(0, canvas.height - broadrigoHeight);
let broadrigoVX = ((Math.random()) * 0.4 + 0.5) * (Math.round(Math.random()) * 2 - 1);
let broadrigoVY = ((Math.random()) * 0.4 + 0.5) * (Math.round(Math.random()) * 2 - 1);


let hadScrolled = false;
let hasScrolled = false;
let firstScroll = -1;
const remark = document.getElementById('remark');

const touchFactor = 2;
const mouseFactor = 2;

function applyScroll(deltaY) {
    let calculatedDY = deltaY;
    if (broadrigoWidth + deltaY >= canvas.width - broadrigoX || broadrigoWidth + deltaY < 10) {
        calculatedDY = 0;
    }

    broadrigoWidth += calculatedDY;
    broadrigoX -= calculatedDY * 0.5;

    hasScrolled = true;
}

// --- Wheel ---
window.addEventListener('wheel', (event) => {
    applyScroll(event.deltaY);
});

// --- Touch ---
let touchStartY = null;

window.addEventListener('touchstart', (e) => {
    if (e.touches.length === 1) {
        touchStartY = e.touches[0].clientY;
    }
});

window.addEventListener('touchmove', (e) => {
    if (touchStartY !== null && e.touches.length === 1) {
        const touchY = e.touches[0].clientY;
        const deltaY = touchStartY - touchY; // swipe up → positive delta
        applyScroll(deltaY * touchFactor);
        touchStartY = touchY; // update for next move
    }
});

window.addEventListener('touchend', () => {
    touchStartY = null;
});

// --- Mouse drag ---
let mouseStartY = null;
let isDragging = false;

window.addEventListener('mousedown', (e) => {
    isDragging = true;
    mouseStartY = e.clientY;
});

window.addEventListener('mousemove', (e) => {
    if (isDragging) {
        const deltaY = mouseStartY - e.clientY;
        applyScroll(deltaY * mouseFactor);
        mouseStartY = e.clientY;
    }
});

window.addEventListener('mouseup', () => {
    isDragging = false;
});

// Draw on Canvas

let lastT = 0;
function drawCanvas(t) {
    requestAnimationFrame(drawCanvas);

    if (hasScrolled && !hadScrolled) {
        hadScrolled = true;
        firstScroll = t;
    }
    if (hadScrolled && t - firstScroll > 1000 && firstScroll > -1) {
        remark.style.display = "none";
        firstScroll = -1;
    }

    ctx.fillStyle = "black";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    stars.forEach((star, index) => {
        drawStar(star.x, star.y, star.size, star.life);

        star.life += (t - lastT) / star.speed;

        if (star.life > 1) {
            stars[index] = createStar();
        }
    });

    ctx.drawImage(
        Broadrigo,
        broadrigoX,
        broadrigoY,
        broadrigoWidth,
        broadrigoHeight,
    );

    broadrigoX += broadrigoVX * (t - lastT);
    broadrigoY += broadrigoVY * (t - lastT);

    if (broadrigoX < 0) {
        broadrigoVX *= -1;
        broadrigoX = 0;
    } else if (broadrigoX >= canvas.width - broadrigoWidth) {
        broadrigoVX *= -1;
        broadrigoX = canvas.width - broadrigoWidth;
    }

    if (broadrigoY < 0) {
        broadrigoVY *= -1;
        broadrigoY = 0;
    } else if (broadrigoY >= canvas.height - broadrigoHeight) {
        broadrigoVY *= -1;
        broadrigoY = canvas.height - broadrigoHeight;
    }

    lastT = t;
}
requestAnimationFrame(drawCanvas);
