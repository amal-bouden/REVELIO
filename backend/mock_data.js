const { broadcastData } = require('./server');

console.log("60-Second Physics Narrative script started. Generating timeline...");

// The smooth transition variables holding absolute exact coordinates
let current = { front: 200, rear: 200, left: 150, right: 150 };
let tick = 0;

setInterval(() => {
    // 120 ticks total at 500ms = 60 seconds
    const maxTicks = 120;
    tick = (tick + 1) % maxTicks;
    
    // Calculate current seconds in the timeline
    const sec = tick * 0.5;

    let target = { front: 180, rear: 180, left: 150, right: 150 };

    if (sec < 5) {
        // [0s - 5s] Garage Back-Out: Rear gets tight, Right side along garage wall
        target = { front: 180, rear: 30, left: 150, right: 35 };
    } 
    else if (sec < 10) {
        // [5s - 10s] Clearing the Driveway
        target = { front: 180, rear: 150, left: 150, right: 150 };
    } 
    else if (sec < 20) {
        // [10s - 20s] City Cruising organically
        target = { front: 160, rear: 180, left: 120, right: 140 };
    } 
    else if (sec < 25) {
        // [20s - 25s] The Highway Cut-Off! Hard brake, Swerve Right
        target = { front: 25, rear: 180, left: 40, right: 160 };
    } 
    else if (sec < 30) {
        // [25s - 30s] Swerving recovery & Coasting
        target = { front: 150, rear: 180, left: 80, right: 150 };
    } 
    else if (sec < 45) {
        // [30s - 45s] Sweeping past parked cars looking for a spot on the right
        // The right sensor sweeps between 45cm and 160cm to emulate driving past parked gaps
        const isCar = Math.floor(sec) % 3 === 0;
        target = { front: 150, rear: 150, left: 150, right: isCar ? 45 : 160 };
    } 
    else if (sec < 55) {
        // [45s - 55s] Reverse park execution - backing tightly into the open margin
        target = { front: 60, rear: 32, left: 130, right: 40 };
    } 
    else if (sec <= 60) {
        // [55s - 60s] Park Secured Matrix!
        // Squeezing the parameters into absolute perfection
        target = { front: 40, rear: 35, left: 120, right: 24 };
    }

    // Mathematical Lerping (Linear Interpolation) for velocity momentum
    const easing = 0.35;
    current.front += (target.front - current.front) * easing;
    current.rear += (target.rear - current.rear) * easing;
    current.left += (target.left - current.left) * easing;
    current.right += (target.right - current.right) * easing;

    // Organic Sensor Stutter: Emulates real hardware jitter (+/- 3cm)
    const applyJitter = (val) => {
        // Jitter shouldn't violate the bottom bounds, floor at 10cm
        const jitterNoise = Math.floor(Math.random() * 7) - 3; 
        return Math.max(10, Math.round(val) + jitterNoise);
    };

    // Package the state and broadcast
    const sensorData = {
        type: 'ultrasonic_array',
        sensors: {
            front: applyJitter(current.front),
            rear: applyJitter(current.rear),
            left: applyJitter(current.left),
            right: applyJitter(current.right)
        },
        timestamp: new Date().toISOString()
    };

    broadcastData(sensorData);
}, 500);
