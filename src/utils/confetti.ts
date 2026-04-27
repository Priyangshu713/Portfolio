import confetti from 'canvas-confetti';

export const fireConfetti = (x?: number, y?: number) => {
    const count = 200;
    const defaults = {
        origin: {
            y: y !== undefined ? y : 0.7,
            x: x !== undefined ? x : 0.5
        }
    };

    function fire(particleRatio: number, opts: confetti.Options) {
        confetti({
            ...defaults,
            ...opts,
            particleCount: Math.floor(count * particleRatio)
        });
    }

    fire(0.25, {
        spread: 360,
        startVelocity: 55,
    });
    fire(0.2, {
        spread: 360,
    });
    fire(0.35, {
        spread: 360,
        decay: 0.91,
        scalar: 0.8
    });
    fire(0.1, {
        spread: 360,
        startVelocity: 25,
        decay: 0.92,
        scalar: 1.2
    });
    fire(0.1, {
        spread: 360,
        startVelocity: 45,
    });
};
