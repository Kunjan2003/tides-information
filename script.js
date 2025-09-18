class TidesApp {
    constructor() {
        this.userLocation = null;
        this.nearestCoast = null;
        this.tideData = null;
        this.map = null;
        this.alertTimeouts = [];
        this.countdownInterval = null;
        this.init();
    }

    init() {
        this.updateCurrentTime();
        setInterval(() => this.updateCurrentTime(), 1000);
        this.setupEventListeners();
        this.loadSavedLocation();
    }

    setupEventListeners() {
        document.addEventListener('click', (e) => {
            if (e.target.id === 'refreshLocation') this.getCurrentLocation();
            if (e.target.id === 'clearStorage') this.clearStorage();
            if (e.target.id === 'retryBtn') this.start();
        });
        document.addEventListener('change', (e) => {
            if (e.target.id === 'enableAlerts') this.toggleAlerts(e.target.checked);
        });
    }

    updateCurrentTime() {
        const now = moment();
        document.getElementById('currentTime').textContent = now.format('dddd, MMMM Do YYYY, h:mm:ss A');
    }

    async start() {
        try {
            this.showLoading();
            await this.getCurrentLocation();
            await this.findNearestCoast();
            await this.fetchTideData();
            await this.fetchWeatherData();
            this.displayTideInfo();
            this.calculateFishingTimes();
            this.drawTideChart();
            this.showMainContent();
            // Initialize map after content is shown
            setTimeout(() => this.initMap(), 200);
        } catch (error) {
            console.error('Error:', error);
            this.showError(error.message);
        }
    }

    loadSavedLocation() {
        const saved = localStorage.getItem('userLocation');
        if (saved) {
            this.userLocation = JSON.parse(saved);
            this.start();
        } else {
            this.getCurrentLocation().then(() => {
                this.start();
            }).catch(error => {
                this.showError(error.message);
            });
        }
    }

    async getCurrentLocation() {
        return new Promise((resolve, reject) => {
            if (!navigator.geolocation) {
                reject(new Error('Geolocation not supported'));
                return;
            }

            navigator.geolocation.getCurrentPosition(
                (position) => {
                    this.userLocation = {
                        lat: position.coords.latitude,
                        lng: position.coords.longitude
                    };
                    localStorage.setItem('userLocation', JSON.stringify(this.userLocation));
                    resolve();
                },
                (error) => {
                    let errorMessage;
                    switch(error.code) {
                        case error.PERMISSION_DENIED:
                            errorMessage = 'Location access denied. Please allow location access and refresh.';
                            break;
                        case error.POSITION_UNAVAILABLE:
                            errorMessage = 'Location unavailable. Please check your GPS/location settings.';
                            break;
                        case error.TIMEOUT:
                            errorMessage = 'Location request timed out. Please try again.';
                            break;
                        default:
                            errorMessage = 'Location error. Please try again.';
                            break;
                    }
                    reject(new Error(errorMessage));
                },
                { enableHighAccuracy: true, timeout: 15000, maximumAge: 60000 }
            );
        });
    }

    async findNearestCoast() {
        // Simulate finding nearest coast with mock data
        const coasts = [
            { name: 'Santa Monica Beach', lat: 34.0195, lng: -118.4912, station: '9410840' },
            { name: 'Miami Beach', lat: 25.7617, lng: -80.1918, station: '8723214' },
            { name: 'Coney Island', lat: 40.5755, lng: -73.9707, station: '8518750' },
            { name: 'Golden Gate Bridge', lat: 37.8199, lng: -122.4783, station: '9414290' },
            { name: 'Virginia Beach', lat: 36.8529, lng: -75.9780, station: '8638610' }
        ];

        let nearest = coasts[0];
        let minDistance = this.calculateDistance(this.userLocation.lat, this.userLocation.lng, nearest.lat, nearest.lng);

        coasts.forEach(coast => {
            const distance = this.calculateDistance(this.userLocation.lat, this.userLocation.lng, coast.lat, coast.lng);
            if (distance < minDistance) {
                minDistance = distance;
                nearest = coast;
            }
        });

        this.nearestCoast = nearest;
        document.getElementById('coastName').textContent = nearest.name;
        document.getElementById('coastLocation').textContent = `${nearest.lat.toFixed(4)}, ${nearest.lng.toFixed(4)}`;
    }

    calculateDistance(lat1, lng1, lat2, lng2) {
        const R = 6371;
        const dLat = (lat2 - lat1) * Math.PI / 180;
        const dLng = (lng2 - lng1) * Math.PI / 180;
        const a = Math.sin(dLat/2) * Math.sin(dLat/2) + Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * Math.sin(dLng/2) * Math.sin(dLng/2);
        return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
    }

    async fetchTideData() {
        // Mock tide data - in real app, use NOAA API or similar
        const now = moment();
        const tides = [];
        
        for (let i = 0; i < 8; i++) {
            const time = now.clone().add(i * 6, 'hours');
            tides.push({
                time: time.toISOString(),
                height: Math.sin(i * Math.PI / 2) * 3 + 4,
                type: i % 2 === 0 ? 'high' : 'low'
            });
        }

        this.tideData = tides;
    }

    async fetchWeatherData() {
        // Mock weather data
        this.weatherData = {
            temperature: Math.round(Math.random() * 20 + 60),
            windSpeed: Math.round(Math.random() * 15 + 5),
            windDirection: ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'][Math.floor(Math.random() * 8)],
            visibility: Math.round(Math.random() * 5 + 5),
            waveHeight: (Math.random() * 3 + 1).toFixed(1)
        };
    }

    displayTideInfo() {
        const now = moment();
        const nextHigh = this.tideData.find(tide => moment(tide.time).isAfter(now) && tide.type === 'high');
        const nextLow = this.tideData.find(tide => moment(tide.time).isAfter(now) && tide.type === 'low');

        if (nextHigh) {
            const highTime = moment(nextHigh.time);
            document.getElementById('highTideTime').textContent = highTime.format('h:mm A');
            document.getElementById('highTideHeight').textContent = `${nextHigh.height.toFixed(1)} ft`;
            this.updateCountdown('highTideCountdown', highTime);
        }

        if (nextLow) {
            const lowTime = moment(nextLow.time);
            document.getElementById('lowTideTime').textContent = lowTime.format('h:mm A');
            document.getElementById('lowTideHeight').textContent = `${nextLow.height.toFixed(1)} ft`;
            this.updateCountdown('lowTideCountdown', lowTime);
        }

        // Update weather info
        const weatherHtml = `
            <div class="weather-item"><span>Temperature:</span><span>${this.weatherData.temperature}°F</span></div>
            <div class="weather-item"><span>Wind:</span><span>${this.weatherData.windSpeed} mph ${this.weatherData.windDirection}</span></div>
            <div class="weather-item"><span>Visibility:</span><span>${this.weatherData.visibility} miles</span></div>
            <div class="weather-item"><span>Wave Height:</span><span>${this.weatherData.waveHeight} ft</span></div>
        `;
        document.getElementById('weatherInfo').innerHTML = weatherHtml;

        if (this.countdownInterval) clearInterval(this.countdownInterval);
        this.countdownInterval = setInterval(() => {
            if (nextHigh) this.updateCountdown('highTideCountdown', moment(nextHigh.time));
            if (nextLow) this.updateCountdown('lowTideCountdown', moment(nextLow.time));
        }, 1000);
    }

    updateCountdown(elementId, targetTime) {
        const now = moment();
        const diff = targetTime.diff(now);
        
        if (diff <= 0) {
            document.getElementById(elementId).textContent = 'Now';
            return;
        }

        const duration = moment.duration(diff);
        const hours = Math.floor(duration.asHours());
        const minutes = duration.minutes();
        
        document.getElementById(elementId).textContent = `in ${hours}h ${minutes}m`;
    }

    calculateFishingTimes() {
        const now = moment();
        const fishingTimes = [];

        // Best fishing times are typically 2 hours before and after high/low tides
        this.tideData.forEach(tide => {
            const tideTime = moment(tide.time);
            if (tideTime.isAfter(now) && tideTime.isBefore(now.clone().add(24, 'hours'))) {
                const quality = tide.type === 'high' ? 'excellent' : 'good';
                fishingTimes.push({
                    time: tideTime.format('h:mm A'),
                    type: tide.type,
                    quality: quality,
                    description: `${quality.charAt(0).toUpperCase() + quality.slice(1)} fishing around ${tide.type} tide`
                });
            }
        });

        const fishingHtml = fishingTimes.map(time => 
            `<div class="fishing-time ${time.quality}">
                <strong>${time.time}</strong> - ${time.description}
            </div>`
        ).join('');

        document.getElementById('fishingTimes').innerHTML = fishingHtml || '<p>No optimal fishing times in next 24 hours</p>';
    }

    drawTideChart() {
        const canvas = document.getElementById('tideChart');
        const ctx = canvas.getContext('2d');
        const width = canvas.width;
        const height = canvas.height;

        ctx.clearRect(0, 0, width, height);

        // Draw grid
        ctx.strokeStyle = '#e0e0e0';
        ctx.lineWidth = 1;
        for (let i = 0; i <= 10; i++) {
            const y = (height / 10) * i;
            ctx.beginPath();
            ctx.moveTo(0, y);
            ctx.lineTo(width, y);
            ctx.stroke();
        }

        // Draw tide curve
        ctx.strokeStyle = '#3498db';
        ctx.lineWidth = 3;
        ctx.beginPath();

        const pointsPerHour = 10;
        const totalPoints = 24 * pointsPerHour;
        
        for (let i = 0; i <= totalPoints; i++) {
            const x = (width / totalPoints) * i;
            const hour = (i / pointsPerHour);
            const tideHeight = Math.sin((hour * Math.PI) / 6) * 2 + 4;
            const y = height - ((tideHeight / 8) * height);
            
            if (i === 0) {
                ctx.moveTo(x, y);
            } else {
                ctx.lineTo(x, y);
            }
        }
        ctx.stroke();

        // Draw current time indicator
        const now = moment();
        const currentHour = now.hour() + now.minute() / 60;
        const currentX = (width / 24) * currentHour;
        
        ctx.strokeStyle = '#e74c3c';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(currentX, 0);
        ctx.lineTo(currentX, height);
        ctx.stroke();

        // Add labels
        ctx.fillStyle = '#2c3e50';
        ctx.font = '12px Arial';
        ctx.fillText('High', 10, 20);
        ctx.fillText('Low', 10, height - 10);
        ctx.fillText('Now', currentX + 5, 20);
    }

    initMap() {
        try {
            if (this.map) {
                this.map.remove();
            }

            // Ensure map container exists and is visible
            const mapContainer = document.getElementById('map');
            if (!mapContainer) {
                console.error('Map container not found');
                return;
            }

            // Initialize map with proper options
            this.map = L.map('map', {
                center: [this.nearestCoast.lat, this.nearestCoast.lng],
                zoom: 10,
                zoomControl: true,
                attributionControl: true
            });
            
            // Add tile layer
            L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
                attribution: '© OpenStreetMap contributors',
                maxZoom: 18
            }).addTo(this.map);

            // Add coast marker
            L.marker([this.nearestCoast.lat, this.nearestCoast.lng])
                .addTo(this.map)
                .bindPopup(`<b>${this.nearestCoast.name}</b><br>Nearest tide station`)
                .openPopup();

            // Add user location marker if available
            if (this.userLocation) {
                L.marker([this.userLocation.lat, this.userLocation.lng])
                    .addTo(this.map)
                    .bindPopup('Your location');
            }

            // Force map to resize after initialization
            setTimeout(() => {
                this.map.invalidateSize();
            }, 100);

        } catch (error) {
            console.error('Error initializing map:', error);
            document.getElementById('map').innerHTML = '<p style="padding: 20px; text-align: center; color: #666;">Map could not be loaded. Please refresh the page.</p>';
        }
    }

    toggleAlerts(enabled) {
        if (enabled) {
            this.setupTideAlerts();
            document.getElementById('alertStatus').innerHTML = '<div class="alert-active">Alerts enabled</div>';
        } else {
            this.clearAlerts();
            document.getElementById('alertStatus').innerHTML = '';
        }
    }

    setupTideAlerts() {
        if (!('Notification' in window)) return;

        if (Notification.permission !== 'granted') {
            Notification.requestPermission();
        }

        const alertMinutes = parseInt(document.getElementById('alertTime').value);
        const now = moment();

        this.tideData.forEach(tide => {
            const tideTime = moment(tide.time);
            const alertTime = tideTime.clone().subtract(alertMinutes, 'minutes');
            
            if (alertTime.isAfter(now)) {
                const timeout = setTimeout(() => {
                    new Notification('Tide Alert', {
                        body: `${tide.type.charAt(0).toUpperCase() + tide.type.slice(1)} tide in ${alertMinutes} minutes at ${this.nearestCoast.name}`,
                        icon: 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path fill="blue" d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2z"/></svg>'
                    });
                }, alertTime.diff(now));
                
                this.alertTimeouts.push(timeout);
            }
        });
    }

    clearAlerts() {
        this.alertTimeouts.forEach(timeout => clearTimeout(timeout));
        this.alertTimeouts = [];
    }

    clearStorage() {
        localStorage.removeItem('userLocation');
        location.reload();
    }

    showLoading() {
        document.getElementById('loading').style.display = 'block';
        document.getElementById('mainContent').style.display = 'none';
        document.getElementById('error').style.display = 'none';
    }

    showMainContent() {
        document.getElementById('loading').style.display = 'none';
        document.getElementById('mainContent').style.display = 'block';
        document.getElementById('error').style.display = 'none';
    }

    showError(message) {
        document.getElementById('loading').style.display = 'none';
        document.getElementById('mainContent').style.display = 'none';
        document.getElementById('error').style.display = 'block';
        document.getElementById('errorMessage').textContent = message;
    }
}

// Initialize app when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    new TidesApp();
});