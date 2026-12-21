<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <title>IOIO.IO | Safe-Zone Overdrive</title>
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <style>
        :root {
            --red: #ff0033; --green: #00ff66; --gold: #ff0033; --white: #fff; --bulb-glow: #ff4d6d;
        }
        body {
            background: radial-gradient(circle at center, #1b021a 0%, #08000d 100%);
            margin: 0; min-height: 100vh;
            display: flex; justify-content: center; align-items: center;
            overflow-x: hidden; text-transform: uppercase; font-family: 'Arial Black', sans-serif;
            padding: 20px;
            box-sizing: border-box;
            user-select: none;
            -webkit-user-select: none;
        }

        /* STAGE LIGHTING GLOW FRAME */
        .stage-frame {
            position: relative;
            padding: 40px 50px 60px 50px;
            background: rgba(10, 2, 18, 0.85);
            border: 4px solid var(--red);
            border-radius: 24px;
            box-shadow: 
                0 0 50px rgba(255, 0, 51, 0.3),
                inset 0 0 30px rgba(255, 0, 51, 0.2);
            max-width: 100%;
            box-sizing: border-box;
            display: flex;
            justify-content: center;
            align-items: center;
            overflow: hidden;
        }

        h1 {
            font-size: clamp(1.5rem, 5vw, 4.5rem);
            display: flex; flex-wrap: wrap; justify-content: center; align-items: baseline;
            perspective: 1000px;
            width: 100%; text-align: center;
            position: relative; z-index: 1;
            margin: 0;
            gap: 4px;
            padding-bottom: 45px;
        }

        /* GAME SHOW LIGHT BULB LETTER STYLING */
        .char {
            color: #2b000a;
            display: inline-block;
            transition: all 0.04s;
            position: relative;
            /* Marquee Light Bulb Border & Multi-Layer Glow */
            -webkit-text-stroke: 2.5px var(--red);
            text-shadow: 
                0 0 2px var(--white),
                0 0 6px var(--bulb-glow),
                0 0 12px var(--red),
                0 0 22px var(--red),
                inset 0 0 8px var(--white);
        }

        /* DECORATIVE CHASE LIGHT CONTAINER */
        #start-btn {
            background: linear-gradient(135deg, #1f0412 0%, #3a0822 100%); 
            border: 2px solid var(--red);
            color: var(--white); font-family: 'Arial Black', sans-serif;
            padding: 6px 12px; cursor: default;
            width: 85%; max-width: 260px;
            position: absolute; bottom: 0; left: 50%; transform: translateX(-50%);
            display: flex; align-items: center; justify-content: center; gap: 6px;
            box-shadow: 0 0 15px rgba(255, 0, 51, 0.5), inset 0 0 8px rgba(255, 0, 51, 0.3);
            border-radius: 8px;
            box-sizing: border-box;
            pointer-events: none; 
        }
        
        #start-btn svg { 
            width: clamp(12px, 2.5vw, 16px); 
            height: clamp(12px, 2.5vw, 16px); 
            fill: #33000f; /* Dim state */
            opacity: 0.3;
            filter: none;
            transition: fill 0.15s, opacity 0.15s, filter 0.15s;
        }
        
        #start-btn svg.active {
            fill: var(--red);
            opacity: 1;
            filter: drop-shadow(0 0 8px var(--red)) drop-shadow(0 0 2px var(--white));
        }

        /* BOTTOM-LEFT CORNER-MOUNTED ARCADE TAB */
        .visit-tab {
            position: absolute;
            bottom: 0;
            left: 0;
            background: linear-gradient(135deg, #ff0033 0%, #2b0314 100%);
            color: var(--white);
            text-decoration: none;
            font-family: 'Arial Black', sans-serif;
            font-size: 0.68rem;
            letter-spacing: 0.1em;
            padding: 7px 22px 6px 18px;
            border-top: 2px solid var(--red);
            border-right: 2px solid var(--red);
            border-top-right-radius: 16px;
            box-shadow: 4px -4px 18px rgba(255, 0, 51, 0.45);
            display: inline-flex;
            align-items: center;
            gap: 5px;
            z-index: 3;
            transition: padding 0.15s ease, box-shadow 0.15s ease, filter 0.15s ease;
        }
        .visit-tab:hover {
            padding: 8px 26px 7px 22px;
            box-shadow: 4px -4px 26px rgba(255, 0, 51, 0.85);
            filter: brightness(1.15);
        }
        .visit-tab:focus-visible {
            outline: 2px solid var(--white);
            outline-offset: -3px;
        }

        @media (max-width: 650px) {
            .stage-frame {
                padding: 30px 15px 50px 15px;
            }
            .visit-tab {
                font-size: 0.56rem;
                padding: 5px 15px 4px 12px;
            }
        }
    </style>
</head>
<body>

<div class="stage-frame">
    <h1 id="stage">
        <span class="char">I</span><span class="char">O</span><span class="char">I</span><span class="char">I</span><span class="char">.</span><span class="char">I</span><span class="char">O</span>
        
        <div id="start-btn">
            <svg class="btn-star" viewBox="0 0 24 24"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/></svg>
            <svg class="btn-star" viewBox="0 0 24 24"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/></svg>
            <svg class="btn-star" viewBox="0 0 24 24"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/></svg>
            <svg class="btn-star" viewBox="0 0 24 24"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/></svg>
            <svg class="btn-star" viewBox="0 0 24 24"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/></svg>
        </div>
    </h1>

    <a
        class="visit-tab"
        href="https://national-gambling-app.onrender.com/"
        target="_blank"
        rel="noopener noreferrer"
    >
        Visit Site ↗
    </a>
</div>

<script>
const btnStars = document.querySelectorAll('.btn-star');
let activeStarIndex = 0;

setInterval(() => {
    if (btnStars.length > 0) {
        btnStars.forEach((star, index) => {
            if (index === activeStarIndex) {
                star.classList.add('active');
            } else {
                star.classList.remove('active');
            }
        });
        activeStarIndex = (activeStarIndex + 1) % btnStars.length;
    }
}, 150);
</script>
</body>
</html>
