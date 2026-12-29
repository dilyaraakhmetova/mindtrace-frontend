import { useEffect, useRef } from 'react';
import type { Dashboard } from '../../shared/types/workspace';

const ticks = [100, 75, 50, 25, 0];

export default function RoundScoreChart({ rounds }: { rounds: Dashboard['rounds'] }) {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    useEffect(() => {
        const canvas = canvasRef.current;
        const ctx = canvas?.getContext('2d');
        if (!canvas || !ctx) return;

        const draw = () => {
            const width = canvas.clientWidth;
            const height = canvas.clientHeight;
            const scale = window.devicePixelRatio || 1;
            canvas.width = width * scale;
            canvas.height = height * scale;
            ctx.scale(scale, scale);
            const top = 14;
            const bottom = height - 34;
            const x = (index: number) => 16 + index * (width - 36) / Math.max(1, rounds.length - 1);
            const y = (score: number) => bottom - score / 100 * (bottom - top);
            ctx.setLineDash([4, 4]);
            ctx.strokeStyle = '#9ca3af';
            for (const tick of ticks) {
                ctx.beginPath();
                ctx.moveTo(x(0), y(tick));
                ctx.lineTo(x(Math.max(0, rounds.length - 1)), y(tick));
                ctx.stroke();
            }
            ctx.setLineDash([]);
            ctx.beginPath();
            ctx.lineWidth = 3;
            ctx.strokeStyle = '#0c8874';
            let connected = false;
            rounds.forEach(({ score }, index) => {
                if (score === null) {
                    connected = false;
                    return;
                }
                if (connected) ctx.lineTo(x(index), y(score));
                else ctx.moveTo(x(index), y(score));
                connected = true;
            });
            ctx.stroke();
            ctx.fillStyle = '#0c8874';
            rounds.forEach(({ score }, index) => {
                if (score === null) return;
                ctx.beginPath();
                ctx.arc(x(index), y(score), 4, 0, Math.PI * 2);
                ctx.fill();
            });
        };

        const observer = new ResizeObserver(draw);
        observer.observe(canvas);
        draw();
        return () => observer.disconnect();
    }, [rounds]);

    const values = rounds.map(({ round, score }) => `${round}: ${score ?? 'not recorded'}`).join(', ');
    return <div className="round-chart">
        <canvas ref={canvasRef} role="img" aria-label={`Recorded scores by round. ${values}`} title={values}/>
        <div className="round-chart-axis" aria-hidden="true">{ticks.map(tick => <span key={tick}>{tick}</span>)}</div>
        <div className="round-chart-labels" aria-hidden="true">{rounds.map(({ round }) => <span key={round}>{round}</span>)}</div>
    </div>;
}
