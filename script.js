// Ganti dengan API key Anda dari OpenWeatherMap
const apiKey = '6e3c527a4bd1a83b17158422fcacf35d';

// Mendapatkan elemen HTML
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

// Fungsi untuk membuat ringkasan cuaca ala AI
function generateAIResponse(data) {
  const location = data.name;
  const temperature = Math.round(data.main.temp);
  const condition = data.weather[0].description;
  const humidity = data.main.humidity;
  const windSpeed = data.wind.speed;

  let message = `Cuaca di ${location} saat ini ${condition}, dengan suhu sekitar ${temperature}°C.`;
  
  if (temperature > 30) {
    message += ` Udaranya terasa sangat panas, jangan lupa minum yang banyak!`;
  } else if (temperature < 15) {
    message += ` Cuacanya cukup dingin, pastikan Anda memakai jaket.`;
  }

  if (condition.includes('hujan')) {
    message += ` Sebaiknya siapkan payung atau jas hujan Anda.`;
  } else if (condition.includes('cerah')) {
    message += ` Hari ini terlihat sangat cerah dan indah!`;
  } else if (condition.includes('awan')) {
    message += ` Mungkin akan ada sedikit awan, tapi secara umum cuaca baik.`;
  }

  if (humidity > 70) {
    message += ` Udara terasa sangat lembap.`;
  } else if (humidity < 40) {
    message += ` Udara terasa cukup kering.`;
  }

  if (windSpeed > 10) {
    message += ` Anginnya cukup kencang.`;
  }

  aiMessageElement.textContent = message;
}

// Fungsi untuk memperbarui UI dengan data cuaca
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

  // Panggil fungsi AI setelah data cuaca diperbarui
  generateAIResponse(data);
}

// Fungsi untuk menangani error saat mengambil data
function handleFetchError(error) {
  console.error('Gagal mengambil data cuaca:', error);
  locationElement.textContent = 'Gagal memuat data';
  temperatureElement.textContent = 'N/A';
  conditionElement.textContent = 'N/A';
  humidityElement.textContent = 'N/A';
  windSpeedElement.textContent = 'N/A';
  lastUpdatedElement.textContent = 'N/A';
  aiMessageElement.textContent = 'Maaf, saya gagal mendapatkan data cuaca. Silakan coba lagi nanti.';
}

// Fungsi untuk mengambil data cuaca berdasarkan koordinat (lat, lon)
async function fetchWeatherByCoords(lat, lon) {
  const apiUrl = `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&appid=${apiKey}&units=metric&lang=id`;
  try {
    const response = await fetch(apiUrl);
    if (!response.ok) {
      throw new Error(`Terjadi kesalahan: ${response.statusText}`);
    }
    const data = await response.json();
    updateWeatherUI(data);
  } catch (error) {
    handleFetchError(error);
  }
}

// Fungsi untuk mengambil data cuaca berdasarkan nama kota
async function fetchWeatherByCity(city) {
  const apiUrl = `https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${apiKey}&units=metric&lang=id`;
  try {
    const response = await fetch(apiUrl);
    if (!response.ok) {
      throw new Error(`Terjadi kesalahan: ${response.statusText}`);
    }
    const data = await response.json();
    updateWeatherUI(data);
  } catch (error) {
    handleFetchError(error);
  }
}

// Fungsi untuk mendapatkan lokasi pengguna dengan penanganan error yang lebih baik
function getWeatherByLocation() {
  if (navigator.geolocation) {
    locationElement.textContent = 'Mendeteksi lokasi Anda...';
    aiMessageElement.textContent = 'Mendeteksi lokasi untuk memberikan informasi cuaca...';
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const lat = position.coords.latitude;
        const lon = position.coords.longitude;
        fetchWeatherByCoords(lat, lon);
      },
      (error) => {
        console.error('Gagal mendapatkan lokasi:', error.message);
        locationElement.textContent = 'Izin lokasi ditolak, memuat data default...';
        const defaultLat = -6.2088; // Jakarta
        const defaultLon = 106.8456;
        fetchWeatherByCoords(defaultLat, defaultLon);
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
    );
  } else {
    locationElement.textContent = 'Browser tidak mendukung Geolocation.';
    const defaultLat = -6.2088; // Jakarta
    const defaultLon = 106.8456;
    fetchWeatherByCoords(defaultLat, defaultLon);
  }
}

// Fungsi helper untuk mengubah huruf pertama menjadi kapital
function capitalizeFirstLetter(string) {
  if (!string) return '';
  return string.charAt(0).toUpperCase() + string.slice(1);
}

// Fungsi untuk memperbarui jam digital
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

// Panggil fungsi untuk mendapatkan lokasi dan jam saat halaman dimuat
document.addEventListener('DOMContentLoaded', () => {
  getWeatherByLocation();
  setInterval(updateClock, 1000);
  updateClock();
});