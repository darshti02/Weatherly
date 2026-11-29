// ========================================
// WEATHERLY - WEATHER INFORMATION WEBSITE
// ========================================


// 1. SELECT HTML ELEMENTS

const searchForm = document.getElementById("search-form");
const cityInput = document.getElementById("city-input");
const searchButton = document.getElementById("search-button");

const statusMessage = document.getElementById("status-message");
const weatherSection = document.getElementById("weather-section");


// ========================================
// 2. WEATHER CODE INTERPRETATION
// ========================================

function getWeatherDetails(code) {

    const weatherCodes = {

        0: { description: "Clear Sky", icon: "☀️" },

        1: { description: "Mainly Clear", icon: "🌤️" },

        2: { description: "Partly Cloudy", icon: "⛅" },

        3: { description: "Overcast", icon: "☁️" },

        45: { description: "Foggy", icon: "🌫️" },

        48: { description: "Rime Fog", icon: "🌫️" },

        51: { description: "Light Drizzle", icon: "🌦️" },

        53: { description: "Moderate Drizzle", icon: "🌦️" },

        55: { description: "Heavy Drizzle", icon: "🌧️" },

        61: { description: "Light Rain", icon: "🌧️" },

        63: { description: "Moderate Rain", icon: "🌧️" },

        65: { description: "Heavy Rain", icon: "🌧️" },

        71: { description: "Light Snow", icon: "🌨️" },

        73: { description: "Moderate Snow", icon: "❄️" },

        75: { description: "Heavy Snow", icon: "❄️" },

        80: { description: "Rain Showers", icon: "🌦️" },

        81: { description: "Moderate Showers", icon: "🌧️" },

        82: { description: "Heavy Showers", icon: "⛈️" },

        95: { description: "Thunderstorm", icon: "⛈️" }

    };

    return weatherCodes[code] || {
        description: "Unknown Conditions",
        icon: "🌡️"
    };

}


// ========================================
// 3. GET CITY COORDINATES
// ========================================

async function getCoordinates(city) {

    const url =
        `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1&language=en&format=json`;

    const response = await fetch(url);

    if (!response.ok) {
        throw new Error("Unable to find city.");
    }

    const data = await response.json();

    if (!data.results || data.results.length === 0) {
        throw new Error("City not found. Please try another city.");
    }

    return data.results[0];

}


// ========================================
// 4. GET WEATHER INFORMATION
// ========================================

async function getWeather(latitude, longitude) {

    const url =
        `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,relative_humidity_2m,apparent_temperature,is_day,precipitation,weather_code,wind_speed_10m&timezone=auto`;

    const response = await fetch(url);

    if (!response.ok) {
        throw new Error("Unable to retrieve weather information.");
    }

    const data = await response.json();

    if (!data.current) {
        throw new Error("Weather information is unavailable.");
    }

    return data.current;

}


// ========================================
// 5. DISPLAY WEATHER INFORMATION
// ========================================

function displayWeather(city, weather) {

    const details = getWeatherDetails(weather.weather_code);

    document.getElementById("city-name").textContent =
        `${city.name}, ${city.country}`;

    document.getElementById("weather-date").textContent =
        new Date().toLocaleDateString("en-IN", {
            weekday: "long",
            day: "numeric",
            month: "long",
            year: "numeric"
        });

    document.getElementById("temperature").textContent =
        Math.round(weather.temperature_2m);

    document.getElementById("card-temperature").textContent =
        Math.round(weather.temperature_2m);

    document.getElementById("feels-like").textContent =
        Math.round(weather.apparent_temperature);

    document.getElementById("humidity").textContent =
        weather.relative_humidity_2m;

    document.getElementById("wind-speed").textContent =
        weather.wind_speed_10m;

    document.getElementById("weather-description").textContent =
        details.description;

    document.getElementById("weather-icon").textContent =
        details.icon;

    weatherSection.classList.remove("hidden");

}


// ========================================
// 6. SEARCH AND FETCH WEATHER
// ========================================

async function searchWeather(city) {

    try {

        statusMessage.textContent = "Fetching weather information...";
        statusMessage.className = "status-message";

        searchButton.disabled = true;

        const cityData = await getCoordinates(city);

        const weatherData = await getWeather(
            cityData.latitude,
            cityData.longitude
        );

        displayWeather(cityData, weatherData);

        statusMessage.textContent = "";

    }

    catch (error) {

        statusMessage.textContent = error.message;
        statusMessage.className = "status-message error";

        weatherSection.classList.add("hidden");

        console.error("Weather Error:", error);

    }

    finally {

        searchButton.disabled = false;

    }

}


// ========================================
// 7. HANDLE SEARCH FORM
// ========================================

searchForm.addEventListener("submit", function(event) {

    event.preventDefault();

    const city = cityInput.value.trim();

    if (city === "") {

        statusMessage.textContent = "Please enter a city name.";

        statusMessage.className = "status-message error";

        weatherSection.classList.add("hidden");

        return;

    }

    searchWeather(city);

});