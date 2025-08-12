// Replace with your OpenWeatherMap API key
const apiKey = '6e3c527a4bd1a83b17158422fcacf35d';

// Get HTML elements
const locationElement = document.getElementById('location');
const temperatureElement = document.getElementById('temperature');
const conditionElement = document.getElementById('condition');
const humidityElement = document.getElementById('humidity');
const windSpeedElement = document.getElementById('wind-speed');
const lastUpdatedElement = document.getElementById('last-updated');
const clockElement = document.getElementById('clock');
const cityInputElement = document.getElementById('city-input');
const searchButton = document.getElementById('search-btn');
const aiMessageElement = document.getElementById('ai-message');
const speakButton = document.getElementById('speak-btn');

let ukFemaleVoice = null; // Variabel untuk menyimpan suara perempuan UK

// Fungsi untuk memilih suara yang diinginkan saat daftar suara dimuat
function setVoice() {
  const voices = window.speechSynthesis.getVoices();
  // Cari suara perempuan UK
  ukFemaleVoice = voices.find(voice => voice.lang === 'en-GB' && voice.name.includes('Female'));
  
  // Jika tidak ada suara perempuan UK, cari suara UK lain sebagai fallback
  if (!ukFemaleVoice) {
    ukFemaleVoice = voices.find(voice => voice.lang === 'en-GB');
  }

  // Jika masih tidak ada, coba suara Inggris lainnya
  if (!ukFemaleVoice) {
    ukFemaleVoice = voices.find(voice => voice.lang.startsWith('en') && voice.name.includes('Female'));
  }
}

// Panggil setVoice saat daftar suara berubah/dimuat
if ('speechSynthesis' in window) {
  window.speechSynthesis.onvoiceschanged = setVoice;
  setVoice(); // Panggil juga saat pertama kali
}

// Function to speak the text
function speakText(text) {
  if ('speechSynthesis' in window) {
    window.speechSynthesis.cancel();
    
    const utterance = new SpeechSynthesisUtterance(text);
    
    // Gunakan suara yang telah kita pilih
    if (ukFemaleVoice) {
      utterance.voice = ukFemaleVoice;
    }
    
    // Pitch dan rate sudah diatur
    utterance.pitch = 1.0;
    utterance.rate = 1.0;
    
    window.speechSynthesis.speak(utterance);
  } else {
    console.warn("Speech Synthesis not supported in this browser.");
  }
}

// Function to generate an AI-like weather summary
function generateAIResponse(data) {
  const location = data.name;
  const temperature = Math.round(data.main.temp);
  const condition = data.weather[0].description;
  const humidity = data.main.humidity;
  const windSpeed = data.wind.speed;

  let message = `The weather in ${location} is currently ${condition}, with a temperature of around ${temperature}°C.`;

  if (temperature > 30) {
    message += ` It feels very hot, don't forget to drink plenty of water!`;
  } else if (temperature < 15) {
    message += ` It's quite cold, make sure you're wearing a jacket.`;
  }

  if (condition.includes('rain')) {
    message += ` You might want to get your umbrella or raincoat ready.`;
  } else if (condition.includes('clear')) {
    message += ` Today looks like a beautiful and clear day!`;
  } else if (condition.includes('cloud')) {
    message += ` There might be a few clouds, but the weather is generally good.`;
  }

  if (humidity > 70) {
    message += ` The air feels very humid.`;
  } else if (humidity < 40) {
    message += ` The air feels quite dry.`;
  }

  if (windSpeed > 10) {
    message += ` It's pretty windy out there.`;
  }

  aiMessageElement.textContent = message;
}

// Function to update the UI with weather data
function updateWeatherUI(data) {
  const location = data.name + ', ' + data.sys.country;
  const temperature = Math.round(data.main.temp);
  const condition = data.weather[0].description;
  const humidity = data.main.humidity;
  const windSpeed = data.wind.speed;
  const lastUpdated = new Date(data.dt * 1000).toLocaleString();

  locationElement.textContent = location;
  temperatureElement.textContent = `${temperature}°C`;
  conditionElement.textContent = capitalizeFirstLetter(condition);
  humidityElement.textContent = `${humidity}%`;
  windSpeedElement.textContent = `${windSpeed} m/s`;
  lastUpdatedElement.textContent = lastUpdated;

  generateAIResponse(data);
}

