<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no">
    <title>TICK TICK CITY | ENCRYPTED FEED</title>

    <style>
        :root {
            --neon-red: #ff0000;
            --neon-green: #00ff00;
            --neon-blue: #00f2ff;
            --neon-yellow: #fefe00;
            --dark-bg: #050505;
            --sector-purple: #bc13fe;
        }

        * { scrollbar-width: none; -ms-overflow-style: none; }
        *::-webkit-scrollbar { display: none; width: 0; height: 0; }

        html, body {
            overflow-y: auto;
            overflow-x: hidden;
            width: 100%; height: 100%;
            margin: 0; padding: 0;
        }

        body {
            background-color: var(--dark-bg);
            color: var(--neon-red);
            font-family: 'Courier New', Courier, monospace;
            display: flex;
            flex-direction: column;
            align-items: center;
            background-image:
                linear-gradient(0deg, transparent 24%, rgba(255,0,0,.05) 25%, rgba(255,0,0,.05) 26%, transparent 27%, transparent 74%, rgba(255,0,0,.05) 75%, rgba(255,0,0,.05) 76%, transparent 77%, transparent),
                linear-gradient(90deg, transparent 24%, rgba(255,0,0,.05) 25%, rgba(255,0,0,.05) 26%, transparent 27%, transparent 74%, rgba(255,0,0,.05) 75%, rgba(255,0,0,.05) 76%, transparent 77%, transparent);
            background-size: 50px 50px;
            cursor: url('data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="32" height="32"><path d="M16 8v16M8 16h16" stroke="%23ff0000" stroke-width="2"/></svg>') 16 16, crosshair !important;
            user-select: none;
        }

        body::before {
            content: ""; display: block; position: fixed;
            top: 0; left: 0; bottom: 0; right: 0;
            background: linear-gradient(rgba(18,16,16,0) 50%, rgba(0,0,0,0.25) 50%),
                        linear-gradient(90deg, rgba(255,0,0,0.06), rgba(0,255,0,0.02), rgba(0,0,255,0.06));
            z-index: 1000; background-size: 100% 4px, 3px 100%; pointer-events: none;
        }

        /* --- ULTRA-SLENDER SLITHER SCROLL COLUMNS (7px) --- */
        .scroll-column {
            position: fixed;
            top: 0;
            width: 7px;
            height: 100vh;
            background: rgba(0, 0, 0, 0.9);
            border: none;
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: space-between;
            padding: 10px 0;
            z-index: 2000;
            box-sizing: border-box;
        }

        .scroll-column.left { left: 0; }
        .scroll-column.right { right: 0; }

        .scroll-btn {
            background: #000;
            border: 1px solid rgba(255, 255, 255, 0.05);
            color: transparent;
            font-family: inherit;
            width: 5px;
            height: 35px;
            display: flex;
            align-items: center;
            justify-content: center;
            cursor: pointer;
            transition: all 0.2s ease;
            border-radius: 1px;
            position: relative;
        }

        .scroll-column.left .scroll-btn::after { content: "▲"; font-size: 4px; color: #444; position: absolute; }
        .scroll-column.left .scroll-btn:last-child::after { content: "▼"; }

        .scroll-column.right .scroll-btn::after { content: "▲"; font-size: 4px; color: #444; position: absolute; }
        .scroll-column.right .scroll-btn:last-child::after { content: "▼"; }

        .scroll-btn:hover {
            background: var(--neon-red);
            border-color: var(--neon-red);
            box-shadow: 0 0 6px var(--neon-red);
        }

        .scroll-btn:hover::after {
            color: #000;
        }

        .scroll-btn:active {
            transform: scale(0.8);
        }

        .scroll-indicator-track {
            flex-grow: 1;
            width: 1px;
            background: rgba(255, 255, 255, 0.02);
            margin: 10px 0;
        }

        .container {
            width: 92%; max-width: 700px;
            margin: 20px auto; position: relative;
            z-index: 2; min-height: 90vh;
            display: flex; flex-direction: column;
            gap: 10px;
            padding-bottom: 30px;
            box-sizing: border-box;
        }

        .fake-input-area {
            background: #000; border: 1px solid #220000; padding: 15px;
            margin-bottom: 0; position: relative; transition: box-shadow 0.3s, border-color 0.3s;
            display: flex; flex-direction: column; align-items: center;
            box-sizing: border-box;
            width: 100%;
        }

        .selected { box-shadow: 0 0 25px var(--neon-red); border-color: var(--neon-red) !important; }

        /* --- TERMINAL MODE BUTTONS --- */
        .mode-deck {
            display: grid;
            grid-template-columns: repeat(3, 1fr);
            gap: 10px;
            width: 100%;
            background: #000;
            border: 1px solid #220000;
            padding: 12px;
            box-sizing: border-box;
            box-shadow: 0 0 18px rgba(255, 0, 0, 0.14);
        }

        @media (max-width: 600px) {
            .mode-deck {
                grid-template-columns: 1fr;
            }
        }

        .mode-btn {
            display: flex;
            flex-direction: column;
            align-items: flex-start;
            justify-content: space-between;
            gap: 6px;
            padding: 10px 12px;
            background: #050505;
            border: 1px solid #330000;
            border-radius: 4px;
            text-decoration: none;
            font-family: inherit;
            transition: all 0.2s ease;
            box-sizing: border-box;
            overflow: hidden;
        }

        .mode-btn-top {
            display: flex;
            align-items: center;
            justify-content: space-between;
            width: 100%;
            gap: 6px;
        }

        .mode-btn-title {
            display: inline-flex;
            align-items: center;
            gap: 5px;
            font-size: 0.78rem;
            font-weight: bold;
            letter-spacing: 1px;
            text-transform: uppercase;
            white-space: nowrap;
        }

        .mode-btn-tag {
            display: inline-flex;
            align-items: center;
            font-size: 0.62rem;
            letter-spacing: 0.5px;
            padding: 1px 5px;
            border-radius: 2px;
            text-transform: uppercase;
            white-space: nowrap;
            flex-shrink: 0;
        }

        .mode-btn-sub {
            display: inline-flex;
            align-items: center;
            font-size: 0.66rem;
            opacity: 0.75;
            letter-spacing: 0.5px;
            white-space: nowrap;
        }

        .mode-btn--customer {
            border-color: var(--neon-blue);
            color: var(--neon-blue);
            box-shadow: 0 0 10px rgba(0, 242, 255, 0.18);
        }
        .mode-btn--customer .mode-btn-tag {
            border: 1px solid var(--neon-blue);
            color: var(--neon-blue);
        }
        .mode-btn--customer:hover {
            background: var(--neon-blue);
            color: #000;
            box-shadow: 0 0 20px var(--neon-blue);
        }
        .mode-btn--customer:hover .mode-btn-tag {
            border-color: #000;
            color: #000;
        }

        .mode-btn--staff {
            border-color: var(--neon-yellow);
            color: var(--neon-yellow);
            box-shadow: 0 0 10px rgba(254, 254, 0, 0.18);
        }
        .mode-btn--staff .mode-btn-tag {
            border: 1px solid var(--neon-yellow);
            color: var(--neon-yellow);
        }
        .mode-btn--staff:hover {
            background: var(--neon-yellow);
            color: #000;
            box-shadow: 0 0 20px var(--neon-yellow);
        }
        .mode-btn--staff:hover .mode-btn-tag {
            border-color: #000;
            color: #000;
        }

        .mode-btn--vex {
            border-color: var(--sector-purple);
            color: var(--sector-purple);
            box-shadow: 0 0 10px rgba(188, 19, 254, 0.2);
        }
        .mode-btn--vex .mode-btn-tag {
            border: 1px solid var(--sector-purple);
            color: var(--sector-purple);
        }
        .mode-btn--vex:hover {
            background: var(--sector-purple);
            color: #000;
            box-shadow: 0 0 20px var(--sector-purple);
        }
        .mode-btn--vex:hover .mode-btn-tag {
            border-color: #000;
            color: #000;
        }

        .mode-btn:hover .glitch-char {
            color: #000 !important;
            text-shadow: none !important;
        }

        .mode-btn:active {
            transform: scale(0.96);
        }

        /* --- FAQ SYMBOL BUTTON --- */
        .faq-btn {
            position: absolute; top: 15px; left: 15px; z-index: 20;
            background: rgba(0, 0, 0, 0.8);
            border: 2px solid var(--neon-red);
            color: var(--neon-red);
            font-family: inherit;
            font-size: 0.75rem;
            font-weight: bold;
            letter-spacing: 0.5px;
            padding: 6px 10px;
            display: inline-flex;
            align-items: center;
            justify-content: center;
            gap: 4px;
            text-decoration: none;
            transition: all 0.2s ease-in-out;
            text-shadow: 0 0 8px var(--neon-red);
            box-shadow: 0 0 10px rgba(255, 0, 0, 0.2);
            border-radius: 4px;
            box-sizing: border-box;
        }

        .faq-btn:hover {
            background: var(--neon-red);
            color: #000;
            box-shadow: 0 0 20px var(--neon-red);
            text-shadow: none;
        }

        .faq-btn:active {
            transform: scale(0.95);
        }

        .header-row {
            display: flex; flex-direction: column; align-items: center;
            justify-content: center; margin-bottom: 20px; gap: 15px; width: 100%;
        }

        .vmoc-wrapper { position: relative; width: 100px; }

        .quad-edit-container {
            width: 100px; height: 100px;
            display: grid; grid-template-columns: 1fr 1fr;
            border: 2px solid #fff;
            background: #000; gap: 4px; padding: 4px;
            box-shadow: 0 0 20px rgba(255,255,255,0.1);
            position: relative; z-index: 10;
            box-sizing: border-box;
        }

        .q-sector { width: 100%; height: 100%; display: grid; grid-template-columns: repeat(4, 1fr); grid-template-rows: repeat(4, 1fr); gap: 1px; overflow: hidden; background: #050505; cursor: pointer; }
        .pixel { width: 100%; height: 100%; transition: background 0.4s ease; background: #000; }

        .pop-letter {
            position: absolute; font-weight: 900; font-size: 42px;
            transition: all 0.3s cubic-bezier(0.175, 0.885, 0.32, 1.275);
            opacity: 0; z-index: 5; pointer-events: none;
            display: flex; align-items: center; justify-content: center;
            height: 50px; width: 50px;
        }

        #pop-v, #pop-m { top: 4px; } #pop-o, #pop-c { top: 54px; }
        .pop-letter.active { opacity: 1; animation: jitter-fast 0.1s steps(2) infinite; }
        .pop-letter.left.active { left: -75px; } .pop-letter.right.active { left: 125px; }

        #pad-container {
            width: 100%; height: 400px; background: #000;
            border: 1px solid #110000; position: relative; overflow: hidden;
            display: flex; align-items: center; justify-content: center;
            box-sizing: border-box;
        }

        #placeholder-overlay {
            position: absolute;
            width: 100%;
            padding: 0 15px;
            text-align: center;
            pointer-events: none;
            z-index: 1;
            font-weight: bold;
            font-size: clamp(0.7rem, 3.8vw, 1.1rem);
            display: flex;
            justify-content: center;
            flex-wrap: nowrap;
            white-space: nowrap;
            box-sizing: border-box;
            overflow: visible;
        }

        #draw-canvas { width: 100%; height: 100%; touch-action: none; z-index: 2; position: relative; }

        /* --- ENHANCED UNDO BUTTON --- */
        .undo-btn {
            position: absolute; top: 15px; right: 15px; z-index: 20;
            background: rgba(0, 0, 0, 0.8);
            border: 2px solid var(--neon-red);
            color: var(--neon-red);
            font-family: inherit;
            font-size: 0.8rem;
            font-weight: bold;
            letter-spacing: 1px;
            padding: 6px 12px;
            cursor: pointer;
            transition: all 0.2s ease-in-out;
            text-shadow: 0 0 8px var(--neon-red);
            box-shadow: 0 0 10px rgba(255, 0, 0, 0.2);
            border-radius: 4px;
        }

        .undo-btn:hover {
            background: var(--neon-red);
            color: #000;
            box-shadow: 0 0 20px var(--neon-red);
            text-shadow: none;
        }

        .undo-btn:active {
            transform: scale(0.95);
        }

        .sentient-letter, .glitch-char { display: inline-block; position: relative; white-space: pre; transition: color 0.3s; }
        .jitter { animation: jitter-fast 0.1s steps(2) infinite; }
        @keyframes jitter-fast { 0% { transform: translate(1px, 1px); } 50% { transform: translate(-1px, -1px); } 100% { transform: translate(0, 0); } }
    </style>
</head>
<body>

<!-- LEFT SCROLL COLUMN -->
<div class="scroll-column left">
    <button class="scroll-btn" onclick="scrollPage(-250)"></button>
    <div class="scroll-indicator-track"></div>
    <button class="scroll-btn" onclick="scrollPage(250)"></button>
</div>

<!-- RIGHT SCROLL COLUMN -->
<div class="scroll-column right">
    <button class="scroll-btn" onclick="scrollPage(-250)"></button>
    <div class="scroll-indicator-track"></div>
    <button class="scroll-btn" onclick="scrollPage(250)"></button>
</div>

<div class="container">
    <div class="fake-input-area selected" id="main-input" onclick="selectElement(this, event)">
        <div class="header-row">
            <div class="vmoc-wrapper">
                <div id="pop-v" class="pop-letter left" style="color:var(--sector-purple); text-shadow: 0 0 15px var(--sector-purple);">V</div>
                <div id="pop-o" class="pop-letter left" style="color:var(--neon-blue); text-shadow: 0 0 15px var(--neon-blue);">O</div>
                <div id="pop-m" class="pop-letter right" style="color:var(--neon-green); text-shadow: 0 0 15px var(--neon-green);">M</div>
                <div id="pop-c" class="pop-letter right" style="color:var(--neon-yellow); text-shadow: 0 0 15px var(--neon-yellow);">C</div>

                <div class="quad-edit-container">
                    <div id="sector-v" class="q-sector" onclick="activateShooter('var(--sector-purple)', '#bc13fe', 'pop-v', event)"></div>
                    <div id="sector-m" class="q-sector" onclick="activateShooter('var(--neon-green)', '#00ff00', 'pop-m', event)"></div>
                    <div id="sector-o" class="q-sector" onclick="activateShooter('var(--neon-blue)', '#00f2ff', 'pop-o', event)"></div>
                    <div id="sector-c" class="q-sector" onclick="activateShooter('var(--neon-yellow)', '#fefe00', 'pop-c', event)"></div>
                </div>
            </div>
        </div>

        <div id="pad-container">
            <a class="faq-btn" id="faq-btn" href="https://pin-gated-slots-faq-sim.onrender.com/" target="_blank" rel="noopener noreferrer" title="FAQs &amp; Scenarios" aria-label="FAQs &amp; Scenarios" onclick="event.stopPropagation()">❓ FAQ</a>
            <button class="undo-btn" id="undo-btn" onclick="undoLast(event)">↺ UNDO</button>
            <div id="placeholder-overlay"></div>
            <canvas id="draw-canvas"></canvas>
        </div>
    </div>

    <nav class="mode-deck" aria-label="Mode Links" onclick="event.stopPropagation()">
        <a class="mode-btn mode-btn--customer" href="https://pin-protected-slots-sim-customer.onrender.com/" target="_blank" rel="noopener noreferrer">
            <div class="mode-btn-top">
                <span class="mode-btn-title">🎮 <span class="mode-glitch-label" data-text="CUSTOMER MODE"></span></span>
                <span class="mode-btn-tag"><span class="mode-glitch-label" data-text="LIVE"></span></span>
            </div>
            <span class="mode-btn-sub"><span class="mode-glitch-label" data-text="CUSTOMER MODE"></span></span>
        </a>

        <a class="mode-btn mode-btn--staff" href="https://pin-protected-slots-sim-staff.onrender.com" target="_blank" rel="noopener noreferrer">
            <div class="mode-btn-top">
                <span class="mode-btn-title">🛡️ <span class="mode-glitch-label" data-text="STAFF MODE"></span></span>
                <span class="mode-btn-tag"><span class="mode-glitch-label" data-text="WIP"></span></span>
            </div>
            <span class="mode-btn-sub"><span class="mode-glitch-label" data-text="UNDER // CONSTRUCTION"></span></span>
        </a>

        <a class="mode-btn mode-btn--vex" href="https://penumbraos.onrender.com" target="_blank" rel="noopener noreferrer">
            <div class="mode-btn-top">
                <span class="mode-btn-title">⚡ <span class="mode-glitch-label" data-text="KALEAN VEX"></span></span>
                <span class="mode-btn-tag"><span class="mode-glitch-label" data-text="WIP"></span></span>
            </div>
            <span class="mode-btn-sub"><span class="mode-glitch-label" data-text="UNDER // CONSTRUCTION"></span></span>
        </a>
    </nav>
</div>

<script>
let currentColor = 'var(--neon-red)';
let activeHex = '#ff0000';
let isDrawing = false;
let hasInput = false;
const glitchChars = "!@#$%^&*()_+<>?:{}|";
const originalPlaceholder = "WHAT'S ON YOUR MIND...?";
let undoStack = [];

const canvas = document.getElementById('draw-canvas');
const ctx = canvas.getContext('2d');

function scrollPage(amount) {
    window.scrollBy({ top: amount, behavior: 'smooth' });
}

// --- THE PERFECT GLITCH LOGIC ---
function atomizeString(targetEl, text, themeColor, className, withShadow) {
    targetEl.innerHTML = "";
    const activeColor = themeColor || currentColor;
    [...text].forEach((char) => {
        const span = document.createElement('span');
        span.className = className;
        if (themeColor) {
            span.style.color = activeColor;
            if (withShadow) span.style.textShadow = `0 0 8px ${activeColor}`;
        }
        span.innerText = char === " " ? "\u00A0" : char;
        span.setAttribute('data-orig', span.innerText);
        targetEl.appendChild(span);
    });
}

function atomizeInput(themeColor) {
    const overlay = document.getElementById('placeholder-overlay');
    atomizeString(overlay, originalPlaceholder, themeColor || currentColor, 'sentient-letter', true);
}

function atomizeModeButtons() {
    document.querySelectorAll('.mode-glitch-label').forEach((el) => {
        const text = el.getAttribute('data-text') || '';
        atomizeString(el, text, null, 'glitch-char', false);
    });
}

function triggerGlitch(letterArray, chanceThreshold) {
    const threshold = typeof chanceThreshold === 'number' ? chanceThreshold : 0.85;
    if (letterArray.length < 2 || Math.random() < threshold) return;
    const index = Math.floor(Math.random() * (letterArray.length - 1));
    const el = letterArray[index];
    const nextEl = letterArray[index + 1];
    if (!el || !nextEl) return;

    const origA = el.getAttribute('data-orig');
    const origB = nextEl.getAttribute('data-orig');

    if (Math.random() > 0.4) {
        // Swap
        el.innerText = origB; nextEl.innerText = origA;
        el.classList.add('jitter');
        setTimeout(() => {
            el.innerText = origA; nextEl.innerText = origB;
            el.classList.remove('jitter');
        }, 500);
    } else {
        // Char Change
        el.innerText = glitchChars[Math.floor(Math.random() * glitchChars.length)];
        const oldColor = el.style.color;
        el.style.color = 'var(--neon-yellow)';
        setTimeout(() => { el.innerText = origA; el.style.color = oldColor; }, 300);
    }
}

function runGlitchLoop() {
    if (!hasInput) {
        const placeholders = document.querySelectorAll('.sentient-letter');
        triggerGlitch(Array.from(placeholders), 0.85);
    }

    document.querySelectorAll('.mode-glitch-label').forEach((label) => {
        const chars = Array.from(label.querySelectorAll('.glitch-char'));
        triggerGlitch(chars, 0.88);
    });

    setTimeout(runGlitchLoop, 130);
}

// --- CANVAS & DRAWING LOGIC ---
function initCanvas() {
    const rect = canvas.getBoundingClientRect();
    canvas.width = rect.width;
    canvas.height = rect.height;
    ctx.lineCap = 'round';
    ctx.lineWidth = 4;
    undoStack = [];
    saveState();
}

function saveState() {
    if (undoStack.length > 20) undoStack.shift();
    undoStack.push(canvas.toDataURL());
}

function undoLast(e) {
    if(e) e.stopPropagation();
    if (undoStack.length <= 1) return;
    undoStack.pop();
    const img = new Image();
    img.src = undoStack[undoStack.length - 1];
    img.onload = () => {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(img, 0, 0);
    };
    if (undoStack.length === 1) {
        hasInput = false;
        document.getElementById('placeholder-overlay').style.display = 'flex';
    }
}

function startStroke(e) {
    if (!hasInput) {
        hasInput = true;
        document.getElementById('placeholder-overlay').style.display = 'none';
    }
    isDrawing = true;
    const pos = getPos(e);
    ctx.beginPath();
    ctx.moveTo(pos.x, pos.y);
    ctx.strokeStyle = activeHex;
    ctx.shadowBlur = 8;
    ctx.shadowColor = activeHex;
    ctx.lineTo(pos.x, pos.y);
    ctx.stroke();
}

function drawing(e) {
    if (!isDrawing) return;
    const pos = getPos(e);
    ctx.strokeStyle = activeHex;
    ctx.shadowBlur = 8;
    ctx.shadowColor = activeHex;
    ctx.lineTo(pos.x, pos.y);
    ctx.stroke();
}

function stopStroke() {
    if(isDrawing) {
        isDrawing = false;
        saveState();
    }
}

function getPos(e) {
    const rect = canvas.getBoundingClientRect();
    const touch = e.touches && e.touches.length > 0 ? e.touches[0] : (e.changedTouches ? e.changedTouches[0] : e);
    return { x: touch.clientX - rect.left, y: touch.clientY - rect.top };
}

function activateShooter(color, hex, popId, e) {
    if(e) e.stopPropagation();
    currentColor = color; activeHex = hex;
    setGlobalCursor(hex);
    document.querySelectorAll('.pop-letter').forEach(p => p.classList.remove('active'));
    document.getElementById(popId).classList.add('active');

    const inputArea = document.getElementById('main-input');
    inputArea.style.borderColor = color;
    inputArea.style.boxShadow = `0 0 25px ${color}`;

    const undoBtn = document.getElementById('undo-btn');
    undoBtn.style.borderColor = color;
    undoBtn.style.color = color;
    undoBtn.style.textShadow = `0 0 8px ${color}`;

    const faqBtn = document.getElementById('faq-btn');
    faqBtn.style.borderColor = color;
    faqBtn.style.color = color;
    faqBtn.style.textShadow = `0 0 8px ${color}`;

    if (!hasInput) atomizeInput(color);
}

function setGlobalCursor(hex) {
    const encoded = encodeURIComponent(hex);
    const style = `url('data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="32" height="32"><path d="M16 8v16M8 16h16" stroke="${encoded}" stroke-width="2"/></svg>') 16 16, crosshair`;
    document.body.style.setProperty('cursor', style, 'important');
}

// --- SNAKE PIXEL ANIMATION ---
class NeuralSnake {
    constructor(id, color) {
        this.sector = document.getElementById(id);
        this.color = color; this.pixels = [];
        this.snake = [{x:1,y:1}, {x:1,y:0}]; this.dir = {x:1,y:0};
        this.init();
    }
    init() {
        for(let i=0; i<16; i++) {
            const p = document.createElement('div'); p.className = 'pixel';
            this.sector.appendChild(p); this.pixels.push(p);
        }
        setInterval(() => this.move(), 150);
    }
    move() {
        let head = {...this.snake[0]};
        if (Math.random() < 0.2) {
            const ds = [{x:1,y:0},{x:-1,y:0},{x:0,y:1},{x:0,y:-1}];
            this.dir = ds[Math.floor(Math.random()*4)];
        }
        head.x += this.dir.x; head.y += this.dir.y;
        if (head.x<0||head.x>3||head.y<0||head.y>3) {
            this.dir.x*=-1; this.dir.y*=-1;
            head.x = this.snake[0].x+this.dir.x; head.y = this.snake[0].y+this.dir.y;
        }
        this.snake.unshift(head); if (this.snake.length>4) this.snake.pop();
        this.draw();
    }
    draw() {
        this.pixels.forEach(p => p.style.backgroundColor = '#000');
        this.snake.forEach((s, i) => {
            const idx = s.y*4 + s.x;
            if (this.pixels[idx]) {
                this.pixels[idx].style.backgroundColor = this.color;
                this.pixels[idx].style.opacity = 1 - (i*0.2);
            }
        });
    }
}

function selectElement(el, e) {
    if(e) e.stopPropagation();
    document.querySelectorAll('.fake-input-area').forEach(p => p.classList.remove('selected'));
    el.classList.add('selected');
}

window.onload = () => {
    initCanvas();
    atomizeInput('var(--neon-red)');
    atomizeModeButtons();
    runGlitchLoop();
    new NeuralSnake('sector-v', '#bc13fe');
    new NeuralSnake('sector-m', '#00ff00');
    new NeuralSnake('sector-o', '#00f2ff');
    new NeuralSnake('sector-c', '#fefe00');
};

window.onresize = () => {
    initCanvas();
};

canvas.addEventListener('mousedown', startStroke);
canvas.addEventListener('mousemove', drawing);
window.addEventListener('mouseup', stopStroke);
canvas.addEventListener('touchstart', (e) => { e.preventDefault(); startStroke(e); }, {passive:false});
canvas.addEventListener('touchmove', (e) => { e.preventDefault(); drawing(e); }, {passive:false});
canvas.addEventListener('touchend', stopStroke);
</script>
</body>
</html>
