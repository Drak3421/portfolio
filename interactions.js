// Global Interactions Engine - YOURWAY Studio
// Handles Custom Cursor, Spotlight Hover Cards, and Local Availability Clock Sync

(function() {
    // 1. Detect Touch Device to disable custom cursor on mobile/tablet
    const isTouchDevice = ('ontouchstart' in window) || (navigator.maxTouchPoints > 0) || (navigator.msMaxTouchPoints > 0);

    // 2. Inject CSS rules dynamically to keep HTML files clean
    const style = document.createElement('style');
    style.textContent = `
        /* Custom Cursor Styles */
        #custom-cursor-container {
            display: none;
        }
        @media (min-width: 1024px) {
            #custom-cursor-container {
                display: block;
            }
        }
        .cursor-ring {
            position: fixed;
            top: 0;
            left: 0;
            width: 32px;
            height: 32px;
            border: 1.5px solid #ffe088;
            border-radius: 50%;
            pointer-events: none;
            z-index: 99999;
            transform: translate(-50%, -50%);
            transition: width 0.3s cubic-bezier(0.25, 1, 0.5, 1), 
                        height 0.3s cubic-bezier(0.25, 1, 0.5, 1), 
                        background-color 0.3s ease, 
                        border-color 0.3s ease;
            mix-blend-mode: difference;
            will-change: transform;
        }
        .cursor-dot {
            position: fixed;
            top: 0;
            left: 0;
            width: 6px;
            height: 6px;
            background-color: #ffe088;
            border-radius: 50%;
            pointer-events: none;
            z-index: 99999;
            transform: translate(-50%, -50%);
            transition: transform 0.2s ease;
            will-change: transform;
        }
        
        /* Cursor Hovering States */
        body.cursor-hovering .cursor-ring {
            width: 52px;
            height: 52px;
            background-color: rgba(254, 214, 91, 0.15);
            border-color: #fed65b;
        }
        body.cursor-hovering .cursor-dot {
            transform: translate(-50%, -50%) scale(1.5);
            background-color: #fed65b;
        }
        
        /* Spotlight Card Interactive Hover Effect */
        .spotlight-card {
            position: relative;
            overflow: hidden;
        }
        .spotlight-card::before {
            content: '';
            position: absolute;
            inset: 0;
            background: radial-gradient(
                450px circle at var(--mouse-x, 0px) var(--mouse-y, 0px),
                rgba(254, 214, 91, 0.08),
                transparent 80%
            );
            z-index: 1;
            pointer-events: none;
            opacity: 0;
            transition: opacity 0.5s ease;
        }
        .dark .spotlight-card::before {
            background: radial-gradient(
                450px circle at var(--mouse-x, 0px) var(--mouse-y, 0px),
                rgba(254, 214, 91, 0.14),
                transparent 80%
            );
        }
        .spotlight-card:hover::before {
            opacity: 1;
        }
        
        /* Soft Glow borders for cards */
        .spotlight-card::after {
            content: '';
            position: absolute;
            inset: 0;
            border-radius: inherit;
            border: 1px solid transparent;
            background: radial-gradient(
                200px circle at var(--mouse-x, 0px) var(--mouse-y, 0px),
                rgba(254, 214, 91, 0.4),
                transparent 60%
            ) border-box;
            -webkit-mask: linear-gradient(#fff 0 0) padding-box, linear-gradient(#fff 0 0);
            -webkit-mask-composite: xor;
            mask-composite: exclude;
            z-index: 2;
            pointer-events: none;
            opacity: 0;
            transition: opacity 0.5s ease;
        }
        .spotlight-card:hover::after {
            opacity: 1;
        }

        /* Pulsing dot animation for Availability */
        .avail-pulse {
            display: inline-block;
            width: 8px;
            height: 8px;
            background-color: #22c55e;
            border-radius: 50%;
            margin-right: 8px;
            box-shadow: 0 0 0 0 rgba(34, 197, 94, 0.7);
            animation: pulse-green 2s infinite;
            vertical-align: middle;
        }
        @keyframes pulse-green {
            0% {
                transform: scale(0.95);
                box-shadow: 0 0 0 0 rgba(34, 197, 94, 0.7);
            }
            70% {
                transform: scale(1);
                box-shadow: 0 0 0 6px rgba(34, 197, 94, 0);
            }
            100% {
                transform: scale(0.95);
                box-shadow: 0 0 0 0 rgba(34, 197, 94, 0);
            }
        }
    `;
    document.head.appendChild(style);

    // 3. Initialize Interactive elements
    document.addEventListener('DOMContentLoaded', () => {
        setupCustomCursor();
        setupSpotlightCards();
        setupAvailabilityClock();
    });

    // --- Custom Cursor Implementation ---
    function setupCustomCursor() {
        if (isTouchDevice) return; // Disable cursor on mobile

        // Inject Cursor DOM elements
        const container = document.createElement('div');
        container.id = 'custom-cursor-container';
        
        const ring = document.createElement('div');
        ring.className = 'cursor-ring';
        
        const dot = document.createElement('div');
        dot.className = 'cursor-dot';

        container.appendChild(ring);
        container.appendChild(dot);
        document.body.appendChild(container);

        let mouseX = window.innerWidth / 2;
        let mouseY = window.innerHeight / 2;
        let ringX = mouseX;
        let ringY = mouseY;
        let dotX = mouseX;
        let dotY = mouseY;

        // Mousemove coordinate tracking
        document.addEventListener('mousemove', (e) => {
            mouseX = e.clientX;
            mouseY = e.clientY;
        });

        // Frame rendering with interpolation (lerp) for trailing organic movement
        function renderCursor() {
            // Lerp calculations
            ringX += (mouseX - ringX) * 0.15; // trailing factor
            ringY += (mouseY - ringY) * 0.15;
            
            dotX += (mouseX - dotX) * 0.75; // snapping factor
            dotY += (mouseY - dotY) * 0.75;

            ring.style.transform = `translate3d(${ringX}px, ${ringY}px, 0) translate(-50%, -50%)`;
            dot.style.transform = `translate3d(${dotX}px, ${dotY}px, 0) translate(-50%, -50%)`;

            requestAnimationFrame(renderCursor);
        }
        requestAnimationFrame(renderCursor);

        // Hover listeners for custom states
        const hoverTargets = 'a, button, input, textarea, select, .project-card, [role="button"], .filter-btn';
        
        document.addEventListener('mouseover', (e) => {
            if (e.target.closest(hoverTargets)) {
                document.body.classList.add('cursor-hovering');
            }
        });

        document.addEventListener('mouseout', (e) => {
            if (e.target.closest(hoverTargets)) {
                // Check if we exited to another target element
                if (!e.relatedTarget || !e.relatedTarget.closest(hoverTargets)) {
                    document.body.classList.remove('cursor-hovering');
                }
            }
        });
    }

    // --- Spotlight Card Mouse Tracking ---
    function setupSpotlightCards() {
        const cards = document.querySelectorAll('.spotlight-card');
        
        cards.forEach(card => {
            card.addEventListener('mousemove', (e) => {
                const rect = card.getBoundingClientRect();
                const x = e.clientX - rect.left; // x coordinate relative to card
                const y = e.clientY - rect.top;  // y coordinate relative to card
                
                card.style.setProperty('--mouse-x', `${x}px`);
                card.style.setProperty('--mouse-y', `${y}px`);
            });
        });
    }

    // --- Time Zone Clock & Live Availability Sync ---
    function setupAvailabilityClock() {
        // Look for availability node
        const clocks = document.querySelectorAll('.availability-clock');
        if (clocks.length === 0) return;

        function updateClock() {
            // Display Indian Standard Time (IST - UTC+5:30)
            const options = {
                timeZone: 'Asia/Kolkata',
                hour: '2-digit',
                minute: '2-digit',
                second: '2-digit',
                hour12: true
            };
            const formatter = new Intl.DateTimeFormat('en-US', options);
            const timeString = formatter.format(new Date());
            
            clocks.forEach(clock => {
                clock.innerHTML = `<span class="avail-pulse"></span>AVAILABLE FOR PROJECTS <span class="mx-2 opacity-40">|</span> ${timeString} IST`;
            });
        }

        setInterval(updateClock, 1000);
        updateClock();
    }

})();
