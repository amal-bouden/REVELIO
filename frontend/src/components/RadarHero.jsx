import React from 'react';
import { motion } from 'framer-motion';
import { useAdvisorLogic } from '../hooks/useAdvisorLogic';

export const RadarHero = ({ distances }) => {
    
    // Use shared advisor logic to sync colors and behavior
    const { isParked } = useAdvisorLogic(distances);
    
    const getColor = (dist) => {
        if (isParked) return '#00FF66'; // Success Green
        if (dist < 30) return '#FF004C'; // Critical
        if (dist <= 100) return '#FFD700'; // Warning
        return '#00F2FF'; // Safe
    };

    const getPulse = (dist) => dist < 30 ? 0.3 : (dist <= 100 ? 0.8 : 2);

    // Physics Engine for the Car Hologram
    const getPhysics = () => {
        let x = 0; let y = 0; let rotate = 0;
        if (!distances) return { x, y, rotate };

        // Lateral Sway: Push away from tight side sensors
        if (distances.left < 80) x += (80 - distances.left) * 0.8;
        if (distances.right < 80) x -= (80 - distances.right) * 0.8;

        // Longitudinal Braking: Push away from tight front/rear sensors
        if (distances.front < 80) y += (80 - distances.front) * 0.8;
        if (distances.rear < 80) y -= (80 - distances.rear) * 0.8;

        // Yaw Rotation maps to lateral sway
        rotate = x * 0.3;

        // SETTLE PHYSICS: If parked, transition to center
        if (isParked) {
             x = 0; y = 0; rotate = 0;
        }

        // Clamp physical momentum so it doesn't fly out of the canvas
        const clamp = (val, max) => Math.max(-max, Math.min(max, val));
        
        return { 
            x: clamp(x, 40), 
            y: clamp(y, 40), 
            rotate: clamp(rotate, 15) 
        };
    };

    const physics = getPhysics();

    const ActiveObstacle = ({ direction, distance }) => {
        if (distance > 100) return null; // Wall hasn't physically materialized yet
        
        const opacity = Math.min(1, Math.max(0.2, 1 - (distance / 80)));
        const color = isParked ? '#00FF66' : '#FF004C';
        let config = { x: 0, y: 0, w: 0, h: 0 };

        // Car bounds: X(160 to 240), Y(200 to 400). Mathematical scale = 1.5x pixel ratio
        switch(direction) {
            case 'front':
                config = { x: 120, y: 200 - (distance * 1.5), w: 160, h: 6 }; break;
            case 'rear':
                config = { x: 120, y: 400 + (distance * 1.5), w: 160, h: 6 }; break;
            case 'left':
                config = { x: 160 - (distance * 1.5), y: 200, w: 6, h: 200 }; break;
            case 'right':
                config = { x: 240 + (distance * 1.5), y: 200, w: 6, h: 200 }; break;
            default: break;
        }

        return (
            <motion.rect 
                x={config.x} y={config.y} width={config.w} height={config.h}
                fill={color}
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: opacity, scale: 1 }}
                transition={{ type: 'spring', stiffness: 150 }}
                style={{ filter: `drop-shadow(0 0 15px ${color})` }}
            />
        );
    };

    const QuadArc = ({ direction, val, arcD, rippleD, originX, originY, textX, textY }) => {
        const color = getColor(val);
        const pulse = getPulse(val);
        
        return (
            <g>
                <motion.path 
                    d={rippleD} fill="none" strokeWidth="2" stroke="white" strokeDasharray="5,10" strokeLinecap="round"
                    animate={{ scale: [1, 1.25], opacity: [0.6, 0] }}
                    transition={{ duration: pulse, repeat: Infinity, ease: "linear" }}
                    style={{ originX: `${originX}px`, originY: `${originY}px` }} 
                />
                
                <motion.path 
                    d={arcD} fill="none" strokeWidth="8" strokeLinecap="round"
                    animate={{ stroke: color }}
                    style={{ filter: `drop-shadow(0 0 15px ${color})`, opacity: val < 150 ? 1 : 0.15 }}
                    transition={{ duration: 0.4, ease: "easeInOut" }}
                />

                <motion.text 
                    x={textX} y={textY} 
                    textAnchor="middle" 
                    fill="white" 
                    fontSize="24" 
                    fontWeight="900" 
                    fontFamily="Orbitron"
                    animate={{ fill: color }}
                    style={{ textShadow: `0 0 10px ${color}` }}
                >
                    {Math.round(val)}<tspan fontSize="12" fill="white">cm</tspan>
                </motion.text>
            </g>
        );
    };

    return (
        <div className="glass-panel radar-hero">
            
            <svg viewBox="0 0 400 600" style={{ width: '100%', maxHeight: '550px', overflow: 'visible' }}>
                
                {/* Physical Hologram Car */}
                <motion.g 
                    animate={{ x: physics.x, y: physics.y, rotate: physics.rotate }}
                    transition={{ type: 'spring', stiffness: 80, damping: 25 }}
                    style={{ originX: '200px', originY: '300px' }}
                >
                    <g transform="translate(160, 200)">
                        {/* Shadow to enhance 3D float */}
                        <path d="M 10, -10 L 70, -10 C 80, -10 90, 0 90, 10 L 90, 190 C 90, 200 80, 210 70, 210 L 10, 210 C 0, 210 -10, 200 -10, 190 L -10, 10 C -10, 0 0, -10 10, -10 Z" 
                              fill="rgba(0,0,0,0.5)" filter="blur(10px)" />
                              
                        <path d="M 20, 0 L 60, 0 C 70, 0 80, 10 80, 20 L 80, 180 C 80, 190 70, 200 60, 200 L 20, 200 C 10, 200 0, 190 0, 180 L 0, 20 C 0, 10 10, 0 20, 0 Z" 
                              fill="rgba(255,255,255,0.03)" stroke="rgba(255,255,255,0.2)" strokeWidth="1.5" />
                        <path d="M 10, 60 L 70, 60 L 60, 90 L 20, 90 Z" fill="rgba(0,242,255,0.1)" stroke="rgba(255,255,255,0.4)" strokeWidth="1" />
                        <path d="M 15, 160 L 65, 160 L 60, 140 L 20, 140 Z" fill="rgba(0,242,255,0.1)" stroke="rgba(255,255,255,0.4)" strokeWidth="1" />
                        <line x1="40" y1="10" x2="40" y2="190" stroke="rgba(255,255,255,0.1)" strokeDasharray="4" />
                    </g>
                </motion.g>

                {/* Active Obstacle Geometries */}
                <ActiveObstacle direction="front" distance={distances.front} />
                <ActiveObstacle direction="rear" distance={distances.rear} />
                <ActiveObstacle direction="left" distance={distances.left} />
                <ActiveObstacle direction="right" distance={distances.right} />

                {/* FRONT ARC */}
                <QuadArc 
                    direction="front" val={distances.front} 
                    arcD="M 50, 150 Q 200, -20 350, 150" 
                    rippleD="M 50, 150 Q 200, 50 350, 150"
                    originX={200} originY={200} textX={200} textY={80} 
                />

                {/* REAR ARC */}
                <QuadArc 
                    direction="rear" val={distances.rear} 
                    arcD="M 50, 450 Q 200, 620 350, 450" 
                    rippleD="M 50, 450 Q 200, 550 350, 450"
                    originX={200} originY={400} textX={200} textY={540} 
                />

                {/* LEFT ARC */}
                <QuadArc 
                    direction="left" val={distances.left} 
                    arcD="M 120, 200 Q -50, 300 120, 400" 
                    rippleD="M 120, 200 Q 20, 300 120, 400"
                    originX={160} originY={300} textX={60} textY={310} 
                />

                {/* RIGHT ARC */}
                <QuadArc 
                    direction="right" val={distances.right} 
                    arcD="M 280, 200 Q 450, 300 280, 400" 
                    rippleD="M 280, 200 Q 380, 300 280, 400"
                    originX={240} originY={300} textX={340} textY={310} 
                />

            </svg>
        </div>
    );
};
