import { useEffect, useRef } from 'react';

export const useAudioAlert = (distances, isMuted) => {
    const audioCtxRef = useRef(null);
    const oscillatorRef = useRef(null);
    const intervalRef = useRef(null);
    
    // Calculate the absolute minimum distance of all four sides
    const getMinDistance = (dists) => {
        if (!dists) return 400;
        return Math.min(dists.front, dists.rear, dists.left, dists.right);
    };

    const lastDistanceRef = useRef(getMinDistance(distances));

    useEffect(() => {
        lastDistanceRef.current = getMinDistance(distances);
    }, [distances]);

    useEffect(() => {
        if (isMuted) {
            clearInterval(intervalRef.current);
            if (oscillatorRef.current) {
                try {
                    oscillatorRef.current.stop();
                    oscillatorRef.current.disconnect();
                } catch (e) {}
                oscillatorRef.current = null;
            }
            return;
        }

        // Initialize AudioContext purely dynamically
        if (!audioCtxRef.current) {
            audioCtxRef.current = new (window.AudioContext || window.webkitAudioContext)();
        }

        const beep = () => {
            const ctx = audioCtxRef.current;
            if (ctx.state === 'suspended') ctx.resume();

            const dist = lastDistanceRef.current;
            if (dist > 50) return; // No beep above 50cm

            // Play short 100ms Beep
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();

            osc.type = 'sine';
            osc.frequency.setValueAtTime(880, ctx.currentTime); // High pitch A5
            
            // Envelope (prevents clicking)
            gain.gain.setValueAtTime(0, ctx.currentTime);
            gain.gain.linearRampToValueAtTime(0.5, ctx.currentTime + 0.02);
            gain.gain.linearRampToValueAtTime(0, ctx.currentTime + 0.1); 

            osc.connect(gain);
            gain.connect(ctx.destination);

            osc.start();
            setTimeout(() => { osc.stop(); }, 150);
        };

        const updateInterval = () => {
            clearInterval(intervalRef.current);
            const dist = lastDistanceRef.current;
            
            // Continuous tone if less than 10cm
            if (dist < 10) {
                if (!oscillatorRef.current) {
                    const ctx = audioCtxRef.current;
                    oscillatorRef.current = ctx.createOscillator();
                    const gain = ctx.createGain();
                    
                    oscillatorRef.current.type = 'square';
                    oscillatorRef.current.frequency.setValueAtTime(880, ctx.currentTime);
                    gain.gain.value = 0.4;
                    
                    oscillatorRef.current.connect(gain);
                    gain.connect(ctx.destination);
                    oscillatorRef.current.start();
                }
                return;
            }

            // Stop continuous tone if back outside bounds
            if (dist >= 10 && oscillatorRef.current) {
                try {
                    oscillatorRef.current.stop();
                    oscillatorRef.current.disconnect();
                } catch (e) {}
                oscillatorRef.current = null;
            }

            if (dist > 50) return;

            // Calculate beep rate:
            const gap = Math.max(80, ((dist - 10) / 40) * 1000);
            
            intervalRef.current = setInterval(beep, gap);
        };

        updateInterval();

        return () => clearInterval(intervalRef.current);
    }, [distances, isMuted]); // Hook resets on changes
};