// Function to handle errors when fetching data
function handleFetchError(error) {
  console.error('Failed to fetch weather data:', error);
  locationElement.textContent = 'Failed to load data';
  temperatureElement.textContent = 'N/A';
  conditionElement.textContent = 'N/A';
  humidityElement.textContent = 'N/A';
  windSpeedElement.textContent = 'N/A';
  lastUpdatedElement.textContent = 'N/A';
  const errorMessage = 'Sorry, I failed to get the weather data. Please try again later.';
  aiMessageElement.textContent = errorMessage;
}

// Function to fetch weather data by coordinates (lat, lon)
async function fetchWeatherByCoords(lat, lon) {
  const apiUrl = `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&appid=${apiKey}&units=metric&lang=en`;
  try {
    const response = await fetch(apiUrl);
    if (!response.ok) {
      throw new Error(`An error occurred: ${response.statusText}`);
    }
    const data = await response.json();
    updateWeatherUI(data);
  } catch (error) {
    handleFetchError(error);
  }
}

// Function to fetch weather data by city name
async function fetchWeatherByCity(city) {
  const apiUrl = `https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${apiKey}&units=metric&lang=en`;
  try {
    const response = await fetch(apiUrl);
    if (!response.ok) {
      throw new Error(`An error occurred: ${response.statusText}`);
    }
    const data = await response.json();
    updateWeatherUI(data);
  } catch (error) {
    handleFetchError(error);
  }
}

// Function to get the user's location with better error handling
function getWeatherByLocation() {
  if (navigator.geolocation) {
    locationElement.textContent = 'Detecting your location...';
    const message = 'Detecting location to provide weather information...';
    aiMessageElement.textContent = message;
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const lat = position.coords.latitude;
        const lon = position.coords.longitude;
        fetchWeatherByCoords(lat, lon);
      },
      (error) => {
        console.error('Failed to get location:', error.message);
        const deniedMessage = 'Location permission denied, loading default data...';
        locationElement.textContent = deniedMessage;
        const defaultLat = -6.2088; // Jakarta
        const defaultLon = 106.8456;
        fetchWeatherByCoords(defaultLat, defaultLon);
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
    );
  } else {
    const noSupportMessage = 'Browser does not support Geolocation.';
    locationElement.textContent = noSupportMessage;
    const defaultLat = -6.2088; // Jakarta
    const defaultLon = 106.8456;
    fetchWeatherByCoords(defaultLat, defaultLon);
  }
}

// Helper function to capitalize the first letter
function capitalizeFirstLetter(string) {
  if (!string) return '';
  return string.charAt(0).toUpperCase() + string.slice(1);
}

// Function to update the digital clock
function updateClock() {
  const now = new Date();
  const hours = String(now.getHours()).padStart(2, '0');
  const minutes = String(now.getMinutes()).padStart(2, '0');
  const seconds = String(now.getSeconds()).padStart(2, '0');
  const timeString = `${hours}:${minutes}:${seconds}`;
  clockElement.textContent = timeString;
}

// Event listener untuk tombol pencarian
searchButton.addEventListener('click', () => {
  const city = cityInputElement.value;
  if (city) {
    fetchWeatherByCity(city);
  }
});

// Event listener untuk tombol speak
speakButton.addEventListener('click', () => {
  const messageToSpeak = aiMessageElement.textContent;
  if (messageToSpeak && messageToSpeak !== 'Analyzing weather data...') {
    speakText(messageToSpeak);
  }
});

// Call functions to get location and clock when the page loads
document.addEventListener('DOMContentLoaded', () => {
  getWeatherByLocation();
  setInterval(updateClock, 1000);
  updateClock();
});