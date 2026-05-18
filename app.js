// --- SMART PARKING SYSTEM CORE LOGIC ---

// 1. Initial State Data
let slots = [];
let totalRevenue = 0.00;
let selectedFloor = 'all';
let currentSearchQuery = '';
let currentTypeFilter = 'all';
let currentStatusFilter = 'all';

// Default Pricing Configuration
let pricing = {
    general: 5.00, // hourly
    ev: 7.00,      // hourly (includes electric power charge)
    vip: 8.00      // hourly (reserved premium)
};

// Simulation Controls
let isSimulating = false;
let simInterval = null;
let simSpeedMs = 6000; // default interval

// Selected slot for checkout
let activeCheckoutSlotId = null;

// Mock Names & Plates database for simulator
const mockDrivers = [
    "Alex Rodriguez", "Sarah Jenkins", "Liam Chen", "Sophia Martinez", 
    "Michael Brown", "Emma Watson", "David Kim", "Olivia Taylor",
    "James Wilson", "Isabella Flores", "Raj Patel", "Elena Rostova",
    "Gabriel Silva", "Yuki Tanaka", "Marcus Vance", "Zoe Henderson"
];

const mockPlates = [
    "NY-98-KP-4201", "CA-55-TR-8032", "TX-12-ML-9988", "FL-44-RE-2015",
    "IL-87-QA-3056", "WA-33-PL-7711", "MA-09-VB-6680", "NV-22-EX-4499",
    "MI-61-ZN-5012", "OH-75-GH-1123", "CO-19-DF-8832", "AZ-90-HY-6612",
    "GA-54-CV-3390", "NC-41-PL-8801", "PA-62-YT-1055", "OR-83-IU-2241"
];

// Top-down SVG car templates (various colors)
const carSVGs = [
    // Ruby Red Car
    `<svg viewBox="0 0 100 60" class="slot-car"><rect x="15" y="10" width="70" height="40" rx="10" fill="#ef4444" stroke="#7f1d1d" stroke-width="2"/><rect x="25" y="15" width="20" height="30" rx="3" fill="#1e293b"/><rect x="52" y="15" width="23" height="30" rx="3" fill="#1e293b"/><rect x="30" y="5" width="12" height="6" fill="#111827"/><rect x="58" y="5" width="12" height="6" fill="#111827"/><rect x="30" y="49" width="12" height="6" fill="#111827"/><rect x="58" y="49" width="12" height="6" fill="#111827"/><circle cx="80" cy="20" r="3" fill="#fef08a"/><circle cx="80" cy="40" r="3" fill="#fef08a"/></svg>`,
    // Cyan EV Car
    `<svg viewBox="0 0 100 60" class="slot-car"><rect x="15" y="10" width="70" height="40" rx="10" fill="#06b6d4" stroke="#083344" stroke-width="2"/><rect x="25" y="15" width="20" height="30" rx="3" fill="#1e293b"/><rect x="52" y="15" width="23" height="30" rx="3" fill="#1e293b"/><rect x="30" y="5" width="12" height="6" fill="#111827"/><rect x="58" y="5" width="12" height="6" fill="#111827"/><rect x="30" y="49" width="12" height="6" fill="#111827"/><rect x="58" y="49" width="12" height="6" fill="#111827"/><circle cx="80" cy="20" r="3" fill="#67e8f9"/><circle cx="80" cy="40" r="3" fill="#67e8f9"/><path d="M48 25l-6 6h4v6l6-6h-4z" fill="#fef08a"/></svg>`,
    // Golden VIP Car
    `<svg viewBox="0 0 100 60" class="slot-car"><rect x="15" y="10" width="70" height="40" rx="10" fill="#f59e0b" stroke="#78350f" stroke-width="2"/><rect x="25" y="15" width="20" height="30" rx="3" fill="#1e293b"/><rect x="52" y="15" width="23" height="30" rx="3" fill="#1e293b"/><rect x="30" y="5" width="12" height="6" fill="#111827"/><rect x="58" y="5" width="12" height="6" fill="#111827"/><rect x="30" y="49" width="12" height="6" fill="#111827"/><rect x="58" y="49" width="12" height="6" fill="#111827"/><circle cx="80" cy="20" r="3" fill="#fef08a"/><circle cx="80" cy="40" r="3" fill="#fef08a"/><path d="M50 20l2 4 4.5.5-3.5 3 1 4.5-4-2.5-4 2.5 1-4.5-3.5-3 4.5-.5z" fill="#fef08a"/></svg>`,
    // Electric Purple Car
    `<svg viewBox="0 0 100 60" class="slot-car"><rect x="15" y="10" width="70" height="40" rx="10" fill="#a855f7" stroke="#4a044e" stroke-width="2"/><rect x="25" y="15" width="20" height="30" rx="3" fill="#1e293b"/><rect x="52" y="15" width="23" height="30" rx="3" fill="#1e293b"/><rect x="30" y="5" width="12" height="6" fill="#111827"/><rect x="58" y="5" width="12" height="6" fill="#111827"/><rect x="30" y="49" width="12" height="6" fill="#111827"/><rect x="58" y="49" width="12" height="6" fill="#111827"/><circle cx="80" cy="20" r="3" fill="#fef08a"/><circle cx="80" cy="40" r="3" fill="#fef08a"/></svg>`,
    // Sleek Silver Car
    `<svg viewBox="0 0 100 60" class="slot-car"><rect x="15" y="10" width="70" height="40" rx="10" fill="#cbd5e1" stroke="#475569" stroke-width="2"/><rect x="25" y="15" width="20" height="30" rx="3" fill="#1e293b"/><rect x="52" y="15" width="23" height="30" rx="3" fill="#1e293b"/><rect x="30" y="5" width="12" height="6" fill="#111827"/><rect x="58" y="5" width="12" height="6" fill="#111827"/><rect x="30" y="49" width="12" height="6" fill="#111827"/><rect x="58" y="49" width="12" height="6" fill="#111827"/><circle cx="80" cy="20" r="3" fill="#ffffff"/><circle cx="80" cy="40" r="3" fill="#ffffff"/></svg>`
];

