# BeRAM AeroFlow – Smart Delivery Management & Rider Tracking Platform

A full-stack delivery management platform designed to streamline order processing, rider assignment, and delivery tracking through an interactive dashboard.

## 🚀 Live Demo

- **Live Website:** https://beram-aeroflow-frontend.onrender.com
- **Backend API:** https://beram-aeroflow.onrender.com
- **Project Demo Video:** [▶ Watch BeRAM AeroFlow Demonstration]([PASTE_GOOGLE_DRIVE_LINK_HERE](https://drive.google.com/file/d/1Yw5mJVYNrxC1Mv1OH2PqHe-vrLRUnN5I/view?usp=sharing))

## 📌 Project Overview

BeRAM AeroFlow is a web-based delivery management system developed as part of my Full Stack Development internship at BeRAM Drones.

The platform enables administrators to manage customers, stores, delivery orders, and riders through a centralized dashboard. It includes automatic rider assignment and simulated live rider movement on an interactive map, helping administrators monitor the delivery process.

## ✨ Key Features

- **Admin Authentication:** Secure login using JWT-based authentication.
- **Interactive Dashboard:** Overview of orders, riders, stores, and customers.
- **Order Management:** Create, view, and manage delivery orders.
- **Automatic Rider Assignment:** Automatically assigns an available rider to an order.
- **Live Rider Tracking:** Displays rider locations and simulated movement on an interactive map.
- **Delivery Status Management:** Tracks orders through different stages:
  - Placed
  - Rider Assigned
  - Picked Up
  - Delivered
- **Store Management:** Manage stores and their geographical coordinates.
- **Customer Management:** Maintain customer information.
- **Rider Management:** Monitor rider availability and assigned deliveries.

## 🔐 Demo Login Credentials

Use the following demo accounts to explore the application:

| Role | Email | Password |
|---|---|---|
| Admin |admin@beram.com | Admin@123 |
| Rider | rider01@beram.com | Rider@123 |

**Note:** These credentials are provided only for project demonstration and evaluation.

## 🛠️ Technology Stack

| Category | Technologies |
|---|---|
| Frontend | React.js, Vite |
| Backend | Node.js, Express.js |
| Database | PostgreSQL |
| Authentication | JSON Web Token (JWT) |
| Mapping | Leaflet, React Leaflet |
| API Testing | Thunder Client |
| Deployment | Render |
| Version Control | Git, GitHub |

## 🏗️ Project Architecture

```text
BeRAM-AeroFlow/
│
├── backend/
│   ├── config/
│   ├── controllers/
│   ├── routes/
│   ├── middleware/
│   ├── scripts/
│   ├── server.js
│   └── package.json
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── services/
│   │   └── App.jsx
│   └── package.json
│
└── README.md
```

*Note: This is a simplified representation of the project structure.*

## 🔄 How It Works

1. The administrator logs into the platform.
2. The dashboard displays delivery statistics and available resources.
3. A new order is created by selecting a customer, store, and order amount.
4. An available rider is automatically assigned to the order.
5. The rider's simulated location is updated and displayed on the live tracking map.
6. The order progresses through the delivery stages.
7. Once delivered, the order status is updated and the rider becomes available for another delivery.

## 🗺️ Live Tracking

The platform uses an interactive map to display:

- Rider locations
- Store locations
- Customer locations
- Simulated rider movement during delivery

This provides administrators with a visual overview of ongoing deliveries.

## 🎯 Project Objectives

- Simplify delivery order management.
- Improve rider allocation and tracking.
- Provide delivery visibility through simulated rider movement.
- Build a centralized dashboard for delivery operations.
- Demonstrate full-stack development and database integration.

## 👨‍💻 Developer

**Krishna Satpute**

Electronics and Computer Science Engineering Student  
Full Stack Development Intern – BeRAM Drones

- **GitHub:** https://github.com/1krishna665

## 📄 License

This project was developed as part of an internship assignment at BeRAM Drones. Please contact the project owner before reusing or distributing the project.
