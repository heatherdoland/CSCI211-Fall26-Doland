"use strict"

// ---------- Element References ----------
const currDate = document.getElementById("current-date");
const controls = document.getElementById("controls");
const citySelect = document.getElementById("city-select");
const themeToggle = document.getElementById("theme-toggle");
const currentSection = document.getElementById("current");
const forecast = document.getElementById("forecast");
const statusBox = document.getElementById("forecast-status");
const statusMessage = document.getElementById("status-message");
const retryButton = document.getElementById("retry-button");

// Get default starting values in index.html
const state = {
    city: citySelect.value,
    length: Number(document.querySelector('input[name="length"]:checked').value),
    units: document.querySelector('input[name="units"]:checked').value,
    theme: themeToggle.checked ? "dark" : "light"
};

/* One request returns the default 7 day forecast. Changes to forecast length
    or units does not fetch a new API call; uses index from the original 7 days
    and converts on the fly.
    
    Each city's result is cached eliminating multiple API calls.
    If form controls change during the CACHE_MINUTES window cached data is used,
    after that a new API call gets new data. */
const CACHE_MINUTES = 15;
const forecastCache = {}; // { "Great Falls": { savedAt: timestamp, result: { current, days } } }

// Handling wind direction conversion from degrees to compass
const COMPASS_POINTS = ["N", "NNE", "NE", "ENE", "E", "ESE", "SE", "SSE",
                        "S", "SSW", "SW", "WSW", "W", "WNW", "NW", "NNW"];

// If a new request starts, an existing one that is still awaiting a response is dropped
let latestRequest = 0;

// ---------- Functions ----------
// Temps received in F. Convert to C.
function convertTemp(value) {
    if (state.units === "metric") {
        return Math.round((value - 32) * 5 / 9);
    }
    return Math.round(value);
}

function formatTemp(value) {
    const tempLetter = state.units === "metric" ? "C" : "F";
    return `${convertTemp(value)}°${tempLetter}`;
}

//Windspeed retrieved in mph. Convert to kph.
function convertWind(mph) {
    if (state.units === "metric") {
        return `${Math.round(mph * 1.609344)} km/h`;
    }
    return `${Math.round(mph)} mph`;
}

// Format wind direction degrees into friendly compass points (0 = N, 90 = E). Each point covers 22.5 degrees
function formatWindDir(degrees) {
    return COMPASS_POINTS[Math.round(degrees / 22.5) % 16];
}

// Reformat the date & time returned in API call. "2026-12-13" and "2026-12-13T17:15"
function parseApiDateTime(text) {
    const [datePart, timePart = "00:00"] = text.split("T");
    const [year, month, day] = datePart.split("-").map(Number);
    const [hour, minute] = timePart.split(":").map(Number);
    return new Date(year, month - 1, day, hour, minute);
}

function formatTime(apiTime) {
    return parseApiDateTime(apiTime).toLocaleTimeString("en-US", {
        hour: "numeric",
        minute: "2-digit"
    });
}

/* Function to populate current Date and 
format in local format using options to display the full weekday and month names */
function getCurrDate() {
    currDate.textContent = new Date().toLocaleDateString("en-US", {
        weekday: "long",
        year: "numeric",
        month: "long",
        day: "numeric"
    });
}

// Create an element. Ease of adding children in the Forecast Card build.
function makeEl(tag, className, text) {
    const el = document.createElement(tag);
    el.className = className;
    el.textContent = text;
    return el;
}

// ---------- Current Condition Card ----------
// Details list
function makeDetail(label, value, iconClass) {
    const row = document.createElement("div");
    row.className = "current-detail";

    // Icon goes inside dt
    const icon = document.createElement("span");
    icon.className = "current-detail-icon " + iconClass;
    icon.setAttribute("aria-hidden", "true");

    const term = document.createElement("dt");
    term.className = "current-detail-label";
    term.appendChild(icon);
    term.appendChild(document.createTextNode(label));

    row.appendChild(term);
    row.appendChild(makeEl("dd", "current-detail-value", value));
    return row;
}

// Build the card
function createCurrentCard(current, city) {
    const weather = getWeather(current.code);

    const icon = document.createElement("img");
    icon.className = "current-icon";
    icon.src = ICON_DIR + weather.icon;
    icon.alt = weather.description;

    // Temp with description underneath
    const readout = document.createElement("div");
    readout.className = "current-readout";
    readout.appendChild(makeEl("p", "current-temp", formatTemp(current.temperature)));
    readout.appendChild(makeEl("p", "current-desc", weather.description));

    const tempRow = document.createElement("div");
    tempRow.className = "current-temp-row";
    tempRow.appendChild(icon);
    tempRow.appendChild(readout);

    const details = document.createElement("dl");
    details.className = "current-details";
    details.appendChild(makeDetail("Feels like", formatTemp(current.feelsLike), "icon-feels-like"));
    details.appendChild(makeDetail("Wind", `${convertWind(current.windSpeed)} ${formatWindDir(current.windDirection)}`, "icon-wind"));
    details.appendChild(makeDetail("Sunset", formatTime(current.sunset), "icon-sunset"));

    // Temp on left, details on right, all centered vertically
    const body = document.createElement("div");
    body.className = "current-body";
    body.appendChild(tempRow);
    body.appendChild(details);

    const pin = document.createElement("span");
    pin.className = "current-pin";
    pin.setAttribute("aria-hidden", "true");
    
    const place = document.createElement("h3");
    place.className = "current-city";
    place.appendChild(pin);
    place.appendChild(document.createTextNode(city));

    const card = document.createElement("div");
    card.className = "current-card";
    card.appendChild(makeEl("h2", "current-title", "Current Conditions"));
    card.appendChild(place);
    card.appendChild(body);
    card.appendChild(makeEl("p", "current-updated", `As of ${formatTime(current.time)}`));

    return card;
}

