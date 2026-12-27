const express = require('express');
const http = require('http');
const WebSocket = require('ws');
const cors = require('cors');
const jwt = require('jsonwebtoken');

// Set SECRET_KEY to keep sessions across restarts; otherwise a random one is used.
const SECRET_KEY = process.env.SECRET_KEY || require('crypto').randomBytes(32).toString('hex');

const app = express();
app.use(cors());
app.use(express.json());

// In-memory mock database for users
const usersDb = {
    'admin': 'password'
};

// API Route for mocking authentication
app.post('/api/login', (req, res) => {
    const { username, password } = req.body;
    
    // Mock credentials check against db
    if (usersDb[username] && usersDb[username] === password) {
        const token = jwt.sign({ username }, SECRET_KEY, { expiresIn: '12h' });
        return res.json({ token });
    }
    
    return res.status(401).json({ error: 'Invalid credentials. User not found or wrong password.' });
});

// API Route for account creation
app.post('/api/signup', (req, res) => {
    const { username, password } = req.body;

    if (!username || !password) {
        return res.status(400).json({ error: 'Username and password required.' });
    }

    if (usersDb[username]) {
        return res.status(400).json({ error: 'Username already exists in gateway.' });
    }

    // Register user
    usersDb[username] = password;
    
    // Auto-login after signup
    const token = jwt.sign({ username }, SECRET_KEY, { expiresIn: '12h' });
    return res.status(201).json({ token });
});

const expressServer = app.listen(8080, () => {
    console.log('Server is active and holding on port 8080...');
});

// Initialize the WebSocket server securely attached to the running Express HTTP server
const wss = new WebSocket.Server({ server: expressServer, path: '/ws/telemetry' });

// Keep track of connected clients
const clients = new Set();

wss.on('connection', (ws, req) => {
    // Basic query string parsing to extract token manually, e.g., /ws/telemetry?token=XYZ
    const urlParams = new URLSearchParams(req.url.split('?')[1]);
    const token = urlParams.get('token');

    if (!token) {
        console.log('Rejected WebSocket connection: No token provided');
        ws.close(4001, 'Unauthorized');
        return;
    }

    try {
        jwt.verify(token, SECRET_KEY);
        console.log('Client successfully authenticated and connected to telemetry stream');
        clients.add(ws);

        ws.on('close', () => {
            console.log('Client disconnected from telemetry stream');
            clients.delete(ws);
        });
    } catch (err) {
        console.log('Rejected WebSocket connection: Invalid token');
        ws.close(4001, 'Unauthorized');
    }
});

// Rate limiting mechanism: throttle to maximum 5 broadcasts per second
let lastBroadcast = 0;

const broadcastData = (data) => {
    const now = Date.now();
    // Throttle interval 200ms (5 per second maximum)
    if (now - lastBroadcast < 200) {
        return; // Drop packet to rate-limit
    }
    
    lastBroadcast = now;
    
    for (let ws of clients) {
        if (ws.readyState === WebSocket.OPEN) {
            ws.send(JSON.stringify(data));
        }
    }
};

// Export the broadcast utility. 
module.exports = { broadcastData };

// Optionally start the random data stream automatically if running directly via npm start
if (require.main === module) {
    require('./mock_data.js');
}
