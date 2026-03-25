// --- Global Application State ---
// Starting mock data to make UI look active immediately
let totalCars = 1532;
let recentSpeeds = [45, 50, 42, 60, 55, 38, 41, 44, 48, 52]; // Used to calculate 5-minute trailing average
const maxDataPoints = 15; // Number of points shown on the line chart

const carTypes = ['Sedan', 'SUV', 'Pickup Truck', 'Motorcycle', 'Van/Bus'];
let typeCounts = [850, 420, 110, 100, 52];

let speedChart, typeChart;

// DOM Selectors
const timeEl = document.getElementById('currentTime');
const totalCarsEl = document.getElementById('totalCars');
const avgSpeedEl = document.getElementById('avgSpeed');
const trafficStatusEl = document.getElementById('trafficStatus');
const statusIconEl = document.getElementById('statusIcon');
const trafficCardEl = document.getElementById('trafficStatusCard');
const logsBody = document.getElementById('logsBody');

// Run Live Clock
setInterval(() => {
    const now = new Date();
    timeEl.textContent = `Live: ${now.toLocaleTimeString()}`;
}, 1000);

// Ensure clock shows instantly
const nowInit = new Date();
timeEl.textContent = `Live: ${nowInit.toLocaleTimeString()}`;

// Initialize Chart.js Dashboards
function initCharts() {
    // Elegant dark mode tooltip & typography defaults
    Chart.defaults.color = '#a0a5b1';
    Chart.defaults.font.family = "'Outfit', sans-serif";

    // -----------------------------------------------------------------
    // 1. Line Chart for Average Speeds
    // -----------------------------------------------------------------
    const speedCtx = document.getElementById('speedChart').getContext('2d');

    // Create soft gradient for beneath the line graph
    const gradient = speedCtx.createLinearGradient(0, 0, 0, 300);
    gradient.addColorStop(0, 'rgba(157, 78, 221, 0.4)'); // Purple Accent
    gradient.addColorStop(1, 'rgba(157, 78, 221, 0.0)');

    speedChart = new Chart(speedCtx, {
        type: 'line',
        data: {
            // Labeling mock timestamps
            labels: Array.from({ length: maxDataPoints }, (_, i) => `-${maxDataPoints - i}m`),
            datasets: [{
                label: 'Avg Speed (km/h)',
                data: [42, 45, 48, 46, 50, 52, 49, 45, 42, 40, ...recentSpeeds.slice(-5)],
                borderColor: '#9d4edd',
                backgroundColor: gradient,
                borderWidth: 3,
                tension: 0.4,       // Smooth curves
                fill: true,
                pointBackgroundColor: '#4cc9f0',
                pointBorderColor: '#fff',
                pointRadius: 4,
                pointHoverRadius: 7
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            scales: {
                y: {
                    beginAtZero: true,
                    max: 120, // Highway speed limit
                    grid: { color: 'rgba(255, 255, 255, 0.05)' }
                },
                x: {
                    grid: { display: false }
                }
            },
            plugins: {
                legend: { display: false },
                tooltip: { backgroundColor: 'rgba(15, 17, 35, 0.9)', padding: 10 }
            }
        }
    });

    // -----------------------------------------------------------------
    // 2. Doughnut Chart for Vehicle Classifications
    // -----------------------------------------------------------------
    const typeCtx = document.getElementById('typeChart').getContext('2d');
    typeChart = new Chart(typeCtx, {
        type: 'doughnut',
        data: {
            labels: carTypes,
            datasets: [{
                data: typeCounts,
                backgroundColor: [
                    '#4cc9f0', // Accent Blue
                    '#9d4edd', // Accent Purple
                    '#f72585', // Pink
                    '#ff9e00', // Orange
                    '#06d6a0'  // Green
                ],
                borderWidth: 0,
                hoverOffset: 6
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            cutout: '75%', // Make it thin and sleek
            plugins: {
                legend: {
                    position: 'right',
                    labels: {
                        color: '#fff',
                        usePointStyle: true,
                        padding: 20
                    }
                }
            }
        }
    });
}

// -----------------------------------------------------------------
// Simulation Logic: Acts as the live camera feed
// -----------------------------------------------------------------
function simulateCameraEvent() {
    // 1. Pick a random vehicle type
    const typeIdx = Math.floor(Math.random() * carTypes.length);
    const vehicleType = carTypes[typeIdx];
    typeCounts[typeIdx]++;
    totalCars++;

    // 2. Algorithm to simulate realistic traffic waves (flow vs jam)
    const timeBasedWave = Math.sin(Date.now() / 20000) * 30; // oscillates slowly
    const baseSpeed = 50;
    let instantSpeed = Math.floor(baseSpeed + timeBasedWave + (Math.random() * 20 - 10));

    // Boundary enforcement
    if (instantSpeed < 5) instantSpeed = 5;
    if (instantSpeed > 130) instantSpeed = 130;

    // 3. Update rolling arrays (representing 5-minute window)
    recentSpeeds.push(instantSpeed);
    if (recentSpeeds.length > 50) recentSpeeds.shift(); // Keep moving window

    // Calculate Average
    const avgSpeed = Math.round(recentSpeeds.reduce((a, b) => a + b, 0) / recentSpeeds.length);

    // 4. Update the Interface
    updateDashboard(avgSpeed, instantSpeed, vehicleType);

    // Continue simulation with random interval (1.5s to 4s representing cars passing)
    setTimeout(simulateCameraEvent, Math.random() * 2500 + 1500);
}

// -----------------------------------------------------------------
// UI Updater Function
// -----------------------------------------------------------------
function updateDashboard(avgSpeed, instantSpeed, vehicleType) {
    // 1. Update Core Stats
    totalCarsEl.textContent = totalCars.toLocaleString();

    // Smooth number counting transition
    animateValue(avgSpeedEl, parseInt(avgSpeedEl.textContent) || 0, avgSpeed, 600);

    // 2. Determine Traffic Status Rule (Threshold = 40km/h)
    const isJam = avgSpeed <= 40;

    if (isJam) {
        trafficStatusEl.textContent = 'Traffic Jam';
        trafficStatusEl.className = 'stat-value text-status status-jam';
        statusIconEl.className = 'stat-icon red';
        statusIconEl.innerHTML = '<i class="fa-solid fa-triangle-exclamation"></i>';
        trafficCardEl.style.boxShadow = '0 0 40px rgba(239, 71, 111, 0.4)';
    } else {
        trafficStatusEl.textContent = 'Flowing';
        trafficStatusEl.className = 'stat-value text-status status-flow';
        statusIconEl.className = 'stat-icon green';
        statusIconEl.innerHTML = '<i class="fa-solid fa-road-circle-check"></i>';
        trafficCardEl.style.boxShadow = '0 8px 32px 0 rgba(0, 0, 0, 0.3)';
    }

    // 3. Update Charts
    const chartData = speedChart.data.datasets[0].data;
    chartData.push(avgSpeed);
    if (chartData.length > maxDataPoints) chartData.shift(); // remove oldest point
    speedChart.update('none'); // Update without full reload animation for smooth lines

    typeChart.data.datasets[0].data = typeCounts;
    typeChart.update('none');

    // 4. Append to Recent Detections Log
    addToTable(vehicleType, instantSpeed);
}

// Build table rows
function addToTable(vehicleType, speed) {
    // Status depends on the immediate speed of the vehicle
    const isSlow = speed <= 40;
    const badgeClass = isSlow ? 'badge-slow' : 'badge-normal';
    const statusText = isSlow ? 'Slow Speed' : 'Optimal';

    const tr = document.createElement('tr');
    tr.className = 'new-row';
    tr.innerHTML = `
        <td>${new Date().toLocaleTimeString()}</td>
        <td>${vehicleType}</td>
        <td><strong>${speed}</strong> km/h</td>
        <td><span class="badge ${badgeClass}">${statusText}</span></td>
    `;

    logsBody.prepend(tr);

    // Keep list clean, top 6 entries only
    if (logsBody.children.length > 6) {
        logsBody.removeChild(logsBody.lastChild);
    }
}

// -----------------------------------------------------------------
// Helper: Smooth counting animation for numbers
// -----------------------------------------------------------------
function animateValue(obj, start, end, duration) {
    let startTimestamp = null;
    const step = (timestamp) => {
        if (!startTimestamp) startTimestamp = timestamp;
        const progress = Math.min((timestamp - startTimestamp) / duration, 1);
        obj.textContent = Math.floor(progress * (end - start) + start);
        if (progress < 1) {
            window.requestAnimationFrame(step);
        }
    };
    window.requestAnimationFrame(step);
}

// -----------------------------------------------------------------
// Initialization
// -----------------------------------------------------------------
window.addEventListener('DOMContentLoaded', () => {
    initCharts();

    // Hydrate tables with initial blank state
    updateDashboard(48, 48, 'Sedan');

    // Start live simulation loop
    setTimeout(simulateCameraEvent, 2000);
});
