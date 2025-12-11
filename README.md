# greenhouse_IoT_project

# 🌿 GreenHouse IoT Dashboard

## Project Overview

**GreenHouse IoT Dashboard** is a real-time web platform designed for monitoring and controlling environmental sensors in a greenhouse using Node.js and SQLite.

### Key Features

  * [cite_start]**Real-time Monitoring:** View sensor data (Temp, Humidity, Soil, Light) via charts and status cards[cite: 32, 34, 37, 39, 40].
  * [cite_start]**Device Management:** Register and manage ESP32/ESP8266 devices via a unique ID[cite: 5].
  * **Administration:** Full admin panel for user role management, global device control (unbind/delete), and log database cleanup.
  * **Security:** User authentication via Login/Email, secure password hashing (bcrypt), and role-based access control (Admin/User).

### Tech Stack

  * **Backend:** Node.js, Express.js
  * **Database:** SQLite, Sequelize ORM
  * **Frontend:** EJS, Bootstrap 5, Chart.js

-----

## 🚀 Local Setup Guide

Follow these steps to get the project running locally.

### Prerequisites

  * Node.js (v16+)
  * npm

### 1\. Installation

1.  **Clone the repository:**
    ```bash
    git clone [your_repo_address]
    cd cs_greenhouse
    ```
2.  **Install dependencies:**
    ```bash
    npm install
    ```
3.  **Create `.env` file** in the root directory and define your secret key and port:
    ```
    JWT_SECRET=your_long_secret_key
    PORT=3000
    ```

### 2\. Database Initialization

Since the User model was modified (added `email`), the database must be clean.

1.  **Delete the existing database file:**

    ```bash
    # Ensure your database file (e.g., database.sqlite) is deleted before proceeding.
    rm database.sqlite 
    ```

2.  **Start the server:**

    ```bash
    npm start
    ```

    *(The server will automatically create a new database with the correct structure and run on `http://localhost:3000/`)*

### 3\. Access & Admin Setup

1.  **Register the first user** at `http://localhost:3000/register`. This user will be automatically assigned the **`admin`** role.
2.  Log in with the admin account to access the control panel.

### 4\. ESP Data Endpoint

Devices should send data via a **POST** request to the following endpoint:
**Endpoint:** `http://[SERVER_IP]:3000/api/log`

**Example JSON Payload:**

```json
{
  "deviceId": "GH001",
  "temp": 24.5,
  "humidity": 60.1,
  "light": 850,
  "soilMoisture": 55.0
}
```
