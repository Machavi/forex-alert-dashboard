// Forex price simulation data
const forexData = {
    'EUR/USD': {
        price: 1.0850,
        volatility: 0.0005,
        trend: 0.0001
    },
    'GBP/USD': {
        price: 1.2650,
        volatility: 0.0008,
        trend: -0.0002
    },
    'USD/JPY': {
        price: 145.25,
        volatility: 0.15,
        trend: 0.05
    },
    'USD/CHF': {
        price: 0.9180,
        volatility: 0.0004,
        trend: 0.0001
    },
    'AUD/USD': {
        price: 0.6720,
        volatility: 0.0006,
        trend: -0.0001
    }
};

// Store alerts for checking
let userAlerts = [];

// Price update function
function updatePrices() {
    const priceCards = document.querySelectorAll('.price-card');
    
    priceCards.forEach(card => {
        const pairElement = card.querySelector('h3');
        const priceElement = card.querySelector('.price');
        const changeElement = card.querySelector('.price-change');
        
        if (!pairElement || !priceElement) return;
        
        const pair = pairElement.textContent;
        const currentData = forexData[pair];
        
        if (currentData) {
            // Generate realistic price movement
            const change = (Math.random() - 0.5) * 2 * currentData.volatility + currentData.trend;
            currentData.price += change;
            
            // Ensure price stays within reasonable bounds
            if (pair === 'USD/JPY') {
                currentData.price = Math.max(140, Math.min(150, currentData.price));
            } else {
                currentData.price = Math.max(0.5, Math.min(2.0, currentData.price));
            }
            
            // Add loading animation
            priceElement.classList.add('price-loading');
            
            setTimeout(() => {
                // Update price display
                if (pair === 'USD/JPY') {
                    priceElement.textContent = `¥${currentData.price.toFixed(2)}`;
                } else {
                    priceElement.textContent = `$${currentData.price.toFixed(4)}`;
                }
                
                // Update price change indicator
                if (changeElement) {
                    const changePercent = (change / (currentData.price - change) * 100).toFixed(2);
                    changeElement.textContent = `${change > 0 ? '+' : ''}${changePercent}%`;
                    changeElement.className = `price-change ${change > 0 ? 'positive' : 'negative'}`;
                }
                
                // Add price animation based on direction
                priceElement.classList.remove('price-loading');
                priceElement.classList.add(change > 0 ? 'price-up' : 'price-down');
                
                setTimeout(() => {
                    priceElement.classList.remove('price-up', 'price-down');
                }, 500);
                
                // Check alerts
                checkAlerts(pair, currentData.price);
                
            }, 300); // Small delay for loading effect
        }
    });
}

// Alert checking function
function checkAlerts(pair, currentPrice) {
    userAlerts.forEach((alert, index) => {
        if (alert.pair === pair && !alert.triggered) {
            const target = parseFloat(alert.target);
            
            // Check if price target is reached (with small tolerance)
            if (Math.abs(currentPrice - target) <= 0.0010) {
                alert.triggered = true;
                showPriceAlert(pair, currentPrice, target);
                updateAlertStatus(index);
            }
        }
    });
}

// Show price alert notification
function showPriceAlert(pair, currentPrice, targetPrice) {
    // Browser notification
    if (Notification.permission === 'granted') {
        new Notification('🚨 Forex Alert Triggered!', {
            body: `${pair} reached $${targetPrice.toFixed(4)} (Current: $${currentPrice.toFixed(4)})`,
            icon: '/static/favicon.ico',
            requireInteraction: true
        });
    }
    
    // Visual alert on page
    showVisualAlert(pair, currentPrice, targetPrice);
    
    // Sound alert (optional)
    playAlertSound();
}

// Visual alert popup
function showVisualAlert(pair, currentPrice, targetPrice) {
    const alertDiv = document.createElement('div');
    alertDiv.className = 'alert-popup';
    alertDiv.innerHTML = `
        <div class="alert-popup-content">
            <h3>🎯 Alert Triggered!</h3>
            <p><strong>${pair}</strong> reached your target price</p>
            <p>Target: $${targetPrice.toFixed(4)}</p>
            <p>Current: $${currentPrice.toFixed(4)}</p>
            <button onclick="closeAlert(this)">Close</button>
        </div>
    `;
    
    document.body.appendChild(alertDiv);
    
    // Auto close after 10 seconds
    setTimeout(() => {
        if (alertDiv.parentNode) {
            alertDiv.remove();
        }
    }, 10000);
}

// Close alert popup
function closeAlert(button) {
    button.closest('.alert-popup').remove();
}

// Play alert sound
function playAlertSound() {
    // Create audio context for beep sound
    try {
        const audioContext = new (window.AudioContext || window.webkitAudioContext)();
        const oscillator = audioContext.createOscillator();
        const gainNode = audioContext.createGain();
        
        oscillator.connect(gainNode);
        gainNode.connect(audioContext.destination);
        
        oscillator.frequency.value = 800;
        oscillator.type = 'sine';
        
        gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.5);
        
        oscillator.start(audioContext.currentTime);
        oscillator.stop(audioContext.currentTime + 0.5);
    } catch (e) {
        console.log('Audio not supported');
    }
}

