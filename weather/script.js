// Configuration
const API_KEY = 'YOUR_OPENWEATHERMAP_API_KEY'; // Replace with your API key from openweathermap.org
const WEATHER_API_BASE = 'https://api.openweathermap.org/data/2.5';
const GEO_API_BASE = 'https://api.openweathermap.org/geo/1.0';

// DOM Elements
const searchInput = document.getElementById('searchInput');
const searchBtn = document.getElementById('searchBtn');
const locationBtn = document.getElementById('locationBtn');
const weatherDisplay = document.getElementById('weatherDisplay');
const loading = document.getElementById('loading');
const errorMsg = document.getElementById('errorMsg');
const suggestions = document.getElementById('suggestions');
const forecastContainer = document.getElementById('forecastContainer');
const hourlyContainer = document.getElementById('hourlyContainer');
const recentSearches = document.getElementById('recentSearches');
const recentList = document.getElementById('recentList');

// State
let currentWeatherData = null;
let forecastData = null;
let recentSearchesData = JSON.parse(localStorage.getItem('recentSearches')) || [];
let currentCoords = null;

// Initialize
window.addEventListener('DOMContentLoaded', () => {
    setupEventListeners();
    loadRecentSearches();
    // Try to get user's location on load
    if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(
            (position) => {
                currentCoords = {
                    lat: position.coords.latitude,
                    lon: position.coords.longitude
                };
                fetchWeatherByCoords(position.coords.latitude, position.coords.longitude);
            },
            (error) => {
                console.log('Geolocation not available, using default location');
                fetchWeatherByCity('London');
            }
        );
    }
});

// Event Listeners
function setupEventListeners() {
    searchBtn.addEventListener('click', handleSearch);
    locationBtn.addEventListener('click', handleLocationClick);
    searchInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') handleSearch();
    });
    searchInput.addEventListener('input', handleSearchInput);
    document.addEventListener('click', (e) => {
        if (!e.target.closest('.search-box')) {
            suggestions.style.display = 'none';
        }
    });
}

// Search Handler
function handleSearch() {
    const city = searchInput.value.trim();
    if (!city) {
        showError('Please enter a city name');
        return;
    }
    fetchWeatherByCity(city);
}

// Search Input Handler (City suggestions)
function handleSearchInput(e) {
    const value = e.target.value.trim();
    if (value.length < 2) {
        suggestions.style.display = 'none';
        return;
    }

    // Show suggestions from recent searches
    const filtered = recentSearchesData.filter(city =>
        city.toLowerCase().includes(value.toLowerCase())
    );

    if (filtered.length > 0) {
        suggestions.innerHTML = filtered
            .map(city => `<div class="suggestion-item">${city}</div>`)
            .join('');
        suggestions.style.display = 'block';

        document.querySelectorAll('.suggestion-item').forEach(item => {
            item.addEventListener('click', () => {
                searchInput.value = item.textContent;
                suggestions.style.display = 'none';
                fetchWeatherByCity(item.textContent);
            });
        });
    }
}

// Location Handler
function handleLocationClick() {
    if (!navigator.geolocation) {
        showError('Geolocation is not supported by your browser');
        return;
    }

    showLoading();
    navigator.geolocation.getCurrentPosition(
        (position) => {
            currentCoords = {
                lat: position.coords.latitude,
                lon: position.coords.longitude
            };
            fetchWeatherByCoords(position.coords.latitude, position.coords.longitude);
        },
        (error) => {
            hideLoading();
            showError('Unable to access your location: ' + error.message);
        }
    );
}

// Fetch Weather by City
async function fetchWeatherByCity(city) {
    showLoading();
    try {
        // First, get coordinates from city name
        const geoResponse = await fetch(
            `${GEO_API_BASE}/direct?q=${encodeURIComponent(city)}&limit=1&appid=${API_KEY}`
        );
        const geoData = await geoResponse.json();

        if (!geoData || geoData.length === 0) {
            showError('City not found. Please try another search.');
            hideLoading();
            return;
        }

        const { lat, lon, name, country } = geoData[0];
        currentCoords = { lat, lon, name, country };

        // Then fetch weather using coordinates
        await fetchWeatherByCoords(lat, lon, name, country);

        // Add to recent searches
        addToRecentSearches(city);
    } catch (error) {
        showError('Error fetching weather data. Please check your API key.');
        console.error('Error:', error);
        hideLoading();
    }
}

