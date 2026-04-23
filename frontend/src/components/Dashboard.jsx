import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { useTelemetry } from '../hooks/useTelemetry';
import { useAudioAlert } from '../hooks/useAudioAlert';
import { ConnectionStatus } from './ConnectionStatus';
import { RadarHero } from './RadarHero';
import { TelemetrySidebar } from './Sidebar';
import { AlertLog } from './AlertLog';
import { SteeringAdvisor } from './SteeringAdvisor';

export const Dashboard = ({ token, onLogout }) => {
    // distances is now an object {front, rear, left, right}
    const { distances, status } = useTelemetry('ws://localhost:8080/ws/telemetry', token);
    const [isMuted, setIsMuted] = useState(true);

    useAudioAlert(distances, isMuted);

    // Global danger pulse if ANY sensor crosses < 30
    const isCritical = Object.values(distances).some(d => d < 30);
    
    const borderGlow = isCritical 
        ? ['inset 0 0 0 0px rgba(255, 0, 76, 0)', 'inset 0 0 0 8px rgba(255, 0, 76, 0.4), 0 0 40px rgba(255, 0, 76, 0.2)'] 
        : ['inset 0 0 0 0px rgba(0,0,0,0)', 'inset 0 0 0 0px rgba(0,0,0,0)'];

    return (
        <motion.div 
            className="dashboard-wrapper"
            animate={{ boxShadow: borderGlow }}
            transition={{ 
                duration: isCritical ? 0.6 : 1, 
                repeat: isCritical ? Infinity : 0, 
                repeatType: 'reverse' 
            }}
        >
            <header className="dashboard-header">
                <h1>REVELIO HUD</h1>
                <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
                    <button className="action-button" onClick={() => setIsMuted(!isMuted)} 
                            style={{ 
                                background: 'transparent', 
                                border: '1px solid rgba(255,255,255,0.2)', 
                                color: '#fff', 
                                padding: '0.5rem 1rem', 
                                borderRadius: '20px',
                                fontSize: '0.8rem',
                                marginTop: 0
                            }}>
                        {isMuted ? 'Audio Muted' : 'Audio On'}
                    </button>
                    <ConnectionStatus status={status} />
                    <button onClick={onLogout}
                            style={{ 
                                background: 'rgba(255,255,255,0.05)', 
                                border: '1px solid transparent', 
                                color: '#fff', 
                                padding: '0.5rem 1rem', 
                                borderRadius: '20px',
                                cursor: 'pointer',
                                fontSize: '0.8rem'
                            }}>
                        Logout
                    </button>
                </div>
            </header>
            
            <div className="dashboard-grid">
                
                {/* Left Deck */}
                <div className="hud-side-panel">
                    <TelemetrySidebar />
                    <SteeringAdvisor distances={distances} isMuted={isMuted} />
                </div>

                {/* Center HUD */}
                <RadarHero distances={distances} />
                
                {/* Right Deck */}
                <div className="hud-side-panel">
                    <AlertLog distances={distances} />
                </div>

            </div>
        </motion.div>
    );
};
