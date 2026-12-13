"use strict"

// ---------- Element References ----------
const currDate = document.getElementById("current-date");
const controls = document.getElementById("controls");
const citySelect = document.getElementById("city-select");
const themeToggle = document.getElementById("theme-toggle");
const forecast = document.getElementById("forecast");

// Get default starting values in index.html
const state = {
    city: citySelect.value,
    length: Number(document.querySelector('input[name="length"]:checked').value),
    units: document.querySelector('input[name="units"]:checked').value,
    theme: themeToggle.checked ? "dark" : "light"
};    


// ---------- Functions ----------
// Temps received in F. Convert to C.
function convertTemp (value) {
    if (state.units === "metric") {
        return Math.round((value-32) * 5 / 9);
    }
    return value;
}

function formatTemp (value) {
    const tempLetter = state.units === "metric" ? "C" : "F";
    return `${convertTemp(value)}°${tempLetter}`;
}

//Windspeed retrieved in mph. Convert to kph.
function convertWind(mph) {
    if (state.units === "metric") {
        return `${Math.round(mph * 1.609344)} km/h`;
    }
    return `${Math.round(mph)}`;
}

/* Runs once for every day of data in the forecast
    Create a new date object starting with current date and adds an offset for days after current day
    Return that date back so the forecast card displays the correct day name(Sunday, Monday..),
    month & day number
    */
function addDays(offset) {
    const d = new Date();
    d.setDate(d.getDate() + offset);
    return d;
}

/* Function to populate current Date and 
format in local format using options to display the full weekday and month names */
function getCurrDate () {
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


// Build the Forecast Card
function createCard(day, index) {
    const date = addDays(index);
    const weather = getWeather(day.code);
    
    const card = document.createElement("div");
    card.id = "day-" + (index + 1);
    card.className = "forecast-card";

    const icon = document.createElement("img");
    icon.className = "day-icon";
    icon.src = ICON_DIR + weather.icon;

    card.appendChild(makeEl("h2", "day-name", date.toLocaleDateString("en-US", { weekday: "long" })));
    card.appendChild(makeEl("p", "day-date", date.toLocaleDateString("en-US", { month: "short", day: "numeric" })));
    card.appendChild(icon);
    card.appendChild(makeEl("p", "day-high", formatTemp(day.high)));
    card.appendChild(makeEl("p", "day-low", `Low ${formatTemp(day.low)}`));
    card.appendChild(makeEl("p", "day-desc", weather.description));

    return card;
}

// Clears section and rebuilds cards for current city / length / units
function renderForecast() {
    const days = (forecastData[state.city] || []).slice(0, state.length);

    forecast.replaceChildren();
    days.forEach(function (day, index) {
        forecast.appendChild(createCard(day, index));
    });
}

// Switches theme between light/dark
function applyTheme() {
    document.body.dataset.theme = state.theme;
}

// ---------- Events ----------
// One listener hears every control's "change" event
controls.addEventListener("change", function (event) {
    const target = event.target;

    if (target === citySelect) {
        state.city = target.value;
    }  else if (target.name === "length") {
        state.length = Number(target.value);
    } else if(target.name === "units") {
        state.units = target.value;
    } else if (target === themeToggle) {
        state.theme = target.checked ? "dark" : "light";
        applyTheme();
        return;
    }

    renderForecast();
});

// Form changes do not reload the page
controls.addEventListener("submit", function(event) {
    event.preventDefault;
});

// Start Up
getCurrDate();
renderForecast();