// --- INITIALIZATION ---
window.addEventListener('DOMContentLoaded', () => {
    initSlots();
    setupEventListeners();
    updateClock();
    setInterval(updateClock, 1000);
    
    // Live ticking simulation updates (1 second real time = 10 minutes simulation time)
    setInterval(tickParkedTimers, 1000);
    
    // Seed initial active state so dashboard is interesting on load
    seedInitialState();
    
    // Initial Render
    renderGrid();
    renderActiveSessions();
    updateAnalytics();
});

// Create 24 slots across 3 zones
function initSlots() {
    // Zone A: General Slots (A1 to A8)
    for (let i = 1; i <= 8; i++) {
        slots.push({
            id: `A${i}`,
            zone: 'A',
            type: 'general',
            status: 'available',
            occupant: null,
            licensePlate: null,
            startTime: null,
            duration: 0,
            hourlyRate: pricing.general,
            carVisualIndex: 0
        });
    }

    // Zone B: VIP/Disabled Reserved Slots (B1 to B8)
    for (let i = 1; i <= 8; i++) {
        slots.push({
            id: `B${i}`,
            zone: 'B',
            type: 'vip',
            status: 'available',
            occupant: null,
            licensePlate: null,
            startTime: null,
            duration: 0,
            hourlyRate: pricing.vip,
            carVisualIndex: 2
        });
    }

    // Zone C: EV Charging Slots (C1 to C8)
    for (let i = 1; i <= 8; i++) {
        slots.push({
            id: `C${i}`,
            zone: 'C',
            type: 'ev',
            status: 'available',
            occupant: null,
            licensePlate: null,
            startTime: null,
            duration: 0,
            hourlyRate: pricing.ev,
            carVisualIndex: 1
        });
    }
}

// Populate parking lot with initial sample data so the dashboard doesn't look empty on startup
function seedInitialState() {
    // Slot A2 occupied by Alice Parker
    const a2 = slots.find(s => s.id === 'A2');
    if (a2) {
        a2.status = 'occupied';
        a2.occupant = 'Alice Parker';
        a2.licensePlate = 'MH-12-PQ-9080';
        a2.duration = 4;
        a2.startTime = new Date(Date.now() - 1.5 * 3600 * 1000); // Parked 1.5 hrs ago
        a2.carVisualIndex = 4; // Silver car
    }

    // Slot B3 Pre-Booked (Reserved) by Bob Dylan
    const b3 = slots.find(s => s.id === 'B3');
    if (b3) {
        b3.status = 'reserved';
        b3.occupant = 'Bob Dylan';
        b3.licensePlate = 'DL-3C-AS-1122';
        b3.duration = 2;
        b3.startTime = new Date(); // Reserved just now
        b3.carVisualIndex = 2; // Golden car
    }

    // Slot C4 Occupied (Charging) by Elon Musk
    const c4 = slots.find(s => s.id === 'C4');
    if (c4) {
        c4.status = 'occupied';
        c4.occupant = 'Elon Musk';
        c4.licensePlate = 'TS-09-EV-2026';
        c4.duration = 5;
        c4.startTime = new Date(Date.now() - 0.5 * 3600 * 1000); // Charging for 30 mins
        c4.carVisualIndex = 1; // Cyan EV car
    }

    // Slot A6 Under Maintenance
    const a6 = slots.find(s => s.id === 'A6');
    if (a6) {
        a6.status = 'maintenance';
    }
    
    logActivity('system', 'Loaded initial pre-configured parking states.');
}

