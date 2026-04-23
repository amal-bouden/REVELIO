import { useMemo } from 'react';

export const useAdvisorLogic = (distances) => {
    return useMemo(() => {
        if (!distances) return { msg: 'SYSTEMS NOMINAL', rotate: 0, color: 'rgba(0, 242, 255, 0.4)', scale: 1, isParked: false };
        
        const { front, rear, left, right } = distances;

        // Smart Parking Detection (Parallel Parked successfully)
        const isHuggingRightCurb = right > 15 && right < 50 && left > 60;
        const isHuggingLeftCurb = left > 15 && left < 50 && right > 60;
        
        if (front > 20 && front < 80 && rear > 20 && rear < 80 && (isHuggingRightCurb || isHuggingLeftCurb)) {
            return { msg: 'PARKING SECURED', rotate: 0, color: '#00FF66', scale: 1, isParked: true };
        }

        // Fatal Pinch
        if (front < 40 && rear < 40 && left < 40 && right < 40) {
            return { msg: 'BRACE IMPACT', rotate: 0, color: '#FF004C', scale: 1.1, isParked: false };
        }

        // Rear Evasion
        if (rear < 30) {
            if (front > 80) return { msg: 'ACCELERATE', rotate: 0, color: '#FFD700', scale: 1.05, isParked: false };
            return { msg: 'BRACE IMPACT', rotate: 0, color: '#FF004C', scale: 1.1, isParked: false };
        }

        // Front Evasion
        if (front < 30) {
            if (left > 80 && right < 80) return { msg: 'SWERVE LEFT', rotate: -90, color: '#00F2FF', scale: 1.1, isParked: false };
            if (right > 80 && left < 80) return { msg: 'SWERVE RIGHT', rotate: 90, color: '#00F2FF', scale: 1.1, isParked: false };
            if (right > 80 && left > 80) return { msg: 'SWERVE RIGHT', rotate: 90, color: '#00F2FF', scale: 1.1, isParked: false };
            
            return { msg: 'HARD BRAKE', rotate: 0, color: '#FF004C', scale: 1.1, isParked: false };
        }

        // Pinch
        if (left < 30 && right > 50) return { msg: 'EASE RIGHT', rotate: 30, color: '#FFD700', scale: 1.05, isParked: false };
        if (right < 30 && left > 50) return { msg: 'EASE LEFT', rotate: -30, color: '#FFD700', scale: 1.05, isParked: false };

        return { msg: 'SYSTEMS NOMINAL', rotate: 0, color: 'rgba(0, 242, 255, 0.2)', scale: 1, isParked: false };

    }, [distances]);
};