// Fetch Weather by Coordinates
async function fetchWeatherByCoords(lat, lon, cityName = null, countryCode = null) {
    showLoading();
    try {
        // Get current weather, forecast, and air quality
        const [currentRes, forecastRes, aqiRes, uvRes] = await Promise.all([
            fetch(`${WEATHER_API_BASE}/weather?lat=${lat}&lon=${lon}&units=metric&appid=${API_KEY}`),
            fetch(`${WEATHER_API_BASE}/forecast?lat=${lat}&lon=${lon}&units=metric&appid=${API_KEY}`),
            fetch(`${WEATHER_API_BASE}/air_pollution?lat=${lat}&lon=${lon}&appid=${API_KEY}`),
            fetch(`${WEATHER_API_BASE}/uvi?lat=${lat}&lon=${lon}&appid=${API_KEY}`)
        ]);

        const current = await currentRes.json();
        const forecast = await forecastRes.json();
        const aqi = await aqiRes.json();
        const uv = await uvRes.json();

        if (!current.main) {
            throw new Error('Invalid API response');
        }

        currentWeatherData = current;
        forecastData = forecast;

        updateWeatherDisplay(current, aqi, uv);
        updateForecast(forecast);
        updateHourlyForecast(forecast);
        updateAdditionalInfo(current, aqi, uv);

        hideLoading();
        hideError();
    } catch (error) {
        showError('Error fetching weather data: ' + error.message);
        console.error('Error:', error);
        hideLoading();
    }
}

// Update Main Weather Display
function updateWeatherDisplay(data, aqi, uv) {
    const cityName = currentCoords?.name || data.name;
    const country = currentCoords?.country || data.sys?.country || '';

    document.getElementById('cityName').textContent = `${cityName}, ${country}`;
    document.getElementById('dateTime').textContent = new Date().toLocaleDateString('en-US', {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    });
    document.getElementById('coordinates').textContent =
        `${data.coord.lat.toFixed(2)}° N, ${data.coord.lon.toFixed(2)}° W`;

    // Weather Icon
    const iconCode = data.weather[0].icon;
    document.getElementById('weatherIcon').src =
        `https://openweathermap.org/img/wn/${iconCode}@4x.png`;
    document.getElementById('weatherIcon').alt = data.weather[0].main;

    // Temperature
    document.getElementById('temp').textContent = `${Math.round(data.main.temp)}°`;
    document.getElementById('weatherDesc').textContent = data.weather[0].main;
    document.getElementById('feelsLike').textContent = Math.round(data.main.feels_like);

    // Details
    document.getElementById('humidity').textContent = `${data.main.humidity}%`;
    document.getElementById('windSpeed').textContent = `${data.wind.speed} m/s`;
    document.getElementById('pressure').textContent = `${data.main.pressure} hPa`;
    document.getElementById('visibility').textContent = `${(data.visibility / 1000).toFixed(1)} km`;
    document.getElementById('tempMax').textContent = `${Math.round(data.main.temp_max)}°C`;
    document.getElementById('tempMin').textContent = `${Math.round(data.main.temp_min)}°C`;
    document.getElementById('clouds').textContent = `${data.clouds.all}%`;

    // Sunrise
    const sunrise = new Date(data.sys.sunrise * 1000);
    document.getElementById('sunrise').textContent = sunrise.toLocaleTimeString('en-US', {
        hour: '2-digit',
        minute: '2-digit'
    });

    weatherDisplay.style.display = 'block';
}