// --- EVENT BINDINGS ---
function setupEventListeners() {
    // Search Box
    document.getElementById('slot-search').addEventListener('input', (e) => {
        currentSearchQuery = e.target.value.trim().toLowerCase();
        renderGrid();
    });

    // Type Filter Selection
    document.getElementById('slot-type-filter').addEventListener('change', (e) => {
        currentTypeFilter = e.target.value;
        renderGrid();
    });

    // Status Filter Selection
    document.getElementById('slot-status-filter').addEventListener('change', (e) => {
        currentStatusFilter = e.target.value;
        renderGrid();
    });

    // Zone Floor tabs
    const tabs = document.querySelectorAll('.tab-btn');
    tabs.forEach(tab => {
        tab.addEventListener('click', (e) => {
            tabs.forEach(t => t.classList.remove('active'));
            tab.classList.add('active');
            selectedFloor = tab.getAttribute('data-floor');
            renderGrid();
        });
    });

    // Pre-book & Instant Park manual form
    const bookingForm = document.getElementById('booking-form');
    bookingForm.addEventListener('submit', (e) => {
        e.preventDefault();
        submitManualBooking('occupied');
    });

    document.getElementById('btn-submit-prebook').addEventListener('click', () => {
        if (validateBookingForm()) {
            submitManualBooking('reserved');
        }
    });

    // Simulator Toggle triggers
    document.getElementById('btn-toggle-sim').addEventListener('click', toggleSimulator);
    document.getElementById('sim-indicator-toggle').addEventListener('click', toggleSimulator);
    
    // Simulator Speed selector
    document.getElementById('sim-speed').addEventListener('change', (e) => {
        simSpeedMs = parseInt(e.target.value, 10);
        if (isSimulating) {
            // Restart simulator interval with new speed
            clearInterval(simInterval);
            simInterval = setInterval(simulatorTick, simSpeedMs);
            showToast(`Simulation interval adjusted to ${simSpeedMs / 1000}s`, 'info');
        }
    });

    // Apply Admin pricing settings
    document.getElementById('btn-save-pricing').addEventListener('click', () => {
        const base = parseFloat(document.getElementById('cfg-base-rate').value) || 5;
        const ev = parseFloat(document.getElementById('cfg-ev-rate').value) || 7;
        const vip = parseFloat(document.getElementById('cfg-vip-rate').value) || 8;
        
        pricing.general = base;
        pricing.ev = ev;
        pricing.vip = vip;

        // Propagate pricing to all available slots
        slots.forEach(slot => {
            if (slot.status === 'available') {
                slot.hourlyRate = pricing[slot.type];
            }
        });

        showToast("Pricing system rates updated successfully", "success");
        logActivity('system', `Updated Rates: General: $${base}/hr | EV: $${ev}/hr | VIP: $${vip}/hr`);
        renderGrid();
    });

    // Complete invoice billing releases vehicle
    document.getElementById('btn-complete-checkout').addEventListener('click', () => {
        if (activeCheckoutSlotId) {
            completeCheckout(activeCheckoutSlotId);
            closeModal('checkout-receipt-modal');
        }
    });
}

// Validate manual form fields before submitting
function validateBookingForm() {
    const plate = document.getElementById('plate-input').value.trim();
    const name = document.getElementById('name-input').value.trim();
    const duration = document.getElementById('duration-input').value;

    if (!plate || !name || !duration) {
        showToast("Please fill in all required form fields.", "error");
        return false;
    }
    return true;
}

// Submit manual form inputs to allocate a slot
function submitManualBooking(targetStatus) {
    const plate = document.getElementById('plate-input').value.trim().toUpperCase();
    const name = document.getElementById('name-input').value.trim();
    const type = document.getElementById('slot-type-select').value;
    const duration = parseInt(document.getElementById('duration-input').value, 10) || 2;

    // Find first available slot matching this type
    const freeSlot = slots.find(s => s.type === type && s.status === 'available');
    
    if (!freeSlot) {
        showToast(`No available ${type.toUpperCase()} spaces left!`, 'error');
        logActivity('danger', `Booking failed: Lot full for type ${type.toUpperCase()}`);
        return;
    }

    // Allocate Slot
    freeSlot.status = targetStatus;
    freeSlot.occupant = name;
    freeSlot.licensePlate = plate;
    freeSlot.duration = duration;
    freeSlot.startTime = new Date();
    
    // Choose random car drawing (except EV slot will show EV car, VIP gold)
    if (type === 'ev') freeSlot.carVisualIndex = 1;
    else if (type === 'vip') freeSlot.carVisualIndex = 2;
    else freeSlot.carVisualIndex = Math.floor(Math.random() * carSVGs.length);

    // Dynamic floating notification text
    spawnFloatingText(freeSlot.id, targetStatus === 'occupied' ? "+ Parked" : "+ Reserved", targetStatus === 'occupied' ? 'parked' : 'released');

    const statusVerb = targetStatus === 'occupied' ? 'checked-in' : 'pre-booked';
    showToast(`Slot ${freeSlot.id} successfully allocated to ${plate}!`, 'success');
    logActivity(targetStatus === 'occupied' ? 'info' : 'warning', `Manual Check: ${name} (${plate}) ${statusVerb} in Slot ${freeSlot.id} for ${duration} hrs.`);

    // Reset Form
    document.getElementById('booking-form').reset();
    document.getElementById('duration-input').value = 2; // reset default value

    // Re-render dashboard
    renderGrid();
    renderActiveSessions();
    updateAnalytics();
}

// --- RENDERING VIEWS ---

