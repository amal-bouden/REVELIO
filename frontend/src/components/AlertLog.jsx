import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

export const AlertLog = ({ distances }) => {
    const [events, setEvents] = useState([]);
    
    // We maintain previous states to spot when an individual channel shifts state
    const prevZonesRef = useRef({
        front: 'SAFE', rear: 'SAFE', left: 'SAFE', right: 'SAFE'
    });

    useEffect(() => {
        const analyzeZone = (dist) => {
            if (dist < 30) return 'CRITICAL';
            if (dist <= 100) return 'WARNING';
            return 'SAFE';
        };

        const currentZones = {
            front: analyzeZone(distances.front),
            rear: analyzeZone(distances.rear),
            left: analyzeZone(distances.left),
            right: analyzeZone(distances.right)
        };

        const newEventsArray = [];

        Object.keys(currentZones).forEach((key) => {
            if (currentZones[key] !== prevZonesRef.current[key]) {
                // Zone traversed into danger or warning!
                if (currentZones[key] !== 'SAFE') {
                     newEventsArray.push({
                        id: Date.now() + Math.random(),
                        time: new Date().toLocaleTimeString([], { hour12: false }),
                        msg: `[${key.toUpperCase()}] ${currentZones[key]}`,
                        info: `${Math.round(distances[key])}cm Threshold Breached`,
                        type: currentZones[key] === 'CRITICAL' ? 'danger' : 'warning'
                     });
                }
            }
        });

        if (newEventsArray.length > 0) {
             setEvents(prev => [...newEventsArray, ...prev].slice(0, 5));
        }

        prevZonesRef.current = currentZones;

    }, [distances]);

    return (
        <div className="glass-panel alert-log-container">
            <h3 style={{ fontSize: '0.8rem', color: '#fff', letterSpacing: '0.15em', textTransform: 'uppercase', marginBottom: '0.5rem' }}>
                Event Log
            </h3>
            <div style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
                <AnimatePresence>
                    {events.map((event) => (
                        <motion.div 
                            key={event.id}
                            initial={{ opacity: 0, x: 20 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, scale: 0.95 }}
                            transition={{ duration: 0.3 }}
                            className={`alert-item ${event.type}`}
                        >
                            <div style={{ flex: 'none', width: '70px', borderRight: '1px solid rgba(255,255,255,0.1)' }}>
                                <span className="alert-time">{event.time}</span>
                            </div>
                            <div style={{ display: 'flex', flexDirection: 'column', paddingLeft: '0.5rem' }}>
                                <span className="alert-msg">{event.msg}</span>
                                <span style={{ color: '#888899', fontSize: '0.8rem' }}>{event.info}</span>
                            </div>
                        </motion.div>
                    ))}
                    {events.length === 0 && (
                        <div style={{ color: '#888899', fontSize: '0.9rem', fontStyle: 'italic', textAlign: 'center', marginTop: '1rem' }}>
                            Systems Nominal. No hazards detected.
                        </div>
                    )}
                </AnimatePresence>
            </div>
        </div>
    );
};
