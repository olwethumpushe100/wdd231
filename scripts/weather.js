// OpenWeatherMap settings for the chamber location: Gqeberha, Eastern Cape.
// Paste your own free API key from openweathermap.org between the quotes.
const apiKey = "7e7a362cc42b08af54e735868035ef73";
const latitude = -33.9608;
const longitude = 25.6022;

const currentWeatherUrl = "https://api.openweathermap.org/data/2.5/weather";
const forecastUrl = "https://api.openweathermap.org/data/2.5/forecast";
const iconUrl = "https://openweathermap.org/img/wn";

const weatherStatus = document.querySelector("#weather-status");
const weatherDetails = document.querySelector("#weather-details");
const weatherNow = document.querySelector("#weather-now");
const forecastList = document.querySelector("#weather-forecast");

// Day names like "Sunday, 22 Nov", written for the chamber's own time zone
const dayFormat = new Intl.DateTimeFormat("en-ZA", {
  weekday: "long",
  day: "numeric",
  month: "short",
  timeZone: "UTC"
});

function createElement(tag, className, text) {
  const element = document.createElement(tag);
  element.classList.add(className);
  element.textContent = text;
  return element;
}

function capitalize(text) {
  return text.charAt(0).toUpperCase() + text.slice(1);
}

// Build the request address for an OpenWeatherMap endpoint (temperatures in Celsius)
function buildUrl(baseUrl) {
  const params = new URLSearchParams({
    lat: latitude,
    lon: longitude,
    units: "metric",
    appid: apiKey
  });
  return `${baseUrl}?${params}`;
}

async function fetchJson(url) {
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`The weather request failed (status ${response.status}).`);
  }
  return response.json();
}

// OpenWeatherMap times are in UTC seconds. Shift them to the chamber's local time.
function toLocalDate(seconds, timezoneOffset) {
  return new Date((seconds + timezoneOffset) * 1000);
}

function displayCurrentWeather(data) {
  const weather = data.weather[0];

  const icon = document.createElement("img");
  icon.classList.add("weather-icon");
  icon.setAttribute("src", `${iconUrl}/${weather.icon}@2x.png`);
  icon.setAttribute("alt", capitalize(weather.description));
  icon.setAttribute("width", "80");
  icon.setAttribute("height", "80");

  const text = document.createElement("div");
  text.append(
    createElement("p", "weather-temp", `${Math.round(data.main.temp)}°C`),
    createElement("p", "weather-desc", capitalize(weather.description)),
    createElement("p", "weather-extra", `Feels like ${Math.round(data.main.feels_like)}°C | Humidity ${data.main.humidity}%`)
  );

  weatherNow.append(icon, text);
}

// The forecast comes in 3-hour steps. Group them by day and show the next three days.
function displayForecast(data) {
  const timezoneOffset = data.city.timezone;
  const days = new Map();

  data.list.forEach(entry => {
    const local = toLocalDate(entry.dt, timezoneOffset);
    const dayKey = local.toISOString().slice(0, 10);
    if (!days.has(dayKey)) {
      days.set(dayKey, []);
    }
    days.get(dayKey).push({ entry, hour: local.getUTCHours(), local });
  });

  const todayKey = toLocalDate(Math.floor(Date.now() / 1000), timezoneOffset).toISOString().slice(0, 10);
  const nextThreeDays = [...days.entries()].filter(([dayKey]) => dayKey > todayKey).slice(0, 3);

  nextThreeDays.forEach(([, steps]) => {
    const high = Math.max(...steps.map(step => step.entry.main.temp_max));
    const low = Math.min(...steps.map(step => step.entry.main.temp_min));
    const midday = steps.reduce((best, step) => (Math.abs(step.hour - 12) < Math.abs(best.hour - 12) ? step : best));

    const item = createElement("li", "forecast-item", "");
    item.append(
      createElement("span", "forecast-day", dayFormat.format(midday.local)),
      createElement("span", "forecast-temps", `High ${Math.round(high)}°C | Low ${Math.round(low)}°C`),
      createElement("span", "forecast-desc", capitalize(midday.entry.weather[0].description))
    );
    forecastList.appendChild(item);
  });
}

async function getWeather() {
  if (apiKey === "YOUR_API_KEY_HERE") {
    weatherStatus.textContent = "The weather is not available right now.";
    return;
  }

  try {
    const [current, forecast] = await Promise.all([
      fetchJson(buildUrl(currentWeatherUrl)),
      fetchJson(buildUrl(forecastUrl))
    ]);
    displayCurrentWeather(current);
    displayForecast(forecast);
    weatherStatus.textContent = "";
    weatherDetails.hidden = false;
  } catch {
    weatherStatus.textContent = "Sorry, the weather could not be loaded right now. Please try again later.";
  }
}

getWeather();