// Draw the dynamic grid of interactive slots
function renderGrid() {
    const grid = document.getElementById('parking-slots-grid');
    grid.innerHTML = '';

    // Filter Slots based on Search, Zone floor and Filters
    let filtered = slots;

    if (selectedFloor !== 'all') {
        filtered = filtered.filter(s => s.zone === selectedFloor);
    }

    if (currentTypeFilter !== 'all') {
        filtered = filtered.filter(s => s.type === currentTypeFilter);
    }

    if (currentStatusFilter !== 'all') {
        filtered = filtered.filter(s => s.status === currentStatusFilter);
    }

    if (currentSearchQuery) {
        filtered = filtered.filter(s => 
            s.id.toLowerCase().includes(currentSearchQuery) || 
            (s.licensePlate && s.licensePlate.toLowerCase().includes(currentSearchQuery)) ||
            (s.occupant && s.occupant.toLowerCase().includes(currentSearchQuery))
        );
    }

    if (filtered.length === 0) {
        grid.innerHTML = `<div style="grid-column: 1/-1; text-align: center; padding: 3rem; color: var(--text-muted); font-size: 0.9rem;">
            No parking slots match the selected filters.
        </div>`;
        return;
    }

    filtered.forEach(slot => {
        const slotEl = document.createElement('div');
        slotEl.className = `parking-slot ${slot.status}`;
        slotEl.id = `slot-card-${slot.id}`;
        
        // Add dynamic specialized borders
        if (slot.type === 'ev') slotEl.style.borderStyle = 'dashed';
        if (slot.type === 'vip') slotEl.style.borderStyle = 'dashed';

        // Slot Badge Elements
        let badgesHtml = '';
        if (slot.type === 'ev') {
            badgesHtml += `<span class="slot-badge ev" title="EV Charging Available">⚡</span>`;
        }
        if (slot.type === 'vip') {
            badgesHtml += `<span class="slot-badge vip" title="VIP / Disabled Reserved">⭐</span>`;
        }

        // Inner car graphic or empty slot marker
        let slotContentHtml = '';
        let footerText = '--';
        
        if (slot.status === 'available') {
            slotContentHtml = `
                <div class="slot-pulse"></div>
                <span class="slot-status-text">Available</span>
            `;
            footerText = `$${slot.hourlyRate.toFixed(2)}/hr`;
        } else if (slot.status === 'maintenance') {
            slotContentHtml = `
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="var(--text-muted)" stroke-width="2"><circle cx="12" cy="12" r="10"></circle><line x1="4.93" y1="4.93" x2="19.07" y2="19.07"></line></svg>
                <span class="slot-status-text" style="color: var(--text-muted)">Blocked</span>
            `;
            footerText = `Out of Order`;
        } else {
            // Occupied or reserved
            const carSVG = carSVGs[slot.carVisualIndex];
            slotContentHtml = `
                ${carSVG}
                <span class="slot-status-text">${slot.status === 'occupied' ? 'Parked' : 'Reserved'}</span>
            `;
            footerText = slot.licensePlate;
        }

        slotEl.innerHTML = `
            <div class="slot-header">
                <span class="slot-id">${slot.id}</span>
                <div class="slot-badges">${badgesHtml}</div>
            </div>
            <div class="slot-content">
                ${slotContentHtml}
            </div>
            <div class="slot-footer" title="${footerText}">${footerText}</div>
        `;

        // Click slot opens details modal
        slotEl.addEventListener('click', () => {
            openSlotDetails(slot.id);
        });

        grid.appendChild(slotEl);
    });
}

// Draw the right-hand panel of active vehicle session cards
function renderActiveSessions() {
    const container = document.getElementById('active-sessions-container');
    container.innerHTML = '';

    const activeSlots = slots.filter(s => s.status === 'occupied' || s.status === 'reserved');

    if (activeSlots.length === 0) {
        container.innerHTML = `
            <div class="empty-state">
                No active vehicle sessions or reservations currently.
            </div>
        `;
        return;
    }

    // Sort: occupied first, then reserved
    activeSlots.sort((a, b) => {
        if (a.status === 'occupied' && b.status === 'reserved') return -1;
        if (a.status === 'reserved' && b.status === 'occupied') return 1;
        return a.id.localeCompare(b.id);
    });

    activeSlots.forEach(slot => {
        const item = document.createElement('div');
        item.className = 'active-session-item';
        
        // Calculate dynamic elapsed hours
        const elapsedRealSec = slot.startTime ? (Date.now() - slot.startTime.getTime()) / 1000 : 0;
        // Simulation speed: 1 second = 10 minutes (600x)
        const elapsedSimMinutes = Math.floor((elapsedRealSec * 600) / 60);
        const hours = Math.floor(elapsedSimMinutes / 60);
        const mins = elapsedSimMinutes % 60;
        const timeDisplay = slot.status === 'reserved' ? 'Pre-booked' : `${hours}h ${mins}m elapsed`;
        
        const typeBadgeClass = slot.type === 'ev' ? 'ev' : (slot.type === 'vip' ? 'vip' : '');
        
        item.innerHTML = `
            <div class="session-info">
                <div class="session-header">
                    <span class="session-slot ${typeBadgeClass}">${slot.id}</span>
                    <span class="session-plate">${slot.licensePlate}</span>
                </div>
                <span class="session-owner" title="${slot.occupant}">Owner: ${slot.occupant}</span>
                <span class="session-timer">
                    <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline></svg>
                    <span class="time-count">${timeDisplay}</span>
                </span>
            </div>
            <div class="session-action">
                ${slot.status === 'reserved' 
                    ? `<button class="btn-release prebook" onclick="checkInReservedSlot('${slot.id}')">Park</button>` 
                    : `<button class="btn-release" onclick="startCheckout('${slot.id}')">Release</button>`}
            </div>
        `;
        container.appendChild(item);
    });
}

