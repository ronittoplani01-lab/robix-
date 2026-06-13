# Weather Dashboard

A modern, responsive weather dashboard that fetches real-time data from the OpenWeatherMap API.

## 🌤️ Features

### Current Weather Display
- Real-time temperature and weather conditions
- "Feels like" temperature
- Humidity, wind speed, and atmospheric pressure
- Visibility and cloud coverage
- Min/Max temperature
- Sunrise time

### Forecasts
- 5-day weather forecast with daily summaries
- 24-hour hourly forecast with detailed data
- Weather icons and descriptions
- Wind speed and precipitation data

### Additional Features
- UV Index tracking with health recommendations
- Air Quality Index (AQI) monitoring
- Precipitation information
- Geolocation-based weather (automatic on first load)
- City search with autocomplete suggestions
- Recent searches stored in localStorage
- Responsive design (desktop, tablet, mobile)
- Smooth animations and transitions

## 🚀 Setup Instructions

### 1. Get Your API Key

1. Visit [OpenWeatherMap API](https://openweathermap.org/api)
2. Sign up for a free account
3. Navigate to API keys section
4. Copy your API key

### 2. Configure the Dashboard

1. Open `script.js`
2. Find this line at the top:
   ```javascript
   const API_KEY = 'YOUR_OPENWEATHERMAP_API_KEY';
   ```
3. Replace `YOUR_OPENWEATHERMAP_API_KEY` with your actual API key

### 3. Deploy

- The dashboard is ready to use!
- Open `index.html` in your browser
- Or deploy to any static hosting service (GitHub Pages, Netlify, Vercel, etc.)

## 📱 How to Use

### Search by City
1. Type a city name in the search box
2. Press Enter or click the Search button
3. The dashboard updates with weather for that location

### Use Your Location
1. Click the location pin button (📍)
2. Allow geolocation access when prompted
3. Weather data for your current location loads automatically

### View Recent Searches
- Click on any city in the "Recent Searches" section
- Up to 10 recent searches are stored locally

## 🎨 Design Features

- **Modern Gradient Design** - Beautiful blue and cyan color scheme
- **Glassmorphism UI** - Frosted glass effect on cards
- **Smooth Animations** - Fade-in effects and hover transitions
- **Icon System** - OpenWeatherMap weather icons
- **Responsive Grid** - Auto-adjusting layouts for all screen sizes

## 📊 API Endpoints Used

- `GET /weather` - Current weather data
- `GET /forecast` - 5-day forecast
- `GET /air_pollution` - Air quality index
- `GET /uvi` - UV index data
- `GET /geo/1.0/direct` - Geocoding (city to coordinates)

## 💾 Local Storage

- Recent searches are automatically saved
- Data persists between browser sessions
- Clear browser cache/storage to reset

## 🔧 Troubleshooting

### "API Key Required" Error
- Verify your API key is correctly entered in `script.js`
- Check that your OpenWeatherMap account is active

### "City Not Found" Error
- Try searching for a larger city
- Use the exact city name
- Verify internet connection

### Geolocation Not Working
- Check browser permissions for location access
- Some browsers require HTTPS for geolocation
- Geolocation may not work on localhost in some browsers

### CORS Issues
- OpenWeatherMap API should work without CORS issues
- If problems persist, check your domain is whitelisted

## 📈 Future Enhancements

- [ ] Temperature unit toggle (Celsius/Fahrenheit)
- [ ] Dark/Light theme toggle
- [ ] Multiple city comparison
- [ ] Weather alerts and warnings
- [ ] Air quality details (PM2.5, PM10, O3, etc.)
- [ ] Pollen data integration
- [ ] Precipitation probability
- [ ] Animated background based on weather

## 📄 License

Free to use and modify.

## 🔗 Resources

- [OpenWeatherMap API Documentation](https://openweathermap.org/api)
- [Weather Icons Guide](https://openweathermap.org/weather-conditions)
- [API Status](https://openweathermap.org/find)