// ---------- Daily Forecast Cards ----------
// Build the Forecast Card
function createCard(day, index) {
    const date = parseApiDateTime(day.date);
    const weather = getWeather(day.code);

    const card = document.createElement("div");
    card.id = "day-" + (index + 1);
    card.className = "forecast-card";

    const icon = document.createElement("img");
    icon.className = "day-icon";
    icon.src = ICON_DIR + weather.icon;
    icon.alt = weather.description;

    card.appendChild(makeEl("h2", "day-name", date.toLocaleDateString("en-US", { weekday: "long" })));
    card.appendChild(makeEl("p", "day-date", date.toLocaleDateString("en-US", { month: "short", day: "numeric" })));
    card.appendChild(icon);
    card.appendChild(makeEl("p", "day-high", formatTemp(day.high)));
    card.appendChild(makeEl("p", "day-low", `Low ${formatTemp(day.low)}`));
    card.appendChild(makeEl("p", "day-desc", weather.description));

    return card;
}

// Draws the cards for 3/5 days. Caller has already cleared old cards.
function renderCards(days) {
    days.slice(0, state.length).forEach(function (day, index) {
        forecast.appendChild(createCard(day, index));
    });
}

// ---------- Loading / Error Message ----------
function showStatus(message, isError) {
    statusMessage.textContent = message;
    statusMessage.classList.toggle("is-error", isError);
    retryButton.hidden = !isError;
    statusBox.hidden = false;
}

function hideStatus() {
    statusBox.hidden = true;
}

// Turns error into friendly message
function describeError(error, city) {
    if (error.status) {
        return `An error was encountered at the weather service (error ${error.status}). Please try again in a moment.`;
    }

    if (error instanceof TypeError) {
        return `Unable to reach the weather service. Please check your internet connection and try again.`;
    }
    return `Something went wrong loading the forecast for ${city}. Please try again.`;
}

// ---------- Loading the Forecast ----------
// Returns a city cache, or null if it's stale data
function getCachedResult(city) {
    const saved = forecastCache[city];
    const ageMinutes = saved ? (Date.now() - saved.savedAt) / 60000 : Infinity;
    return ageMinutes < CACHE_MINUTES ? saved.result : null;
}

// Gets a city's forecast from cache if recent, otherwise calls API
async function loadForecast(city) {
    const cached = getCachedResult(city);
    if (cached) {
        return cached;
    }

    const result = await getForecast(city);
    forecastCache[city] = { savedAt: Date.now(), result: result };
    return result;
}

/* Shows the forecast for selected city */
async function updateForecast() {
    const requestId = ++latestRequest;
    const city = state.city;

    //Clear cards first, so one city's card never display for another city
    currentSection.replaceChildren();
    forecast.replaceChildren();
    showStatus(`Loading the forecast for ${city}...`, false);
    forecast.setAttribute("aria-busy", "true");

    try {
        const result = await loadForecast(city);

        // Drop this response if user makes another selection while waiting
        if (requestId !== latestRequest) {
            return;
        }

        hideStatus();
        currentSection.appendChild(createCurrentCard(result.current, city));
        renderCards(result.days);
    } catch (error) {
        if (requestId === latestRequest) {
            showStatus(describeError(error, city), true);
        }
    } finally {
        if (requestId === latestRequest) {
            forecast.setAttribute("aria-busy", "false");
        }
    }
}

// Switches theme between light/dark
function applyTheme() {
    document.body.dataset.theme = state.theme;
}

// ---------- Events ----------
// One listener hears every control's "change" event
controls.addEventListener("change", function (event) {
    const target = event.target;

    // Theme changes do not do any update to the forecast
    if (target === themeToggle) {
        state.theme = target.checked ? "dark" : "light";
        applyTheme();
        return;
    }

    if (target === citySelect) {
        state.city = target.value;
    } else if (target.name === "length") {
        state.length = Number(target.value);
    } else if (target.name === "units") {
        state.units = target.value;
    }

    updateForecast();
});

// Form changes do not reload the page
controls.addEventListener("submit", function (event) {
    event.preventDefault();
});

retryButton.addEventListener("click", updateForecast);

// Start Up
getCurrDate();
applyTheme();
updateForecast();