// Recalculates dashboard numbers, percentage charts, progress rings
function updateAnalytics() {
    const total = slots.length;
    const available = slots.filter(s => s.status === 'available').length;
    const occupied = slots.filter(s => s.status === 'occupied').length;
    const reserved = slots.filter(s => s.status === 'reserved').length;
    
    // Update elements
    document.getElementById('stat-total').textContent = total;
    document.getElementById('stat-available').textContent = available;
    document.getElementById('stat-occupied').textContent = occupied;
    document.getElementById('stat-reserved').textContent = reserved;
    document.getElementById('stat-revenue').textContent = `$${totalRevenue.toFixed(2)}`;

    // Occupancy Percentage progress ring circle
    const occupiedRatio = total > 0 ? (occupied + reserved) / total : 0;
    const filledPercentage = Math.round(occupiedRatio * 100);
    
    document.getElementById('occupancy-percentage').textContent = `${filledPercentage}%`;
    
    // Radial Progress ring calculations
    const circle = document.getElementById('occupancy-progress-circle');
    const radius = circle.r.baseVal.value;
    const circumference = radius * 2 * Math.PI;
    
    const offset = circumference - (occupiedRatio * circumference);
    circle.style.strokeDashoffset = offset;

    // Helper dynamic description text
    const helper = document.getElementById('occupancy-helper-text');
    if (filledPercentage === 0) {
        helper.textContent = "Lot is completely empty. Ready for arrivals.";
    } else if (filledPercentage < 40) {
        helper.textContent = "Normal operating levels. Plenty of spots open.";
    } else if (filledPercentage < 85) {
        helper.textContent = "Moderate congestion. Lots filling up steadily.";
    } else {
        helper.textContent = "⚠️ Critical Congestion! Parking lot almost filled.";
    }
}

// Keep countdown timer data ticking
function tickParkedTimers() {
    if (slots.filter(s => s.status === 'occupied').length > 0) {
        renderActiveSessions();
    }
}

// --- CONTROLLERS & ACTIONS ---

// Open detailed modal for slot clicked
function openSlotDetails(slotId) {
    const slot = slots.find(s => s.id === slotId);
    if (!slot) return;

    document.getElementById('modal-slot-title').textContent = `Parking Space Slot ${slot.id}`;
    
    // Status text badge
    const statusBadge = document.getElementById('modal-slot-status');
    statusBadge.innerHTML = `<span class="status-badge ${slot.status}">${slot.status}</span>`;

    // Type Display
    const typeMap = { general: "General Spaces", ev: "⚡ EV Charging space", vip: "⭐ VIP / Disabled premium" };
    document.getElementById('modal-slot-type').textContent = typeMap[slot.type] || slot.type;
    
    // Occupant Details
    document.getElementById('modal-slot-plate').textContent = slot.licensePlate || '--';
    document.getElementById('modal-slot-driver').textContent = slot.occupant || '--';
    document.getElementById('modal-slot-rate').textContent = `$${slot.hourlyRate.toFixed(2)}/hr`;

    // Duration timer display
    const durationEl = document.getElementById('modal-slot-duration');
    if (slot.status === 'occupied') {
        const elapsedSec = (Date.now() - slot.startTime.getTime()) / 1000;
        const simHours = (elapsedSec * 600) / 3600; // 1s = 10min -> multiplier is 600
        durationEl.textContent = `${simHours.toFixed(1)} hours parked`;
    } else if (slot.status === 'reserved') {
        durationEl.textContent = `Booked for ${slot.duration} hrs`;
    } else {
        durationEl.textContent = '--';
    }

    // Modal action buttons builder
    const actionsEl = document.getElementById('modal-slot-actions');
    actionsEl.innerHTML = '';

    if (slot.status === 'available') {
        actionsEl.innerHTML = `
            <button class="btn btn-primary" style="flex:1" onclick="focusManualCheckIn('${slot.id}')">Manually Park Here</button>
            <button class="btn btn-outline" style="padding: 0.5rem 1rem;" onclick="toggleMaintenanceState('${slot.id}', true)">Block</button>
        `;
    } else if (slot.status === 'maintenance') {
        actionsEl.innerHTML = `
            <button class="btn btn-primary" style="flex:1" onclick="toggleMaintenanceState('${slot.id}', false)">Enable Slot</button>
        `;
    } else if (slot.status === 'reserved') {
        actionsEl.innerHTML = `
            <button class="btn btn-primary" style="flex:1" onclick="checkInReservedSlot('${slot.id}')">Convert to Active Park</button>
            <button class="btn btn-outline" style="flex:1" onclick="cancelReservation('${slot.id}')">Cancel Booking</button>
        `;
    } else if (slot.status === 'occupied') {
        actionsEl.innerHTML = `
            <button class="btn btn-primary" style="flex:1" onclick="startCheckout('${slot.id}')">Process Check-Out & Release</button>
        `;
    }

    openModal('slot-details-modal');
}

