# REVELIO: Cinematic ADAS Dashboard

REVELIO is a premium, high-fidelity Advanced Driver Assistance System (ADAS) dashboard built with React, Vite, and Node.js. It features a 360-degree holographic radar visualization, real-time telemetry via WebSockets, and an AI-driven steering advisor with voice integration.

![Dashboard with a car at the centre of a 360-degree sensor display](docs/dashboard.png)

## Key Features
- **360° Holographic Radar:** Real-time visualization of four independent ultrasonic sensors.
- **Dynamic Physics Engine:** Car icon sways, banks, and responds to environmental hazards.
- **AI Steering Advisor:** Calculates safe escape routes and provides visual/audio guidance.
- **Smart Parking Detection:** Automatically identifies successful parallel parking maneuvers.
- **Cinematic Simulation:** Includes a scripted 60-second driving scenario with realistic sensor noise and physics.

## Project Structure
- **/frontend**: React + Vite application with Framer Motion animations.
- **/backend**: Express.js server with WebSocket telemetry and a scripted physics simulator.

## Quick Start
1. Clone the repository.
2. In `/backend`, run `npm install` followed by `npm start`.
3. In `/frontend`, run `npm install` followed by `npm run dev`.
4. Open http://localhost:5173. The demo login is already filled in; select **Connect Engine**.

The login is for demonstration only. All sensor data is simulated.
