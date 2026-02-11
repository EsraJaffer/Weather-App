const apiKey = "6f2cd9741407009a41c27ab98b55ded6"; 
const searchBtn = document.getElementById("searchBtn");
const cityInput = document.getElementById("cityInput");
const forecastContainer = document.getElementById("forecastContainer");
const errorEl = document.getElementById("error");
const currentWeather = document.getElementById("currentWeather");
const animationLayer = document.getElementById("animationLayer");

searchBtn.addEventListener("click", getWeather);
cityInput.addEventListener("keypress", (e) => {
  if (e.key === "Enter") getWeather();
});

async function getWeather() {
  const city = cityInput.value.trim();
  if (!city) return showError("Please enter a city name");

  try {
    // Fetch both current weather and forecast
    const [currentRes, forecastRes] = await Promise.all([
      fetch(`https://api.openweathermap.org/data/2.5/weather?q=${city}&units=metric&appid=${apiKey}`),
      fetch(`https://api.openweathermap.org/data/2.5/forecast?q=${city}&units=metric&appid=${apiKey}`)
    ]);

    if (!currentRes.ok || !forecastRes.ok) throw new Error("City not found");

    const currentData = await currentRes.json();
    const forecastData = await forecastRes.json();

    displayCurrentWeather(currentData);
    displayForecast(forecastData);
    setBackgroundAnimation(currentData.weather[0].main.toLowerCase());
  } catch (error) {
    showError(error.message);
  }
}

function displayCurrentWeather(data) {
  errorEl.classList.add("hidden");
  currentWeather.classList.remove("hidden");

  document.getElementById("cityName").textContent = `${data.name}, ${data.sys.country}`;
  document.getElementById("description").textContent = data.weather[0].description;
  document.getElementById("temperature").textContent = `${data.main.temp.toFixed(1)}°C`;
  document.getElementById("icon").src = `https://openweathermap.org/img/wn/${data.weather[0].icon}@2x.png`;
}

function displayForecast(data) {
  forecastContainer.classList.remove("hidden");
  forecastContainer.innerHTML = "";

  const dailyData = {};
  data.list.forEach((entry) => {
    const date = entry.dt_txt.split(" ")[0];
    if (!dailyData[date]) dailyData[date] = [];
    dailyData[date].push(entry);
  });

  const days = Object.keys(dailyData).slice(0, 5);
  days.forEach((date) => {
    const entries = dailyData[date];
    const midday = entries[Math.floor(entries.length / 2)];
    const icon = midday.weather[0].icon;
    const description = midday.weather[0].description;
    const temp = midday.main.temp.toFixed(1);
    const dayName = new Date(date).toLocaleDateString("en-US", {
      weekday: "short",
      month: "short",
      day: "numeric",
    });

    const card = document.createElement("div");
    card.classList.add("forecast-day");
    card.innerHTML = `
      <h3>${dayName}</h3>
      <img src="https://openweathermap.org/img/wn/${icon}@2x.png" alt="icon">
      <p>${description}</p>
      <p><strong>${temp}°C</strong></p>
    `;
    forecastContainer.appendChild(card);
  });
}

function showError(message) {
  currentWeather.classList.add("hidden");
  forecastContainer.classList.add("hidden");
  errorEl.textContent = message;
  errorEl.classList.remove("hidden");
  animationLayer.innerHTML = "";
  document.body.style.background = "linear-gradient(to bottom right, #a1c4fd, #c2e9fb)";
}

//Weather-based Backgrounds + Animations
function setBackgroundAnimation(weather) {
  animationLayer.innerHTML = "";
  document.body.style.transition = "background 1s ease-in-out";

  if (weather.includes("cloud")) {
    document.body.style.background = "linear-gradient(to bottom, #8e9eab, #eef2f3)";
    createClouds();
  } else if (weather.includes("rain")) {
    document.body.style.background = "linear-gradient(to bottom, #4e54c8, #8f94fb)";
    createRain();
  } else if (weather.includes("clear")) {
    document.body.style.background = "linear-gradient(to bottom, #fceabb, #f8b500)";
    createSun();
  } else if (weather.includes("snow")) {
    document.body.style.background = "linear-gradient(to bottom, #83a4d4, #b6fbff)";
    createSnow();
  } else {
    document.body.style.background = "linear-gradient(to bottom right, #89f7fe, #66a6ff)";
  }
}

function createClouds() {
  const cloud1 = document.createElement("div");
  cloud1.classList.add("cloud", "small");
  const cloud2 = document.createElement("div");
  cloud2.classList.add("cloud", "large");
  animationLayer.appendChild(cloud1);
  animationLayer.appendChild(cloud2);
}

function createRain() {
  for (let i = 0; i < 40; i++) {
    const drop = document.createElement("div");
    drop.classList.add("raindrop");
    drop.style.left = Math.random() * 100 + "%";
    drop.style.animationDelay = Math.random() + "s";
    animationLayer.appendChild(drop);
  }
}

function createSun() {
  const sun = document.createElement("div");
  sun.classList.add("sun");
  animationLayer.appendChild(sun);
}

function createSnow() {
  for (let i = 0; i < 20; i++) {
    const snowflake = document.createElement("div");
    snowflake.classList.add("raindrop");
    snowflake.style.width = "5px";
    snowflake.style.height = "5px";
    snowflake.style.borderRadius = "50%";
    snowflake.style.background = "white";
    snowflake.style.left = Math.random() * 100 + "%";
    snowflake.style.animationDuration = 3 + Math.random() * 2 + "s";
    animationLayer.appendChild(snowflake);
  }
}