// Admin blocks slot
function toggleMaintenanceState(slotId, isMaintenance) {
    const slot = slots.find(s => s.id === slotId);
    if (!slot) return;

    slot.status = isMaintenance ? 'maintenance' : 'available';
    slot.occupant = null;
    slot.licensePlate = null;
    slot.startTime = null;

    showToast(`Slot ${slot.id} status modified successfully.`, 'info');
    logActivity('system', `Slot ${slot.id} ${isMaintenance ? 'PLACED OUT OF SERVICE' : 'RESTORED TO SERVICE'}`);
    
    closeModal('slot-details-modal');
    renderGrid();
    updateAnalytics();
}

// Convert a reserved booking into fully parked vehicle
function checkInReservedSlot(slotId) {
    const slot = slots.find(s => s.id === slotId);
    if (!slot) return;

    slot.status = 'occupied';
    slot.startTime = new Date(); // Reset timer to start counting from parking check-in
    
    spawnFloatingText(slot.id, "+ Car Parked", 'parked');
    showToast(`Reservation activated. Car parked in Slot ${slot.id}!`, 'success');
    logActivity('success', `Check-in: Guest ${slot.occupant} (${slot.licensePlate}) has parked in reserved Slot ${slot.id}.`);

    closeModal('slot-details-modal');
    renderGrid();
    renderActiveSessions();
    updateAnalytics();
}

// Cancel reservation without charge
function cancelReservation(slotId) {
    const slot = slots.find(s => s.id === slotId);
    if (!slot) return;

    const guest = slot.occupant;
    const plate = slot.licensePlate;

    slot.status = 'available';
    slot.occupant = null;
    slot.licensePlate = null;
    slot.startTime = null;

    showToast(`Reservation for Slot ${slot.id} cancelled.`, 'info');
    logActivity('warning', `Cancelled: Pre-booking in Slot ${slot.id} for guest ${guest} (${plate}) has been cancelled.`);

    closeModal('slot-details-modal');
    renderGrid();
    renderActiveSessions();
    updateAnalytics();
}

// Quick fill form to allocate specific slot manually
function focusManualCheckIn(slotId) {
    closeModal('slot-details-modal');
    
    // Select correct type in dropdown
    const slot = slots.find(s => s.id === slotId);
    if (slot) {
        document.getElementById('slot-type-select').value = slot.type;
        document.getElementById('plate-input').focus();
        showToast(`Select slot details auto-filled. Complete License and Name fields.`, 'info');
    }
}

// Launch billing modal showing receipt
function startCheckout(slotId) {
    const slot = slots.find(s => s.id === slotId);
    if (!slot || slot.status !== 'occupied') return;

    activeCheckoutSlotId = slotId;
    closeModal('slot-details-modal');

    // Generate Invoice receipt codes
    const code = `SP-${Math.floor(1000 + Math.random() * 9000)}-${Math.floor(1000 + Math.random() * 9000)}`;
    document.getElementById('rcpt-code').textContent = code;
    document.getElementById('rcpt-plate').textContent = slot.licensePlate;
    document.getElementById('rcpt-owner').textContent = slot.occupant;
    
    const typeLabel = slot.type === 'ev' ? '⚡ EV Charging Slot' : (slot.type === 'vip' ? '⭐ VIP / Disabled Slot' : 'General Space');
    document.getElementById('rcpt-slot').textContent = `Slot ${slot.id} (${typeLabel})`;
    
    // Calculate simulated hours (1 real second = 10 simulated minutes)
    const elapsedRealSec = (Date.now() - slot.startTime.getTime()) / 1000;
    const simMins = (elapsedRealSec * 600) / 60;
    const simHours = Math.max(0.1, parseFloat((simMins / 60).toFixed(2))); // minimum billing 0.1 hours
    document.getElementById('rcpt-duration').textContent = `${simHours.toFixed(2)} Hours`;
    
    document.getElementById('rcpt-rate').textContent = `$${slot.hourlyRate.toFixed(2)} / hr`;
    
    // Fee calculations
    const totalFee = simHours * slot.hourlyRate;
    document.getElementById('rcpt-total').textContent = `$${totalFee.toFixed(2)}`;

    openModal('checkout-receipt-modal');
}

