# 🚗 SmartPark Pro: Smart Parking IoT Web Application

Welcome to **SmartPark Pro**, a premium, interactive, and high-performance **Single Page Web Application** developed for your Smart Parking System. Designed using high-end **glassmorphism** styling, dynamic UI interactions, real-time analytics, booking capabilities, and an automated AI traffic simulator, this web app provides a state-of-the-art administrative dashboard for parking operators and customers.

---

## ✨ Features Overview

### 1. 📊 Live Dashboard Analytics
- **Live Counter Cards**: Monitor capacity details instantly—**Total Capacity**, **Available Spaces**, **Occupied Spaces**, and **Pre-booked/Reserved Spaces**.
- **Live Revenue Tracker**: Dynamically tracks simulated billing earnings.
- **Occupancy Circular Progress Chart**: High-end radial ring displaying fill ratio percentage with context-aware operation suggestions (e.g. warning messages if the lot is close to capacity).

### 2. 🗺️ Real-time Interactive Parking Grid
- **Zones / Floors Separation**: Quick filter tabs to isolate **Zone A (General Spaces)**, **Zone B (VIP / Special Reserved)**, and **Zone C (⚡ EV Charging Zone)**.
- **Interactive Slots**: Individual space modules showing Slot ID, specialized badges (⚡ for EV charging stations, ⭐ for VIP/Disabled spaces), and occupancy badges.
- **Top-Down Vector Visuals**: Occupied/Reserved slots load beautiful top-down SVG vehicle vector graphics of randomized colors with license plate tags underneath.
- **Dynamic Action Overlays**: Clicking slots opens context-dependent modal menus providing immediate actions (e.g., Check-In, Block/Maintenance, Check-Out Invoice).

### 3. 📝 Quick Pre-Booking & Check-In Panel
- **Validation-Ready Form**: Input vehicle plate numbers, guest names, specify space needs (General, EV, VIP), and parking duration in hours.
- **Manual Actions**:
  - **Instant Park**: Direct vehicle drive-in and parking slot allocation.
  - **Pre-Book (Reserve)**: Holds slot as a yellow warning indicator, waiting for guest arrival.

### 4. ⏰ Active Session Tracker & Invoice Calculator
- **Active Sessions Sidebar**: Live counter lists active vehicles with a counting timer showing elapsed hours and minutes.
- **Check-Out Receipt (Billing)**: Checking out pops up an exquisitely-designed digital invoice mimicking a thermal paper ticket, complete with:
  - Unique Receipt Code
  - Calculated simulated parking hours (1 real-world second = 10 simulated minutes to keep the demo dynamic!)
  - Core base rate and specialized multipliers (EV charging, VIP spaces)
  - Final calculated fee and barcode graphic.

### 5. 🤖 Automated AI Traffic Simulator
- **Dynamic Traffic Mode**: Toggle the AI traffic simulator from the top header or sidebar.
- **Live Activities**: Spawns random check-ins, reservations, parking arrivals, and departures over adjustable time intervals (3s, 6s, 12s).
- **Floating Overlays**: Adds floating text effects (`+ Car Parked`, `-$15.20 Fee Paid`) positioned directly over modified slot cards!

### 6. 🗃️ Activity Audit Timeline Log
- **Scrolling Console Window**: Appends time-stamped operation activities (color-coded by severity/type) at the bottom for audit tracking.

---

## 📂 File Architecture
All files are self-contained and modularly designed inside the workspace folder `smart-parking/`:
- `index.html` - Core markup grid, modular structure, SVGs, forms, digital clocks, invoice overlays, and modal menus.
- `style.css` - Custom styling library, CSS Variables, glassmorphic card overlays, neon glow indicators, responsive typography, and keyframe animations.
- `app.js` - Parking system kernel, holding coordinate states, search systems, timer tickers, booking processors, the simulation loop, and DOM rendering.

---

## 🚀 How to Run the Web Application

The application is built using **Vanilla HTML5, CSS3, and modern JavaScript (ES6)**. It has **zero dependencies** and requires **no compilation, servers, or npm installation**. 

### Method 1: Direct Browser Launch (Recommended)
1. Navigate into the `smart-parking/` folder on your computer.
2. Double-click the `index.html` file, or drag and drop it into any modern web browser (Google Chrome, Microsoft Edge, Firefox, Brave, Safari).
3. The dashboard will load immediately!

### Method 2: Live Server Development
If you use VS Code, you can right-click `index.html` and click **"Open with Live Server"** to enable automatic reloading during any edits.

---

## 🧠 System Customizations & Multipliers
- **Simulation Time Accelerator**: To make the web application feel alive, we accelerated time in the Javascript kernel: **1 second in real life is equal to 10 minutes in the parking system**. Parking fees will accrue rapidly and timers will count up in real-time, making the application an incredible, high-impact demo to showcase!
- **Adjust Pricing**: The bottom-right admin card allows you to adjust base rates, EV charger surcharges, and VIP surcharges. Click **"Apply Prices"** to instantly adjust active slot billing and logs!
