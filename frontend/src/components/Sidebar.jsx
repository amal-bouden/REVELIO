import React from 'react';

export const TelemetrySidebar = () => {
    return (
        <div className="glass-panel sidebar" style={{ flex: 'none' }}>
            <h3 style={{ fontSize: '0.8rem', color: '#fff', letterSpacing: '0.15em', textTransform: 'uppercase', marginBottom: '0.5rem' }}>
                System Telemetry
            </h3>
            
            <div className="telemetry-row">
                <span className="telemetry-label">Signal Strength</span>
                <span className="telemetry-val" style={{ color: '#00F2FF' }}>-45 dBm</span>
            </div>
            
            <div className="telemetry-row">
                <span className="telemetry-label">Latency</span>
                <span className="telemetry-val" style={{ color: '#00F2FF' }}>12 ms</span>
            </div>

            <div className="telemetry-row">
                <span className="telemetry-label">Battery Voltage</span>
                <span className="telemetry-val">14.2 V</span>
            </div>
        </div>
    );
};
