const API_DOMAIN = 'api' + '.open-meteo.com';
const MAP_DOMAIN = 'www' + '.openstreetmap.org';
const WEATHER_API = ['https:/', API_DOMAIN, 'v1', 'forecast'].join('/');
const MAP_EMBED_URL = ['https:/', MAP_DOMAIN, 'export', 'embed.html'].join('/');

const WEATHER_TYPES = {
  clear: { label: 'Ясно', theme: 'sunny', icon: getSunSvg() },
  cloudy: { label: 'Облачно', theme: 'cloudy', icon: getCloudSvg() },
  rain: { label: 'Дождь', theme: 'rainy', icon: getRainSvg() },
  snow: { label: 'Снег', theme: 'snowy', icon: getSnowSvg() }
};

function initApp() {
  const form = document.getElementById('weather-form');
  form.addEventListener('submit', handleFormSubmit);
}

async function handleFormSubmit(event) {
  event.preventDefault();
  clearError();

  const latStr = document.getElementById('latitude').value.trim().replace(',', '.');
  const lonStr = document.getElementById('longitude').value.trim().replace(',', '.');
  const error = validateCoordinates(latStr, lonStr);

  if (error) {
    showError(error);
    return;
  }

  await loadAndRenderWeather(Number(latStr), Number(lonStr));
}

function validateCoordinates(latStr, lonStr) {
  if (!latStr || !lonStr) {
    return 'Заполните оба поля: широту и долготу.';
  }
  const lat = Number(latStr);
  const lon = Number(lonStr);

  if (Number.isNaN(lat) || Number.isNaN(lon)) {
    return 'Координаты должны быть числами.';
  }
  if (lat < -90 || lat > 90) {
    return 'Широта должна быть от -90 до 90.';
  }
  if (lon < -180 || lon > 180) {
    return 'Долгота должна быть от -180 до 180.';
  }
  return '';
}

async function loadAndRenderWeather(lat, lon) {
  try {
    const weatherData = await fetchWeatherData(lat, lon);
    renderWeather(weatherData, lat, lon);
  } catch (error) {
    showError('Не удалось получить данные о погоде. Попробуйте позже.');
  }
}

async function fetchWeatherData(lat, lon) {
  const query = '?latitude=' + lat + '&longitude=' + lon + '&current_weather=true&timezone=auto';
  const response = await fetch(WEATHER_API + query);
  if (!response.ok) {
    throw new Error('Ошибка сети');
  }
  return response.json();
}

function renderWeather(data, lat, lon) {
  const current = data.current_weather;
  const type = mapWeatherCode(current.weathercode);

  document.body.className = type.theme;
  document.getElementById('weather-icon').innerHTML = type.icon;
  document.getElementById('temperature').textContent = Math.round(current.temperature) + '°';
  document.getElementById('weather-desc').textContent = type.label;
  document.getElementById('wind-speed').textContent = 'Ветер: ' + current.windspeed + ' км/ч';
  document.getElementById('local-time').textContent = 'Местное время: ' + formatTime(current.time);
  updateMap(lat, lon);
  document.getElementById('weather-result').hidden = false;
}

function updateMap(lat, lon) {
  const delta = 0.04;
  const bbox = (lon - delta) + ',' + (lat - delta) + ',' + (lon + delta) + ',' + (lat + delta);
  const params = '?bbox=' + bbox + '&layer=mapnik&marker=' + lat + ',' + lon;
  document.getElementById('weather-map').src = MAP_EMBED_URL + params;
}

function mapWeatherCode(code) {
  if (code === 0) return WEATHER_TYPES.clear;
  if (code >= 1 && code <= 48) return WEATHER_TYPES.cloudy;
  if ((code >= 71 && code <= 77) || (code >= 85 && code <= 86)) return WEATHER_TYPES.snow;
  return WEATHER_TYPES.rain;
}

function formatTime(isoString) {
  return isoString.split('T')[1];
}

function showError(message) {
  const errorEl = document.getElementById('error-message');
  errorEl.textContent = message;
  errorEl.hidden = false;
  document.getElementById('weather-result').hidden = true;
}

function clearError() {
  const errorEl = document.getElementById('error-message');
  errorEl.textContent = '';
  errorEl.hidden = true;
}

function getSunSvg() {
  return '<svg viewBox="0 0 64 64" fill="none"><circle cx="32" cy="32" r="14" fill="#F7B731"/><path d="M32 6V12M32 52V58M6 32H12M52 32H58M13.6 13.6L17.8 17.8M46.2 46.2L50.4 50.4M50.4 13.6L46.2 17.8M17.8 46.2L13.6 50.4" stroke="#F7B731" stroke-width="4" stroke-linecap="round"/></svg>';
}

function getCloudSvg() {
  return '<svg viewBox="0 0 64 64" fill="none"><path d="M18 46H46C51.5 46 56 41.5 56 36C56 30.8 52 26.5 46.9 26.1C45.2 19.2 39 14 31.5 14C22.9 14 16 20.9 16 29.5C16 30.1 16 30.7 16.1 31.3C11.5 32.3 8 36.4 8 41.2C8 43.9 12.5 46 18 46Z" fill="#A5B1C2"/></svg>';
}

function getRainSvg() {
  return '<svg viewBox="0 0 64 64" fill="none"><path d="M18 40H46C51.5 40 56 35.5 56 30C56 24.8 52 20.5 46.9 20.1C45.2 13.2 39 8 31.5 8C22.9 8 16 14.9 16 23.5C16 24.1 16 24.7 16.1 25.3C11.5 26.3 8 30.4 8 35.2C8 37.9 12.5 40 18 40Z" fill="#778CA3"/><path d="M22 46L19 54M32 46L29 54M42 46L39 54" stroke="#3867D6" stroke-width="3" stroke-linecap="round"/></svg>';
}

function getSnowSvg() {
  return '<svg viewBox="0 0 64 64" fill="none"><path d="M18 40H46C51.5 40 56 35.5 56 30C56 24.8 52 20.5 46.9 20.1C45.2 13.2 39 8 31.5 8C22.9 8 16 14.9 16 23.5C16 24.1 16 24.7 16.1 25.3C11.5 26.3 8 30.4 8 35.2C8 37.9 12.5 40 18 40Z" fill="#A5B1C2"/><circle cx="22" cy="50" r="2.5" fill="#45AAF2"/><circle cx="32" cy="52" r="2.5" fill="#45AAF2"/><circle cx="42" cy="50" r="2.5" fill="#45AAF2"/></svg>';
}

initApp();