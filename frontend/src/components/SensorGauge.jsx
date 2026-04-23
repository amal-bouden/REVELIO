import React from 'react';

export const SensorGauge = ({ distance }) => {
    // Determine status class based on new rules
    let stateClass = 'safe';
    let color = '#22c55e'; // Smooth Green
    
    if (distance < 30) {
        stateClass = 'danger';
        color = '#ff1744'; // Glowing Neon Red
    } else if (distance <= 100) {
        stateClass = 'warning';
        color = '#fbbf24'; // Subtle Amber
    }

    // Gauge math
    // Radius of the circle is 120
    const circumference = Math.PI * 120; // 376.991...
    
    // Percentage from 0 to 1 (0cm to 400cm)
    const percentage = Math.max(0, Math.min(1, distance / 400));
    
    // Offset for the stroke dashes
    // distance 400 = full right side (percentage=1) offset = circumference*0 = 0
    // distance 0 = empty left side (percentage=0) offset = circumference*1
    const offset = circumference - (percentage * circumference);

    return (
        <div className="sensor-gauge-container">
            <h2 className="gauge-title">Proximity Radar</h2>
            
            <div className="gauge-wrapper">
                <svg viewBox="0 0 300 160" className="gauge-svg">
                    {/* Background track */}
                    <path
                        d="M 30, 140 A 120, 120 0 0, 1 270, 140"
                        fill="none"
                        stroke="rgba(255, 255, 255, 0.05)"
                        strokeWidth="20"
                        strokeLinecap="round"
                    />
                    
                    {/* Active fill */}
                    <path
                        d="M 30, 140 A 120, 120 0 0, 1 270, 140"
                        fill="none"
                        stroke={color}
                        strokeWidth="20"
                        strokeLinecap="round"
                        strokeDasharray={circumference}
                        strokeDashoffset={offset}
                        className="gauge-fill-path"
                        style={{ filter: stateClass === 'danger' ? 'drop-shadow(0 0 10px rgba(255,23,68,0.8))' : 'none' }}
                    />
                </svg>
                
                <div className="gauge-data">
                    <div className="svg-icon-car">
                        <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className={`icon-${stateClass}`}>
                             <path d="M19 17h2c.6 0 1-.4 1-1v-3c0-.9-.7-1.7-1.5-1.9C18.7 10.6 16 10 16 10s-1.3-1.4-2.2-2.3c-.5-.4-1.1-.7-1.8-.7H5c-.6 0-1.1.2-1.5.6L1.5 10c-1.1.2-1.5 1-1.5 1.9v3c0 .6.4 1 1 1h2"/>
                             <circle cx="5.5" cy="17.5" r="2.5"/>
                             <circle cx="16.5" cy="17.5" r="2.5"/>
                             <path d="M14 10h5.1c.1 0 .2.1.2.2l1.6 3.6c0 .1-.1.2-.2.2H14v-4z"/>
                             <path d="M4.3 10L6.7 7.7a1 1 0 0 1 .7-.3h4.6v4H4.5c-.1 0-.2-.1-.2-.2z"/>
                             {stateClass === 'danger' && <path d="M22 6 L24 8 M20 4 L22 6" stroke="#ff1744"/>}
                        </svg>
                    </div>
                    <span className={`distance-value ${stateClass}`}>
                        {distance.toFixed(0)}
                    </span>
                    <span className="unit">cm</span>
                </div>
                
                <div className="gauge-labels">
                    <span>0 cm</span>
                    <span>400 cm</span>
                </div>
            </div>
        </div>
    );
};
