// const weatherCodeMap = {
//     0: ["Clear Sky", "sun.png"],
//     1: ["Mainly Clear", "sun.png"],
//     2: ["Partly Cloudy", "cloudy.png"],
//     3: ["Overcast", "overcast.png"],
//     45: ["Fog", "fog.png"],
//     48: ["Depositing Rime Fog", "fog.png"],
//     51: ["Light Drizzle", "rain.png"],
//     53: ["Moderate Drizzle", "rain.png"],
//     55: ["Dense Drizzle", "rain.png"],
//     56: ["Light Freezing Drizzle", "rain.png"],
//     57: ["Dense Freezing Drizzle", "rain.png"],
//     61: ["Slight Rain", "rain.png"],
//     63: ["Moderate Rain", "rain.png"],
//     65: ["Heavy Rain", "rain.png"],
//     66: ["Light Freezing Rain", "rain.png"],
//     67: ["Dense Freezing Rain", "rain.png"],
//     71: ["Light Snow", "snow.png"],
//     73: ["Moderate Snow", "snow.png"],
//     75: ["Heavy Snow", "snow.png"],
//     77: ["Snow Grains", "snow.png"],
//     80: ["Slight Rain Showers", "rain.png"],
//     81: ["Moderate Rain Showers", "rain.png"],
//     82: ["Violent Rain Showers", "rain.png"],
//     85: ["Slight Snow Showers", "snow.png"],
//     86: ["Heavy Snow Showers", "snow.png"],
//     95: ["Thunderstorm", "thunderstorm.png"],
//     96: ["Thunderstorm With Slight Hail", "thunderstorm.png"],
//     99: ["Thunderstorm With Heavy Hail", "thunderstorm.png"]
// };

// const cityInput = document.getElementById('city-input');
// const searchButton = document.getElementById('search-button');
// searchButton.addEventListener('click', getWeather);

// function getWeather() {
//     const city = cityInput.value.trim();
//     console.log(city);

//     // Geocoding API
//     const geoUrl = `https://geocoding-api.open-meteo.com/v1/search?name=${city}`
//     const geoResponse = await fetch(geoUrl);
//     const geoData = await geoResponse.json();
//     console.log(geoData);

//     const latitude = geoData.results[0].latitude;
//     const latitude = geoData.results[0].latitude;
//     const country = geoData.results[0].country;

//     // Weather API
//     const weatherUrl = `https://api.api-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current_weather=true`
//     const weatherResponse = await fetch(weatherUrl);
//     const weatherData = await weatherResponse.json();   
//     console.log(weatherData  )

//     const temperature = weatherData.current_weather.temperature;
//     const windSpeed = weatherData.current_weather.windSpeed;
//     const weatherCode = weatherData.current_weather.weatherCode;
//     const [weatherCondition, weatherImage] = weatherCodeMap[weatherCode];

//     if (country && city != country) {
//         document.getElementById('city').innerText = `${city}, ${country}`;
//     }
//     else{
//                 document.getElementById('city').innerText = city;
//     }
    
//     document.getElementById('weather-image').src = weatherImage;
//     document.getElementById('temperature').innerText = temperature;
//     document.getElementById('weather-condition').innerText = weatherCondition;
//     document.getElementById('wind-speed').innerText = windSpeed;
   
// }

// Codes météo Open-Meteo -> [libellé FR, icône emoji]
const weatherCodeMap = {
    0: ["Ciel clair", "☀️"],
    1: ["Plutôt clair", "🌤️"],
    2: ["Partiellement nuageux", "⛅"],
    3: ["Couvert", "☁️"],
    45: ["Brouillard", "🌫️"],
    48: ["Brouillard givrant", "🌫️"],
    51: ["Légère bruine", "🌦️"],
    53: ["Bruine modérée", "🌦️"],
    55: ["Forte bruine", "🌧️"],
    56: ["Bruine verglaçante légère", "🌧️"],
    57: ["Bruine verglaçante forte", "🌧️"],
    61: ["Pluie légère", "🌧️"],
    63: ["Pluie modérée", "🌧️"],
    65: ["Forte pluie", "🌧️"],
    66: ["Pluie verglaçante légère", "🌧️"],
    67: ["Pluie verglaçante forte", "🌧️"],
    71: ["Légère neige", "🌨️"],
    73: ["Neige modérée", "🌨️"],
    75: ["Forte neige", "❄️"],
    77: ["Grains de neige", "❄️"],
    80: ["Averses légères", "🌦️"],
    81: ["Averses modérées", "🌧️"],
    82: ["Averses violentes", "⛈️"],
    85: ["Averses de neige légères", "🌨️"],
    86: ["Averses de neige fortes", "❄️"],
    95: ["Orage", "⛈️"],
    96: ["Orage avec grêle légère", "⛈️"],
    99: ["Orage avec grêle forte", "⛈️"]
};

const cityInput = document.getElementById('city-input');
const searchButton = document.getElementById('search-button');
const messageEl = document.getElementById('message');
const resultEl = document.getElementById('result');

searchButton.addEventListener('click', getWeather);
cityInput.addEventListener('keydown', (event) => {
    if (event.key === 'Enter') getWeather();
});

async function getWeather() {
    const city = cityInput.value.trim();

    if (!city) {
        showMessage('Veuillez entrer un nom de ville.');
        return;
    }

    setLoading(true);
    showMessage('');

    try {
        // 1) Geocoding API : transforme le nom de ville en coordonnées GPS
        const geoUrl = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1`;
        const geoResponse = await fetch(geoUrl);
        if (!geoResponse.ok) throw new Error('Erreur réseau (geocoding)');

        const geoData = await geoResponse.json();

        if (!geoData.results || geoData.results.length === 0) {
            showMessage(`Ville "${city}" introuvable.`);
            resultEl.classList.add('hidden');
            return;
        }

        const { latitude, longitude, country, name } = geoData.results[0];

        // 2) Weather API : récupère la météo actuelle pour ces coordonnées
        const weatherUrl = `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current_weather=true`;
        const weatherResponse = await fetch(weatherUrl);
        if (!weatherResponse.ok) throw new Error('Erreur réseau (weather)');

        const weatherData = await weatherResponse.json();
        const current = weatherData.current_weather;

        const temperature = Math.round(current.temperature);
        const windSpeed = Math.round(current.windspeed);
        const weatherCode = current.weathercode;
        const [weatherCondition, weatherIcon] = weatherCodeMap[weatherCode] || ['Inconnu', '❓'];

        document.getElementById('city').innerText =
            (country && name !== country) ? `${name}, ${country}` : name;
        document.getElementById('weather-icon').textContent = weatherIcon;
        document.getElementById('temperature').innerText = temperature;
        document.getElementById('weather-condition').innerText = weatherCondition;
        document.getElementById('wind-speed').innerText = windSpeed;

        resultEl.classList.remove('hidden');

    } catch (error) {
        console.error(error);
        showMessage('Une erreur est survenue. Réessayez.');
        resultEl.classList.add('hidden');
    } finally {
        setLoading(false);
    }
}

function showMessage(text) {
    messageEl.textContent = text;
}

function setLoading(isLoading) {
    searchButton.disabled = isLoading;
    searchButton.textContent = isLoading ? '...' : 'Rechercher';
}