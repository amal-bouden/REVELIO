// Setup server boot
const { server } = require('./server');

const PORT = process.env.PORT || 8080;

server.listen(PORT, () => {
    console.log(`Backend server successfully started! Listening on http://localhost:${PORT}`);
    console.log(`WebSocket telemetry gateway actively bound to ws://localhost:${PORT}/ws/telemetry`);
});

// Automatically start the random mock data stream you requested as soon as the server boots
require('./mock_data.js');
