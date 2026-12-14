const button = document.querySelector("#trigger");
const snow = document.querySelector("#snow");
const powder = document.querySelector("#powder");

// The ridge drops 245 units over 655 units across.
// Using that same angle keeps the moving snow on the mountain.
const slope = 245 / 655;
const duration = 3000;

button.addEventListener("click", () => {
    button.disabled = true;
    const start = performance.now();
    const flakes = [];

    // Give each snowball its own launch time, jump height, and size.
    for (let i = 0; i < 22; i++) {
        const ball = document.createElementNS(
            "http://www.w3.org/2000/svg", "circle"
        );

        ball.setAttribute("r", 2 + Math.random() * 5);
        ball.setAttribute("opacity", 0);
        powder.appendChild(ball);

        flakes.push({
            ball: ball,
            launch: 0.08 + (i / 22) * 0.62,
            airtime: 0.12 + Math.random() * 0.08,
            height: 12 + Math.random() * 32,
            distance: 45 + Math.random() * 75
        });
    }

    function draw(now) {
        // Progress runs from 0 to 1. Squaring it makes the slide accelerate.
        const progress = Math.min((now - start) / duration, 1);
        const x = 555 * progress * progress;
        const y = x * slope;
        const fade = Math.min(1, (1 - progress) / 0.16);

        // The snowcap spreads into a wider plume as it picks up speed.
        snow.setAttribute(
            "transform",
            `translate(${x} ${y}) scale(${1 + progress * 0.6} ${1 + progress * 0.3})`
        );
        snow.setAttribute("opacity", fade);

        for (const flake of flakes) {
            const jump = (progress - flake.launch) / flake.airtime;

            if (jump < 0 || jump > 1) {
                flake.ball.setAttribute("opacity", 0);
                continue;
            }

            // Launch from the front of the plume, not from the mountaintop.
            const launchX = 555 * flake.launch ** 2 + 65;
            const ballX = launchX + flake.distance * jump;

            // This arc is zero at takeoff and landing, highest halfway through.
            const arc = 4 * flake.height * jump * (1 - jump);
            flake.ball.setAttribute("cx", ballX);
            flake.ball.setAttribute("cy", ballX * slope - 8 - arc);
            flake.ball.setAttribute("opacity", (1 - jump * jump) * fade);
        }

        if (progress < 1) {
            requestAnimationFrame(draw);
        } else {
            // Reset while invisible, then fade fresh snow onto the peak.
            powder.replaceChildren();
            snow.removeAttribute("transform");
            snow.setAttribute("opacity", 1);

            const refill = snow.animate(
                [{ opacity: 0 }, { opacity: 1 }],
                { duration: 450, easing: "ease-out" }
            );

            refill.onfinish = () => {
                button.disabled = false;
            };
        }
    }

    requestAnimationFrame(draw);
});