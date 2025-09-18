# Tides Information Web Application

A comprehensive single-page web application that provides real-time tide information for the nearest coast to your location.

## Features

### Core Functionality
- **Automatic Location Detection**: Uses browser geolocation to find your current position
- **Nearest Coast Identification**: Calculates and displays the closest coastal tide station
- **Real-time Tide Data**: Shows next high and low tide times with heights and countdowns
- **Interactive Map**: Displays your location and the nearest coast using Leaflet.js
- **24-Hour Timeline**: Visual tide chart showing tide patterns throughout the day

### Novel Features
1. **Best Fishing Times**: Calculates optimal fishing windows based on tide patterns
2. **Tide Alerts**: Customizable notifications before tide events (15min, 30min, 1hr)
3. **Weather Conditions**: Current weather data including wind, temperature, and wave height

### Technical Features
- **Local Storage**: Saves your location for faster loading on return visits
- **Responsive Design**: Works on desktop, tablet, and mobile devices
- **Time Zone Handling**: Correctly displays times based on your location using Moment.js
- **Error Handling**: Graceful fallbacks for location and data access issues

## Libraries Used
- **Leaflet.js**: Interactive maps
- **Moment.js**: Date/time handling and timezone support
- **Font Awesome**: Icons
- **Chart.js**: Tide visualization

## Usage
1. Open `index.html` in a web browser
2. Allow location access when prompted
3. View tide information for your nearest coast
4. Enable notifications for tide alerts
5. Check fishing times and weather conditions

## Files
- `index.html`: Main application structure
- `styles.css`: Responsive styling and animations
- `script.js`: Core application logic and API integration
- `README.md`: This documentation

## Browser Compatibility
- Chrome 60+
- Firefox 55+
- Safari 12+
- Edge 79+

Requires geolocation API support and modern JavaScript features.