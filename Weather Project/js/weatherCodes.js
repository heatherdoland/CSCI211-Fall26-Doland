// WMO weather interpretation codes -> image file + description
// 28 codes share 22 images

const ICON_DIR = "images/icons/";

const WMO_CODES = {
    0: { icon: "clear.png", description: "Clear sky" },
    1: { icon: "mainly-clear.png", description: "Mainly clear" },
    2: { icon: "partly-cloudy.png", description: "Partly cloudy" },
    3: { icon: "overcast.png", description: "Overcast" },
    45: { icon: "fog.png", description: "Fog" },
    48: { icon: "freezing-fog.png", description: "Freezing fog" },
    51: { icon: "drizzle-light.png", description: "Light drizzle" },
    53: { icon: "drizzle.png", description: "Drizzle" },
    55: { icon: "drizzle-heavy.png", description: "Heavy drizzle" },
    56: { icon: "freezing-drizzle-light.png", description: "Light freezing drizzle" },
    57: { icon: "freezing-drizzle.png", description: "Freezing drizzle" },
    61: { icon: "rain-light.png", description: "Light rain" },            // shared with 80
    63: { icon: "rain.png", description: "Rain" },                  // shared with 81
    65: { icon: "rain-heavy.png", description: "Heavy rain" },            // shared with 82
    66: { icon: "freezing-rain-light.png", description: "Light freezing rain" },
    67: { icon: "freezing-rain.png", description: "Freezing rain" },
    71: { icon: "snow-light.png", description: "Light snow" },            // shared with 85
    73: { icon: "snow.png", description: "Snow" },
    75: { icon: "snow-heavy.png", description: "Heavy snow" },            // shared with 86
    77: { icon: "snow-grains.png", description: "Snow grains" },
    80: { icon: "rain-light.png", description: "Light rain showers" },    // shared with 61
    81: { icon: "rain.png", description: "Rain showers" },          // shared with 63
    82: { icon: "rain-heavy.png", description: "Heavy rain showers" },  // shared with 65
    85: { icon: "snow-light.png", description: "Light snow showers" },    // shared with 71
    86: { icon: "snow-heavy.png", description: "Heavy snow showers" },    // shared with 75
    95: { icon: "thunderstorm.png", description: "Thunderstorm" },
    96: { icon: "thunderstorm-hail.png", description: "Thunderstorm with hail" },       // shared with 99
    99: { icon: "thunderstorm-hail.png", description: "Thunderstorm with heavy hail" }  // shared with 96
};

// Returns { icon, description} for a WMO code, with a fallback
function getWeather(code) {
    return WMO_CODES[code] || { icon: "mostly-clear.png", description: "Conditions unavailable." };
}