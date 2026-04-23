import React from 'react';

export const ConnectionStatus = ({ status }) => {
    const isConnected = status === 'connected';
    
    return (
        <div className="connection-status">
            <span className={`status-indicator ${isConnected ? 'online' : 'offline'}`}></span>
            <span className="status-text">
                {isConnected ? 'Hardware Connected' : 'Hardware Offline'}
            </span>
        </div>
    );
};
