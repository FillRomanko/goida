function makeDraggable(box) {
    let moveHandler;

    box.addEventListener('pointerdown', e => {
        const rect = box.getBoundingClientRect();
        const startX = e.clientX - rect.left;
        const startY = e.clientY - rect.top;

        box.setPointerCapture(e.pointerId);

        moveHandler = e => {
            const maxLeft = window.innerWidth - rect.width;
            const maxTop = window.innerHeight - rect.height;

            box.style.left = Math.max(Math.min(e.clientX - startX, maxLeft), 0) + 'px';
            box.style.top = Math.max(Math.min(e.clientY - startY, maxTop), 0) + 'px';
        };

        document.addEventListener('pointermove', moveHandler);
    });

    function stopDrag(e) {
        if (!moveHandler) return;
        document.removeEventListener('pointermove', moveHandler);
        moveHandler = null;
    }

    document.addEventListener('pointerup', stopDrag);
    document.addEventListener('pointercancel', stopDrag);
}

let sides = 3;
function polygonClipPath(sides, radius = 1) {
    const points = [];
    for (let i = 0; i < sides; i++) {
        const angle = (2 * Math.PI * i) / sides - Math.PI / 2;
        const x = 50 + radius * 50 * Math.cos(angle);
        const y = 50 + radius * 50 * Math.sin(angle);
        points.push(`${x}% ${y}%`);
    }
    return `polygon(${points.join(', ')})`;
}

function createFigure(parent = document.body) {
    const figure = document.createElement('div');
    figure.classList.add('figure');

    figure.style.clipPath = polygonClipPath(sides);

    parent.appendChild(figure);

    figure.style.top = Math.random() * parent.clientHeight * 0.5 + 'px';
    figure.style.left = Math.random() * (parent.clientWidth - figure.offsetWidth) + 'px';

    makeDraggable(figure);
    moveInViewport(figure, sides-2);
    sides++;
    return figure;
}

function checkZone(box, left, right, top, down = document.body.clientHeight) {
    let isInZone = false;

    box.addEventListener('mousemove', e => {
        const rect = box.getBoundingClientRect();
        const nowInZone =
            rect.left   > left  &&
            rect.left  < right &&
            rect.top    > top   &&
            rect.top < down;
        if (nowInZone && !isInZone) {
            isInZone = true;
            playSound()
            createFigure();
        }
        if (!nowInZone) {isInZone = false;}
    })
}

function moveInViewport(e, speed = 2) {
    let vx = speed;
    let vy = speed;
    let moving = true;

    e.addEventListener('mouseover', () => {
        moving = false;
    });

    e.addEventListener('mouseout', () => {
        moving = true;
        requestAnimationFrame(tick);
    });

    function tick() {
        if (!moving) return;

        const rect = e.getBoundingClientRect();
        const vw = window.innerWidth;
        const vh = window.innerHeight;

        if (rect.left <= 0 && vx < 0) vx = -vx;
        if (rect.right >= vw && vx > 0) vx = -vx;
        if (rect.top <= 0 && vy < 0) vy = -vy;
        if (rect.bottom >= vh && vy > 0) vy = -vy;

        e.style.left = rect.left + vx + 'px';
        e.style.top  = rect.top  + vy + 'px';

        requestAnimationFrame(tick);
    }

    requestAnimationFrame(tick);
}

function playSound(){
    const sound = new Audio('./audio/goida.mp3');
    sound.currentTime = 0;
    sound.play().then(() => {});
}

document.addEventListener('DOMContentLoaded', () => {
    makeDraggable(document.querySelector('.round'));
    moveInViewport(document.querySelector('.round'));

    const hand = document.querySelector('#hand');
    makeDraggable(hand);
    checkZone(hand, document.body.clientWidth * 0.13, document.body.clientWidth * 0.36, document.body.clientHeight * 0.2);
});