// Update 5-Day Forecast
function updateForecast(data) {
    const dailyData = {};

    // Group forecast by day
    data.list.forEach(item => {
        const date = new Date(item.dt * 1000).toLocaleDateString();
        if (!dailyData[date]) {
            dailyData[date] = item;
        }
    });

    // Create forecast cards
    forecastContainer.innerHTML = Object.entries(dailyData)
        .slice(0, 5)
        .map(([date, item]) => `
            <div class="forecast-card">
                <div class="forecast-date">${new Date(item.dt * 1000).toLocaleDateString('en-US', {
                    weekday: 'short',
                    month: 'short',
                    day: 'numeric'
                })}</div>
                <img src="https://openweathermap.org/img/wn/${item.weather[0].icon}@2x.png"
                     alt="${item.weather[0].main}" class="forecast-icon">
                <div class="forecast-temp">${Math.round(item.main.temp)}°C</div>
                <div class="forecast-desc">${item.weather[0].main}</div>
                <div style="font-size: 0.8rem; color: var(--text-muted); margin-top: 8px;">
                    💨 ${item.wind.speed} m/s
                </div>
            </div>
        `).join('');
}

// Update 24-Hour Forecast
function updateHourlyForecast(data) {
    hourlyContainer.innerHTML = data.list
        .slice(0, 8)
        .map(item => {
            const time = new Date(item.dt * 1000);
            return `
                <div class="hourly-card">
                    <div class="hourly-time">${time.toLocaleTimeString('en-US', {
                        hour: '2-digit',
                        minute: '2-digit'
                    })}</div>
                    <img src="https://openweathermap.org/img/wn/${item.weather[0].icon}@2x.png"
                         alt="${item.weather[0].main}" class="hourly-icon">
                    <div class="hourly-temp">${Math.round(item.main.temp)}°C</div>
                    <div class="hourly-desc">${item.weather[0].main}</div>
                    <div style="font-size: 0.8rem; color: var(--text-muted); margin-top: 8px;">
                        💧 ${item.main.humidity}%
                    </div>
                </div>
            `;
        }).join('');
}

// Update Additional Info
function updateAdditionalInfo(current, aqi, uv) {
    // UV Index
    const uvValue = uv.value || 0;
    let uvDescription = 'Low';
    if (uvValue > 2) uvDescription = 'Moderate';
    if (uvValue > 5) uvDescription = 'High';
    if (uvValue > 7) uvDescription = 'Very High';
    if (uvValue > 10) uvDescription = 'Extreme';

    document.getElementById('uvIndex').textContent = uvValue.toFixed(1);
    document.getElementById('uvDescription').textContent = uvDescription;

    // Air Quality (AQI)
    const aqiValue = aqi.list[0]?.main?.aqi || 0;
    const aqiDescriptions = ['N/A', 'Good', 'Fair', 'Moderate', 'Poor', 'Very Poor'];
    document.getElementById('aqiIndex').textContent = aqiValue;
    document.getElementById('aqiDescription').textContent = aqiDescriptions[aqiValue] || 'N/A';

    // Precipitation
    const precipitation = current.rain?.['1h'] || 0;
    document.getElementById('precipitation').textContent = `${precipitation.toFixed(2)} mm`;
    document.getElementById('precipDescription').textContent =
        precipitation > 0 ? 'Rain expected' : 'No precipitation';
}

// Recent Searches
function addToRecentSearches(city) {
    if (!recentSearchesData.includes(city)) {
        recentSearchesData.unshift(city);
        if (recentSearchesData.length > 10) {
            recentSearchesData.pop();
        }
        localStorage.setItem('recentSearches', JSON.stringify(recentSearchesData));
        loadRecentSearches();
    }
}

function loadRecentSearches() {
    if (recentSearchesData.length > 0) {
        recentSearches.style.display = 'block';
        recentList.innerHTML = recentSearchesData
            .map(city => `
                <div class="recent-item" onclick="fetchWeatherByCity('${city}')">
                    ${city}
                </div>
            `).join('');
    }
}

// UI Helpers
function showLoading() {
    loading.style.display = 'flex';
    weatherDisplay.style.display = 'none';
    errorMsg.style.display = 'none';
}

function hideLoading() {
    loading.style.display = 'none';
}

function showError(message) {
    errorMsg.textContent = message;
    errorMsg.style.display = 'block';
    weatherDisplay.style.display = 'none';
}

function hideError() {
    errorMsg.style.display = 'none';
}

// Temperature unit conversion (optional)
function convertTemperature(unit) {
    // This can be extended to support Fahrenheit conversion
    console.log('Convert to', unit);
}
