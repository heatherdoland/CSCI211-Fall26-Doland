# Weather App (CSCI211) - Heather Doland

A weather page for 8 Montana cities. It shows the current conditions plus a 3- or 5-day forecast, a choice of imperial or metric units, and a light or dark theme.

Final project for CSCI211.

## API used

** [Open-Meteo Forecast API](https://open-meteo.com/en/docs)** (`https://api.open-meteo.com/v1/forecast`)

- One request per city returns the `current` conditions (weather code, temperature, apparent temperature, and wind speed) and 7 days of `daily` data (weather code, high, low and sunset).
- Temperatures are requested in Fahrenheit and wind speed in mph. The page converts to metric in the browser, so changes units doesn't need a new API request.
- Weather conditions are returned as [WMO weather codes](https://open-meteo.com/en/docs#weather_variable_documentation). `js.weatherCodes.js` maps each of these to a description and icon.
- City coordinates are stored in `js.weatherAPI.js`. Because the cities are fixed drop-down I used the [Open-Meteo Geocoding API](https://open-meteo.com/en/docs/geocoding-api) to get the coordinates for each city, rather than make a separate API call for them since the list is small and fixed.

Each city's request if kept in memory for 15 minutes, so switching back to a city, changing the forecast length or units, does not call the API again during that window.

## How to run

1. Download or clone the repository.
2. Launch index.html in a local server:
    - **VS Code:** double-click to open `index.html`, right-click in the file and choose **Open with Live Server** OR Alt+L Alt+O
3. The page will load with the following default values:
    - Light Theme
    - Great Falls forecast
    - 3-days
    - Imperial Units
4. Use the controls at the top of the page to change the city, the forecast length, units, and theme.

An internet connection is required to fetch the forecast.

Use a current version of Chrome, Edge, Firefox or Safari. The layout uses container queries, `subgrid` and CSS masks.

## Project Structure

...
index.html
README.md
css/
    styles.css          Themes, layout and responsive rules
js/
    main.js             Controls, caching, error handling and card building
    weatherAPI.js       Builds the request URL, calls the API, tidies the response
    weatherCodes.js     WMO weather code -> description and icon
images/
    icons/              Weather condition icons (PNG)
    *.svg               Theme toggle, icons used in current-conditions card (location, thermometer, wind, sunset)
...

## Credits

- **Weather data:** [Open-Meteo.com](https://open-meteo.com/). 
- **Weather condition icons:** [Leftium / weather-sense](https://github.com/Leftium/weather-sense/tree/main/static/icons).
- **Theme toggle and Current Conditions icons** (location, feels like, wind, sunset): [Iconbuddy](https://iconbuddy.com/).
- **Fonts:** [DM Sans](https://fonts.google.com/specimen/DM+Sans) and [Outfit](https://fonts.google.com/specimen/Outfit) from Google Fonts.