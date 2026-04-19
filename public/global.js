(function() {
    document.addEventListener('DOMContentLoaded', () => {
        // Inject background container
        const bgContainer = document.createElement('div');
        bgContainer.id = 'nexus-bg-container';
        document.body.prepend(bgContainer);

        const shapes = [];
        const numShapes = 20;
        const types = ['circle', 'plus', 'diamond'];

        for (let i = 0; i < numShapes; i++) {
            const type = types[Math.floor(Math.random() * types.length)];
            let size;
            if (type === 'circle') size = Math.random() * 120 + 60; // 60-180px
            else if (type === 'diamond') size = Math.random() * 25 + 30; // 30-55px
            else size = Math.random() * 10 + 12; // 12-22px (plus)
            
            const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
            svg.setAttribute('class', 'floating-shape');
            svg.style.width = size + 'px';
            svg.style.height = size + 'px';
            svg.style.left = Math.random() * 100 + '%';
            svg.style.top = Math.random() * 100 + '%';
            
            const animType = Math.floor(Math.random() * 4) + 1;
            const duration = Math.random() * 12 + 12; // 12-24s
            svg.style.animation = `float${animType} ${duration}s infinite ease-in-out`;

            if (type === 'circle') {
                const circle = document.createElementNS("http://www.w3.org/2000/svg", "circle");
                circle.setAttribute('cx', size / 2);
                circle.setAttribute('cy', size / 2);
                circle.setAttribute('r', (size / 2) - 2);
                circle.setAttribute('stroke-width', '1.5');
                svg.appendChild(circle);
            } else if (type === 'plus') {
                const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
                const mid = size / 2;
                path.setAttribute('d', `M${mid},0 L${mid},${size} M0,${mid} L${size},${mid}`);
                path.setAttribute('stroke-width', '1.5');
                svg.appendChild(path);
            } else if (type === 'diamond') {
                const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
                const mid = size / 2;
                path.setAttribute('d', `M${mid},0 L${size},${mid} L${mid},${size} L0,${mid} Z`);
                path.setAttribute('stroke-width', '1.5');
                svg.appendChild(path);
            }

            bgContainer.appendChild(svg);
            shapes.push({
                el: svg,
                x: parseFloat(svg.style.left),
                y: parseFloat(svg.style.top)
            });
        }

        // Phase 1 - Login Page Specifics
        const isLogin = window.location.pathname === '/' || window.location.pathname.endsWith('index.html');
        if (isLogin) {
            document.body.classList.add('login-page');
            const brandHeader = document.querySelector('.text-center.mb-8');
            if (brandHeader) {
                // Add status orbital
                const subtitle = brandHeader.querySelector('p');
                if (subtitle) {
                    const orbital = document.createElement('span');
                    orbital.className = 'status-orbital';
                    subtitle.prepend(orbital);
                }

                const divider = document.createElement('div');
                divider.className = 'brand-divider';
                brandHeader.appendChild(divider);
            }
        }

        // Mouse Repel
        window.addEventListener('mousemove', (e) => {
            const mouseX = e.clientX;
            const mouseY = e.clientY;

            shapes.forEach(shape => {
                const rect = shape.el.getBoundingClientRect();
                const shapeX = rect.left + rect.width / 2;
                const shapeY = rect.top + rect.height / 2;

                const dx = shapeX - mouseX;
                const dy = shapeY - mouseY;
                const dist = Math.sqrt(dx * dx + dy * dy);

                if (dist < 180) {
                    const force = (180 - dist) / 180 * 65;
                    const angle = Math.atan2(dy, dx);
                    const moveX = Math.cos(angle) * force;
                    const moveY = Math.sin(angle) * force;
                    shape.el.style.transform = `translate(${moveX}px, ${moveY}px)`;
                } else {
                    shape.el.style.transform = `translate(0px, 0px)`;
                }
            });
        });
    });
})();