// Update alert status in UI
function updateAlertStatus(alertIndex) {
    const alertCards = document.querySelectorAll('.alert-card');
    if (alertCards[alertIndex]) {
        const statusElement = alertCards[alertIndex].querySelector('.status');
        if (statusElement) {
            statusElement.textContent = 'Triggered ✅';
            statusElement.className = 'status triggered';
        }
    }
}

// Form submission handling
function setupFormHandler() {
    const form = document.getElementById('alertForm');
    if (form) {
        form.addEventListener('submit', function(e) {
            e.preventDefault();
            
            const formData = new FormData(form);
            const pair = formData.get('pair');
            const targetPrice = parseFloat(formData.get('target_price'));
            
            // Add to local alerts array
            userAlerts.push({
                pair: pair,
                target: targetPrice,
                triggered: false,
                timestamp: new Date()
            });
            
            // Submit to server
            fetch('/create_alert', {
                method: 'POST',
                body: formData
            })
            .then(response => response.json())
            .then(data => {
                if (data.success) {
                    showSuccessMessage('Alert created successfully!');
                    form.reset();
                }
            })
            .catch(error => {
                console.error('Error:', error);
                showSuccessMessage('Alert saved locally!');
            });
        });
    }
}

// Show success message
function showSuccessMessage(message) {
    const successDiv = document.createElement('div');
    successDiv.className = 'success-message';
    successDiv.textContent = message;
    
    const form = document.getElementById('alertForm');
    if (form) {
        form.parentNode.insertBefore(successDiv, form.nextSibling);
        
        setTimeout(() => {
            successDiv.remove();
        }, 3000);
    }
}

// Request notification permission
function requestNotificationPermission() {
    if ('Notification' in window && Notification.permission === 'default') {
        Notification.requestPermission().then(permission => {
            if (permission === 'granted') {
                console.log('Notifications enabled');
            }
        });
    }
}

// Market status indicator
function updateMarketStatus() {
    const now = new Date();
    const day = now.getDay();
    const hour = now.getHours();
    
    // Simple market hours check (Monday-Friday, 9AM-5PM)
    const isMarketOpen = day >= 1 && day <= 5 && hour >= 9 && hour < 17;
    
    const statusElement = document.getElementById('market-status');
    if (statusElement) {
        statusElement.textContent = isMarketOpen ? '🟢 Market Open' : '🔴 Market Closed';
        statusElement.className = isMarketOpen ? 'market-open' : 'market-closed';
    }
}

// Price trend analysis
function addTrendIndicators() {
    const priceCards = document.querySelectorAll('.price-card');
    
    priceCards.forEach(card => {
        const pair = card.querySelector('h3').textContent;
        const data = forexData[pair];
        
        if (data && data.trend) {
            const trendElement = document.createElement('div');
            trendElement.className = 'trend-indicator';
            
            if (data.trend > 0) {
                trendElement.innerHTML = '📈 <span class="trend-up">Bullish</span>';
            } else if (data.trend < 0) {
                trendElement.innerHTML = '📉 <span class="trend-down">Bearish</span>';
            } else {
                trendElement.innerHTML = '➡️ <span class="trend-neutral">Neutral</span>';
            }
            
            card.appendChild(trendElement);
        }
    });
}

// Initialize everything when page loads
document.addEventListener('DOMContentLoaded', function() {
    console.log('🚀 Forex Alert App Initialized');
    
    // Setup form handling
    setupFormHandler();
    
    // Request notification permission
    requestNotificationPermission();
    
    // Add trend indicators
    addTrendIndicators();
    
    // Update market status
    updateMarketStatus();
    
    // Start price updates
    updatePrices(); // Initial update
    setInterval(updatePrices, 3000); // Update every 3 seconds
    
    // Update market status every minute
    setInterval(updateMarketStatus, 60000);
    
    console.log('✅ Live price simulation started');
});

// Price chart simulation (optional enhancement)
function createMiniChart(pair, containerId) {
    const canvas = document.getElementById(containerId);
    if (!canvas) return;
    
    const ctx = canvas.getContext('2d');
    const prices = [];
    const maxPoints = 50;
    
    // Generate initial price history
    let currentPrice = forexData[pair].price;
    for (let i = 0; i < maxPoints; i++) {
        prices.push(currentPrice + (Math.random() - 0.5) * forexData[pair].volatility * 10);
    }
    
    function drawChart() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        ctx.strokeStyle = '#667eea';
        ctx.lineWidth = 2;
        ctx.beginPath();
        
        const width = canvas.width;
        const height = canvas.height;
        const step = width / (prices.length - 1);
        
        const minPrice = Math.min(...prices);
        const maxPrice = Math.max(...prices);
        const priceRange = maxPrice - minPrice || 0.001;
        
        prices.forEach((price, index) => {
            const x = index * step;
            const y = height - ((price - minPrice) / priceRange) * height;
            
            if (index === 0) {
                ctx.moveTo(x, y);
            } else {
                ctx.lineTo(x, y);
            }
        });
        
        ctx.stroke();
    }
    
    // Update chart with new prices
    setInterval(() => {
        prices.shift();
        prices.push(forexData[pair].price);
        drawChart();
    }, 3000);
    
    drawChart();
}