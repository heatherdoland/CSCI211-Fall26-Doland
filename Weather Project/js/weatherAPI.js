/* JS that does all the talking to the Open-Meteo APIs.
    Provides getForecast(city), which is called in main.js */

const WEATHER_URL = "https://api.open-meteo.com/v1/forecast";

/* Latitude & Longitude for each city in the drop-down. Using hardcoded values
    rather than the geocoding api since my drop-down is fixed rather than user
    input. I got the values using the Open-Meteo geocoding api */
// Names match <option value="..."> in index.html

const CITIES = {
    "Belt": { latitude: 47.38608, longitude: -110.92551},
    "Billings": { latitude: 45.78329, longitude: -108.50069 },
    "Bozeman": { latitude: 45.67965, longitude: -111.03856 },
    "Cascade": { latitude: 47.27106, longitude: -111.70054 },
    "Great Falls": { latitude: 47.50024, longitude: -111.30081 },
    "Helena": { latitude: 46.59271, longitude: -112.03611 },
    "Kalispell": { latitude: 48.19579, longitude: -114.31291 },
    "Missoula": { latitude: 46.87215, longitude: -113.994 }
}

// Builds the request URL.
function buildURL(city) {
    const location = CITIES[city];
    const params = new URLSearchParams({
        latitude: location.latitude,
        longitude: location.longitude,
        // "current" and "daily" information in the same request so only done once
        current: "weather_code,temperature_2m,apparent_temperature,wind_speed_10m,wind_direction_10m",
        daily: "weather_code,temperature_2m_min,temperature_2m_max,sunset",
        // Using imperial as the default so all requests use that.
        // main.js will convert already returned data to metric if selected
        temperature_unit: "fahrenheit",
        wind_speed_unit: "mph",
        timezone: "America/Denver",
        forecast_days: 7
    });
    return `${WEATHER_URL}?${params}`;
}

// Break the API arrays into one object per day. .map calls a function to
// return one object for each index/date in the daily.time API call result
// friendlier names to type
function toDays(data) {
    const daily = data.daily;
    return daily.time.map(function (date, index) {
        return {
            date: date,
            low: daily.temperature_2m_min[index],
            high: daily.temperature_2m_max[index],
            code: daily.weather_code[index],
            sunset: daily.sunset[index]        
        };
    });
}

// Create friendlier names for the current data
function toCurrent(data) {
    const current = data.current;
    return {
        time: current.time,
        temperature: current.temperature_2m,
        feelsLike: current.apparent_temperature,
        windSpeed: current.wind_speed_10m,
        windDirection: current.wind_direction_10m,
        code: current.weather_code,
        sunset: data.daily.sunset[0]
    };
}

/* Get the forecast for a city: { current: {...}, days: {...} }
    Throws error for HTTP problems (404, 500, ...)
    TypeError for network failure in fetch() */
async function getForecast(city) {
    const response = await fetch(buildURL(city));

    // fetch() rejects if network failure
    // HTTP errors are successes so response.ok is checked
    if (!response.ok) {
        const error = new Error(`Forecast request failed: ${response.status}`);
        error.status = response.status;
        throw error;
    }
    
    const data = await response.json();
    if (!data.daily || !data.current) {
        throw new Error("Forecast currently unavailable.");
    }
    return { current: toCurrent(data), days: toDays(data) };
}