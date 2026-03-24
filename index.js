const weatherForm = document.querySelector(".weatherForm");
const cityInput = document.querySelector(".cityInput");
const statusBox = document.getElementById("statusBox");

const weatherCard = document.getElementById("weatherCard");
const forecastSection = document.getElementById("forecastSection");
const forecastGrid = document.getElementById("forecastGrid");

const cityDisplay = document.querySelector(".cityDisplay");
const descDisplay = document.querySelector(".descDisplay");
const weatherEmoji = document.querySelector(".weatherEmoji");
const tempDisplay = document.querySelector(".tempDisplay");
const feelsLikeDisplay = document.querySelector(".feelsLikeDisplay");
const humidityDisplay = document.querySelector(".humidityDisplay");
const windDisplay = document.querySelector(".windDisplay");
const pressureDisplay = document.querySelector(".pressureDisplay");
const minMaxDisplay = document.querySelector(".minMaxDisplay");

// ჩასვი შენი OpenWeather API key
const API_KEY = "fe21bafb6dd0de93575b44fa8c9b9429";

weatherForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    const city = cityInput.value.trim();

    if (!city) {
        showError("Please enter a city name.");
        return;
    }

    await loadWeather(city);
});

async function loadWeather(city) {
    try {
        showLoading("Loading weather data...");

        const [currentWeather, forecastWeather] = await Promise.all([
            getCurrentWeather(city),
            getForecastWeather(city)
        ]);

        renderCurrentWeather(currentWeather);
        renderForecast(forecastWeather);

        statusBox.textContent = "";
        weatherCard.classList.remove("hidden");
        forecastSection.classList.remove("hidden");
    } catch (error) {
        showError(error.message);
        weatherCard.classList.add("hidden");
        forecastSection.classList.add("hidden");
    }
}

async function getCurrentWeather(city) {
    const url = `https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(city)}&appid=${API_KEY}`;

    const response = await fetch(url);

    if (!response.ok) {
        throw new Error("City not found. Please try again.");
    }

    return await response.json();
}

async function getForecastWeather(city) {
    const url = `https://api.openweathermap.org/data/2.5/forecast?q=${encodeURIComponent(city)}&appid=${API_KEY}`;

    const response = await fetch(url);

    if (!response.ok) {
        throw new Error("Forecast could not be loaded.");
    }

    return await response.json();
}

function renderCurrentWeather(data) {
    const {
        name,
        main: { temp, feels_like, humidity, pressure, temp_min, temp_max },
        weather: [{ description, id }],
        wind: { speed }
    } = data;

    cityDisplay.textContent = name;
    descDisplay.textContent = description;
    weatherEmoji.textContent = getWeatherEmoji(id);
    tempDisplay.textContent = `${kelvinToCelsius(temp)}°C`;
    feelsLikeDisplay.textContent = `Feels like ${kelvinToCelsius(feels_like)}°C`;
    humidityDisplay.textContent = `${humidity}%`;
    windDisplay.textContent = `${speed} m/s`;
    pressureDisplay.textContent = `${pressure} hPa`;
    minMaxDisplay.textContent = `${kelvinToCelsius(temp_min)}°C / ${kelvinToCelsius(temp_max)}°C`;
}

function renderForecast(data) {
    forecastGrid.innerHTML = "";

    const selectedItems = data.list.slice(0, 5);

    selectedItems.forEach((item) => {
        const {
            dt_txt,
            main: { temp },
            weather: [{ description, id }]
        } = item;

        const card = document.createElement("article");
        card.classList.add("forecastCard");

        const time = document.createElement("p");
        time.classList.add("forecastTime");
        time.textContent = formatForecastTime(dt_txt);

        const emoji = document.createElement("div");
        emoji.classList.add("forecastEmoji");
        emoji.textContent = getWeatherEmoji(id);

        const temperature = document.createElement("p");
        temperature.classList.add("forecastTemp");
        temperature.textContent = `${kelvinToCelsius(temp)}°C`;

        const desc = document.createElement("p");
        desc.classList.add("forecastDesc");
        desc.textContent = description;

        card.appendChild(time);
        card.appendChild(emoji);
        card.appendChild(temperature);
        card.appendChild(desc);

        forecastGrid.appendChild(card);
    });
}

function kelvinToCelsius(temp) {
    return (temp - 273.15).toFixed(1);
}

function formatForecastTime(dateText) {
    const date = new Date(dateText);
    return date.toLocaleString("en-US", {
        weekday: "short",
        hour: "numeric",
        hour12: true
    });
}

function getWeatherEmoji(weatherId) {
    switch (true) {
        case weatherId >= 200 && weatherId <= 232:
            return "⛈️";
        case weatherId >= 300 && weatherId <= 321:
            return "🌦️";
        case weatherId >= 500 && weatherId <= 531:
            return "🌧️";
        case weatherId >= 600 && weatherId <= 622:
            return "❄️";
        case weatherId >= 701 && weatherId <= 781:
            return "🌫️";
        case weatherId === 800:
            return "☀️";
        case weatherId >= 801 && weatherId <= 804:
            return "☁️";
        default:
            return "🌍";
    }
}

function showLoading(message) {
    statusBox.textContent = message;
    statusBox.className = "statusBox loadingText";
}

function showError(message) {
    statusBox.textContent = message;
    statusBox.className = "statusBox errorText";
}