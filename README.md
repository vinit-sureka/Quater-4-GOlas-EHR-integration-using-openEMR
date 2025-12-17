# OpenEMR Patient Portal (SMART on FHIR)

A modern, secure patient portal application built with React and Node.js that integrates with OpenEMR using SMART on FHIR protocols. This application allows patients (and providers) to view health records, including vitals, medications, allergies, and conditions.

## 🚀 Features

- **Secure Authentication**: Implements OAuth2 Authorization Code flow with PKCE for secure login via OpenEMR.
- **Modern UI**: specialized Dashboard with a clean, responsive design using TailwindCSS.
- **Comprehensive Health Records**:
  - **Observations**: Vitals, Lab Results.
  - **Conditions**: Diagnoses/Problems.
  - **Medications**: Active prescriptions.
  - **Allergies**: Known allergies and intolerances.
  - **Appointments**: Upcoming scheduled visits.
- **Hybrid Data Architecture**: Intelligently switches between standard FHIR API calls and direct database queries to overcome OpenEMR API limitations (e.g., missing diagnosis names).

## 🛠️ Tech Stack

- **Frontend**: React 18, Vite, TypeScript, TailwindCSS, Lucide Icons.
- **Backend**: Node.js, Express, TypeScript.
- **Database**: MariaDB (OpenEMR's internal database).
- **Core Platform**: OpenEMR (Dockerized).

## 📋 Prerequisites

- **Docker & Docker Compose**: Required to run OpenEMR.
- **Node.js (v18+)**: Required for Frontend and Backend services.
- **Ports**: 
  - `8080`: OpenEMR Web Interface
  - `3306`: OpenEMR Database (Must be exposed to host)
  - `3001`: Backend API
  - `5173`: Frontend Application

## 🏃‍♂️ Quick Start Guide

### 1. Start OpenEMR Environment
The application relies on a local OpenEMR instance.
```bash
# Start the containers
docker-compose up -d
```
*Important: Ensure `docker-compose.yml` exposes port `3306`. If you encounter database connection errors, verify the port mapping.*

### 2. Start the Backend API
The backend works as a proxy and handles sensitive database connections.
```bash
cd backend
npm install
npm run dev
```
*Server will start on `http://localhost:3001`.*

### 3. Start the Frontend
```bash
cd frontend
npm install
npm run dev
```
*App will be accessible at `http://localhost:5173`.*

> **Tip**: If you encounter `EMFILE: too many open files` errors (Linux file watcher limit), run the production build instead:
> ```bash
> cd frontend
> npm run build
> npm run preview -- --port 5173 --host
> ```

## 🔐 OAuth Configuration

The application is pre-configured to work with a dedicated Public Client in OpenEMR.

- **Client ID**: `Tr9IaFfJHoqioovMpYHlc_N1uECmvsxGcFVPUcqdXkc`
- **Redirect URI**: `http://localhost:3001/auth/callback`
- **Scopes**: `openid fhirUser launch/patient patient/Patient.read patient/Observation.read patient/Condition.read patient/MedicationRequest.read patient/AllergyIntolerance.read patient/Appointment.read api:oemr`

## 🧩 Architecture Decisions & Workarounds

### Direct Database Access (`db.service.ts`)
While we strive to use the standard FHIR API, certain OpenEMR endpoints return incomplete data (e.g., the `Condition` resource is often missing the diagnosis name). To ensure a rich user experience, the backend bypasses the API for:
1.  **Patient Listing**: To gracefully handle list-all scenarios.
2.  **Conditions**: To fetch the actual diagnosis titles/names from the `lists` table.

This requires the backend to have direct TCP access to `127.0.0.1:3306`.

### Patient Selection Flow
The app supports the "Standalone Launch" flow where users log in to OpenEMR, select a patient context *within* OpenEMR's authorization screen, and are then redirected to the specific patient's dashboard.

## 🤝 Troubleshooting

**"Failed to load conditions" / ECONNREFUSED**
- This means the backend cannot reach the database.
- Check if the database container is running: `docker ps`.
- Ensure port 3306 is mapped: `0.0.0.0:3306->3306/tcp`.
- If not, check `docker-compose.yml` and run `docker-compose down && docker-compose up -d`.

** Frontend "Connection Refused" after Login**
- OpenEMR might be restarting. Wait 60 seconds and try again.


## Google drive link of the project 
https://drive.google.com/file/d/16KbNiUG8z3iev8fiJ40cKLaURMWZI4nn/view?usp=sharing

