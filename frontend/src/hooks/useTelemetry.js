import { useState, useEffect, useRef } from 'react';

export const useTelemetry = (url, token) => {
    const [distances, setDistances] = useState({ front: 200, rear: 200, left: 200, right: 200 }); 
    const [status, setStatus] = useState('connecting'); 
    const wsRef = useRef(null);

    useEffect(() => {
        if (!token) return;

        const connect = () => {
            // Append JWT securely to querystring
            const ws = new WebSocket(`${url}?token=${token}`);
            wsRef.current = ws;

            ws.onopen = () => setStatus('connected');
            
            ws.onclose = (e) => {
                setStatus('disconnected');
                if (e.code === 4001) {
                    console.error("WebSocket Terminated: Unauthorized! Bad Token.");
                }
            };
            
            ws.onerror = () => setStatus('disconnected');
            
            ws.onmessage = (event) => {
                try {
                    const data = JSON.parse(event.data);
                    if (data.type === 'ultrasonic_array') {
                        setDistances(data.sensors);
                    } else if (data.type === 'ultrasonic_distance') {
                        // fallback backwards compatibility if user swaps scripts
                        setDistances(prev => ({...prev, front: data.value}));
                    }
                } catch (err) {
                    console.error('Failed to parse telemetry data', err);
                }
            };
        };

        connect();

        return () => {
            if (wsRef.current) wsRef.current.close();
        };
    }, [url, token]);

    return { distances, status };
};
