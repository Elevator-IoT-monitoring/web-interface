# Elevator IoT Monitoring – Web Interface

Real-time monitoring dashboard for an IoT-enabled elevator system.  
Built with **React + TypeScript** and powered by **Firebase Realtime Database**.

This interface visualizes live sensor data, anomaly events, elevator movement, and trip history while integrating with a cloud-based ML layer for intelligent anomaly classification.

---

## Overview

The web interface connects to Firebase Realtime Database and subscribes to live elevator telemetry.

It provides:

- Live sensor readings
- Anomaly visualization
- Anomaly history (last 5 per sensor)
- Elevator movement animation (Floors 2–7)
- Trip detection & history
- Cloud ML severity + risk display (integration ready)

This system is part of a larger architecture that includes:

- Sensor node (for gathering data and anomaly detection)
- Gateway node (For sending data to firebase and acting as a reference node)
- Firebase Realtime Database
- Firebase Cloud Functions (ML layer)
- React monitoring dashboard (this repo)

---

## Tech Stack

### Frontend
- React
- TypeScript
- Vite
- Tailwind CSS
- Framer Motion (animation)
- Lucide Icons

### Backend Integration
- Firebase Realtime Database
- Firebase Cloud Functions (TypeScript, Gen2)

---

## Database Structure

The dashboard reads from:

```plaintext
/sensorData/{timestampKey}/
  sensors/
    acceleration
    gyroscope
    magnetic
    pressure (Pa)
    temperature

  anomalies/{anomalyId}/
    type
    value
    ML/
      deviation

  status/
    elevator/
      floor
```

Cloud ML writes back:

```plaintext
anomalies/{anomalyId}/cloud/
  severity
  riskScore
  modelVersion
  updatedAt
```

---

## Features Implemented

### 1. Live Sensor Monitoring

- Subscribes to the latest timestamp key
- Displays:
  - Acceleration
  - Gyroscope
  - Magnetic Field
  - Pressure (converted from Pa → kPa)
  - Temperature
- Uses `lastKnownReadings` cache to prevent UI flicker

---

### 2. Anomaly Handling (Gateway-Driven)

The gateway:
- Detects anomalies
- Computes deviation:

```
abs(currValue - currMean) / STD_DEV
```

- Writes anomaly objects into Firebase

The frontend:
- Does NOT perform threshold detection anymore
- Displays anomaly values via `anomalyOverrides`
- Maintains `activeAnomalies` state for UI severity
- Stores last 5 anomaly-triggered values per sensor

---

### 3. Anomaly History (Per Sensor)

Each sensor panel:
- Expands to show last 5 anomaly events
- Only records entries when an anomaly is detected
- Displays formatted values with units
- Severity-controlled color indicators

---

### 4. Elevator Animation

Custom animated visualization:

- Floors: **2–7**
- Real-time position tracking
- Movement direction indicator
- Smooth spring animation
- Trip detection logic:
  - Detects movement start
  - Detects stop after inactivity
  - Records last 5 trips

---

### 5. Debug Mode

You can manually view a specific timestamp key:

```
http://localhost:5173/?key=YOUR_TIMESTAMP_KEY
```

Useful for:
- Testing anomaly-only keys
- Replaying past data
- Manual validation

## Running Locally

Install dependencies:

```
npm install
```

Start development server:

```
npm run dev
```

Build production bundle:

```
npm run build
```

---

## Architecture Notes

### Web-Interface Design Decision

- Frontend visualizes.
- Cloud Functions compute severity + risk.
- Clear separation of concerns:
  - Gateway → raw detection
  - Cloud → intelligence
  - UI → visualization

---

### Data Consistency Strategy

When anomaly-only keys arrive:
- Affected sensor displays anomaly value
- Other sensors retain last known values
- Prevents UI blanking during sparse writes

---

## License

Internal academic / research project.