// Complete invoicing transaction, add money, free slot
function completeCheckout(slotId) {
    const slot = slots.find(s => s.id === slotId);
    if (!slot) return;

    const guest = slot.occupant;
    const plate = slot.licensePlate;

    // Calculate final actual simulated hours for final accounting
    const elapsedRealSec = (Date.now() - slot.startTime.getTime()) / 1000;
    const simMins = (elapsedRealSec * 600) / 60;
    const simHours = Math.max(0.1, parseFloat((simMins / 60).toFixed(2)));
    const totalFee = simHours * slot.hourlyRate;

    // Add to total earnings
    totalRevenue += totalFee;

    // Free Slot
    slot.status = 'available';
    slot.occupant = null;
    slot.licensePlate = null;
    slot.startTime = null;

    spawnFloatingText(slot.id, `-$${totalFee.toFixed(2)}`, 'released');
    showToast(`Slot ${slot.id} released. Revenue +$${totalFee.toFixed(2)}`, 'success');
    logActivity('danger', `Check-Out: Vehicle ${plate} exited Slot ${slot.id}. Driver ${guest} paid $${totalFee.toFixed(2)} for ${simHours.toFixed(2)} hrs.`);

    renderGrid();
    renderActiveSessions();
    updateAnalytics();
}

// --- TRAFFIC SIMULATOR ENGINE ---

// Starts/Stops simulator
function toggleSimulator() {
    isSimulating = !isSimulating;
    
    const panelBtn = document.getElementById('btn-toggle-sim');
    const panelBtnText = document.getElementById('sim-btn-text');
    const headerIndicator = document.getElementById('sim-indicator-toggle');
    const headerIndicatorText = document.getElementById('sim-status-text');

    if (isSimulating) {
        panelBtn.classList.remove('btn-primary');
        panelBtn.classList.add('btn-outline');
        panelBtnText.textContent = "Stop Simulator";
        
        headerIndicator.classList.add('active');
        headerIndicatorText.textContent = "Traffic Simulator: ON";

        // Setup ticking loop
        simInterval = setInterval(simulatorTick, simSpeedMs);
        
        showToast("AI Traffic Simulator Started", "success");
        logActivity('system', 'Automated Parking Traffic Simulator activated.');
    } else {
        panelBtn.classList.remove('btn-outline');
        panelBtn.classList.add('btn-primary');
        panelBtnText.textContent = "Launch Simulator";
        
        headerIndicator.classList.remove('active');
        headerIndicatorText.textContent = "Traffic Simulator: OFF";

        // Cancel looping ticks
        clearInterval(simInterval);
        simInterval = null;

        showToast("AI Traffic Simulator Stopped", "info");
        logActivity('system', 'Automated Parking Traffic Simulator deactivated.');
    }
}

