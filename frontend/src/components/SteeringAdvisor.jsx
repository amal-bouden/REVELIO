import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAdvisorLogic } from '../hooks/useAdvisorLogic';

export const SteeringAdvisor = ({ distances, isMuted }) => {
    const { msg, rotate, color, scale } = useAdvisorLogic(distances);
    
    // Voice Command TTS Engine
    React.useEffect(() => {
        // Less Distracting Logic: Only speak on critical emergencies or parking success. 
        // Ignore minor corrections ("EASE LEFT" / "EASE RIGHT") or "SYSTEMS NOMINAL".
        const silentAlerts = ['SYSTEMS NOMINAL', 'EASE LEFT', 'EASE RIGHT'];
        
        if (isMuted || silentAlerts.includes(msg)) return;
        
        // Cancel any currently speaking alerts so immediate danger interrupts safely
        window.speechSynthesis.cancel();
        
        // Make the voice smoother and less robotic/loud
        const phrase = msg === 'PARKING SECURED' ? 'Parking secured successfully, well done.' : msg;
        const utterance = new SpeechSynthesisUtterance(phrase);
        utterance.rate = 1.1; // Smooth but clear
        utterance.pitch = 1.0;
        utterance.volume = 0.7; // Lowered volume so it doesn't distract the driver
        
        // Fallback to a better sounding voice if available
        const voices = window.speechSynthesis.getVoices();
        const priorityVoice = voices.find(v => v.name.includes('Google') || v.name.includes('Samantha'));
        if (priorityVoice) utterance.voice = priorityVoice;

        window.speechSynthesis.speak(utterance);
        
    }, [msg, isMuted]);

    // Pulse animation applied only when active/danger
    const isCrisis = msg === 'HARD BRAKE' || msg === 'BRACE IMPACT';

    return (
        <div className="glass-panel alert-log-container" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
            <h3 style={{ fontSize: '0.8rem', color: '#fff', letterSpacing: '0.15em', textTransform: 'uppercase', marginBottom: '0.5rem', width: '100%', textAlign: 'left' }}>
                AI Driving Advisor
            </h3>

            <motion.div 
                animate={{ scale: isCrisis ? [1, 1.05, 1] : scale }}
                transition={{ duration: isCrisis ? 0.3 : 0.6, repeat: isCrisis ? Infinity : 0 }}
                style={{ position: 'relative', width: '120px', height: '120px' }}
            >
                <svg viewBox="0 0 100 100" width="120" height="120">
                    <motion.g 
                        animate={{ rotate, stroke: color }} 
                        transition={{ type: 'spring', stiffness: 120, damping: 15 }}
                        style={{ originX: '50px', originY: '50px' }}
                    >
                        {/* Outer Wheel Rim */}
                        <circle cx="50" cy="50" r="42" fill="rgba(0,0,0,0.4)" strokeWidth="6" />
                        
                        {/* Wheel Grips / Inner Hub */}
                        <path d="M 10,50 L 90,50" strokeWidth="4" strokeLinecap="round" />
                        <path d="M 50,50 L 50,85" strokeWidth="4" strokeLinecap="round" />
                        <circle cx="50" cy="50" r="10" fill={color} />
                    </motion.g>
                </svg>
            </motion.div>

            <AnimatePresence mode="wait">
                <motion.div
                    key={msg}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    transition={{ duration: 0.2 }}
                    style={{
                        marginTop: '1rem',
                        fontSize: '1.2rem',
                        fontWeight: '900',
                        fontFamily: 'Orbitron',
                        color: color,
                        textShadow: `0 0 10px ${color}`,
                        letterSpacing: '0.1em'
                    }}
                >
                    {msg}
                </motion.div>
            </AnimatePresence>
        </div>
    );
};
