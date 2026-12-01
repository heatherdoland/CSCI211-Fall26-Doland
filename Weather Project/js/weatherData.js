/* Placeholder forecast data 
    - Temps are F and main.js converts if metric is chosen.
    - code is the Open-Mateo weather codes. weatherCodes.js adds the icon and description
    - Each city has 5 days to populate based on user choice
    - City names here match <option value="..."> in index.html
*/
const forecastData = {
    GreatFalls: [
        { high: 29, low: 12, code: 3}, //overcast
        { high: 23, low: 14, code: 45}, // fog
        { high: 35, low: 24, code: 0}, // clear
        { high: 40, low: 31, code: 61}, // light rain
        { high: 44, low: 36, code: 77}, // snow grains
    ],
    Helena: [
        { high: 31, low: 16, code: 2}, // partly cloudy
        { high: 27, low: 16, code: 71}, // light snow
        { high: 32, low: 17, code: 66}, // light freezing rain
        { high: 36, low: 23, code: 48}, // freezing fog
        { high: 41, low: 27, code: 55}, // heavy drizzle
    ],
    Bozeman: [
        { high: 30, low: 12, code: 86}, // heavy snow
        { high: 31, low: 14, code: 65}, // heavy rain
        { high: 33, low: 16, code: 1}, // mainly clear
        { high: 37, low: 21, code: 56}, // light freezing drizzle
        { high: 40, low: 26, code: 73}, // snow
    ]
};
