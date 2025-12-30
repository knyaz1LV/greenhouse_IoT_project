# 🌿 GreenHouse IoT Platform

**GreenHouse IoT** is a specialized IoT platform designed for the remote monitoring and management of smart greenhouses in real-time. The project is implemented as a **Custom Decoupled CMS**, where the **Node.js** backend acts as the data management system, and the **React** frontend provides dynamic visualization.

## 🚀 About the Custom CMS

Unlike standard solutions, this CMS is engineered specifically for handling streaming telemetry (**Time-series data**):

* **Role Model:** Clear distribution of privileges between the **Administrator** (infrastructure management) and the **User** (management of their own devices).
* **Real-time Core:** The integration of **WebSockets (Socket.io)** allows charts and device statuses to update instantly without page reloads.
* **IoT Automation:** The ability to set individual rules (**Min/Max thresholds**) for each sensor directly through the user interface.

## 🛠 Technology Stack

* **Backend:** Node.js, Express.js.
* **Frontend:** React.js, Vite, React-Bootstrap.
* **Database:** SQLite (Sequelize ORM).
* **Communication:** REST API and WebSockets.

## 📥 How to Run (Localhost)

Since this is a demonstrative educational project, it is designed to run locally:

### 1. Server Setup (Backend)

```bash
cd server
npm install
npm start

```

*The server will start at `http://localhost:3000`.*

### 2. Client Setup (Frontend)

```bash
cd client
npm install
npm run dev

```

*Open your browser at the address provided in the console (typically `http://localhost:5173`).*

## 🔑 Test Login Credentials

* **Admin:** login: `admin` / password: `your_password`
* **User:** login: `knyaz1` / password: `your_password`

---