// Ticks of simulation events
function simulatorTick() {
    const occupiedCount = slots.filter(s => s.status === 'occupied').length;
    const reservedCount = slots.filter(s => s.status === 'reserved').length;
    const availableCount = slots.filter(s => s.status === 'available').length;

    // Decision Weight Matrices:
    // If empty: Arrival highly likely
    // If full: Departure highly likely
    let actionType = 'arrival';
    const rand = Math.random();

    if (availableCount === 0) {
        actionType = 'departure';
    } else if (occupiedCount === 0 && reservedCount === 0) {
        actionType = 'arrival';
    } else {
        if (rand < 0.50) {
            actionType = 'arrival';
        } else if (rand < 0.85) {
            actionType = 'departure';
        } else {
            actionType = 'prebook';
        }
    }

    // Special Transition check: If reserved slot exists, 25% chance a pre-booked driver arrives
    if (reservedCount > 0 && Math.random() < 0.25) {
        actionType = 'reserved-arrival';
    }

    // Execute decision
    if (actionType === 'arrival') {
        // Pick random available slot
        const availSlots = slots.filter(s => s.status === 'available');
        if (availSlots.length === 0) return;
        const slot = availSlots[Math.floor(Math.random() * availSlots.length)];
        
        // Generate random occupant credentials
        const driver = mockDrivers[Math.floor(Math.random() * mockDrivers.length)];
        const plate = mockPlates[Math.floor(Math.random() * mockPlates.length)];
        const duration = Math.floor(2 + Math.random() * 6); // 2 to 8 simulated hours

        slot.status = 'occupied';
        slot.occupant = driver;
        slot.licensePlate = plate;
        slot.startTime = new Date();
        
        // Match specific car SVG indices
        if (slot.type === 'ev') slot.carVisualIndex = 1;
        else if (slot.type === 'vip') slot.carVisualIndex = 2;
        else slot.carVisualIndex = Math.floor(Math.random() * carSVGs.length);

        spawnFloatingText(slot.id, "+ Car Parked", 'parked');
        logActivity('info', `Sim Arrival: Vehicle ${plate} parked in Slot ${slot.id} (Driver: ${driver}).`);
        
    } else if (actionType === 'departure') {
        // Pick random occupied slot to checkout
        const occupSlots = slots.filter(s => s.status === 'occupied');
        if (occupSlots.length === 0) return;
        const slot = occupSlots[Math.floor(Math.random() * occupSlots.length)];

        // Compute simulated billing fee
        const elapsedRealSec = (Date.now() - slot.startTime.getTime()) / 1000;
        const simHours = Math.max(0.2, (elapsedRealSec * 600) / 3600);
        const fee = simHours * slot.hourlyRate;
        
        const plate = slot.licensePlate;
        const driver = slot.occupant;

        totalRevenue += fee;
        slot.status = 'available';
        slot.occupant = null;
        slot.licensePlate = null;
        slot.startTime = null;

        spawnFloatingText(slot.id, `-$${fee.toFixed(2)}`, 'released');
        logActivity('danger', `Sim Departure: Vehicle ${plate} checked out from Slot ${slot.id}. Paid $${fee.toFixed(2)} (Driver: ${driver}).`);

    } else if (actionType === 'prebook') {
        // Pick random available slot to reserve
        const availSlots = slots.filter(s => s.status === 'available');
        if (availSlots.length === 0) return;
        const slot = availSlots[Math.floor(Math.random() * availSlots.length)];

        const driver = mockDrivers[Math.floor(Math.random() * mockDrivers.length)];
        const plate = mockPlates[Math.floor(Math.random() * mockPlates.length)];
        const duration = Math.floor(1 + Math.random() * 4);

        slot.status = 'reserved';
        slot.occupant = driver;
        slot.licensePlate = plate;
        slot.duration = duration;
        slot.startTime = new Date();
        
        if (slot.type === 'ev') slot.carVisualIndex = 1;
        else if (slot.type === 'vip') slot.carVisualIndex = 2;
        else slot.carVisualIndex = Math.floor(Math.random() * carSVGs.length);

        spawnFloatingText(slot.id, "+ Reserved", 'released');
        logActivity('warning', `Sim Pre-Book: Slot ${slot.id} has been reserved in advance for ${plate} (Driver: ${driver}).`);

    } else if (actionType === 'reserved-arrival') {
        // Find a reserved slot to activate check-in
        const resSlots = slots.filter(s => s.status === 'reserved');
        if (resSlots.length === 0) return;
        const slot = resSlots[Math.floor(Math.random() * resSlots.length)];

        slot.status = 'occupied';
        slot.startTime = new Date(); // resets timer for parking check-in

        spawnFloatingText(slot.id, "+ Car Parked", 'parked');
        logActivity('success', `Sim Check-in: Pre-booked driver ${slot.occupant} (${slot.licensePlate}) checked into reserved Slot ${slot.id}.`);
    }

    // Refresh dashboard UI state
    renderGrid();
    renderActiveSessions();
    updateAnalytics();
}

// --- UTILITY VISUAL HELPER FUNCTIONS ---

// Update live clock displays
function updateClock() {
    const timeEl = document.getElementById('live-time');
    const now = new Date();
    timeEl.textContent = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
}

// Spawns beautiful floating text over slot cards during status change
function spawnFloatingText(slotId, text, type) {
    const card = document.getElementById(`slot-card-${slotId}`);
    if (!card) return;

    const overlay = document.createElement('div');
    overlay.className = `floating-overlay-text ${type}`;
    overlay.textContent = text;

    // Position overlay relative to the slot card center
    const rect = card.getBoundingClientRect();
    
    // Append to body and overlay on slot coordinates
    document.body.appendChild(overlay);
    overlay.style.left = `${window.scrollX + rect.left + rect.width / 2 - overlay.offsetWidth / 2}px`;
    overlay.style.top = `${window.scrollY + rect.top + rect.height / 3}px`;

    // Remove element after animation completes
    setTimeout(() => {
        overlay.remove();
    }, 1200);
}

// Push system notifications inside scrolling console log at bottom
function logActivity(type, message) {
    const term = document.getElementById('log-terminal-output');
    const now = new Date();
    const timeStr = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false });
    
    const line = document.createElement('div');
    line.className = `log-line ${type}`;
    line.innerHTML = `
        <span class="log-time">[${timeStr}]</span>
        <span class="log-text">${message}</span>
    `;

    term.appendChild(line);
    
    // Auto-scroll terminal logs to bottom
    term.scrollTop = term.scrollHeight;
}

// Trigger slide-in toast notifications
function showToast(message, type = 'info') {
    const container = document.getElementById('toast-container');
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;

    let icon = 'ℹ️';
    if (type === 'success') icon = '✅';
    if (type === 'error') icon = '❌';
    if (type === 'warning') icon = '⚠️';

    toast.innerHTML = `
        <div class="toast-icon">${icon}</div>
        <div class="toast-body">${message}</div>
    `;

    container.appendChild(toast);
    
    // Slide in
    setTimeout(() => toast.classList.add('show'), 50);
    
    // Slide out and remove
    setTimeout(() => {
        toast.classList.remove('show');
        setTimeout(() => toast.remove(), 400);
    }, 3800);
}

// Modal open/close actions
function openModal(modalId) {
    document.getElementById(modalId).classList.add('active');
}

function closeModal(modalId) {
    document.getElementById(modalId).classList.remove('active');
    if (modalId === 'checkout-receipt-modal') {
        activeCheckoutSlotId = null;
    }
}
