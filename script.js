const cityInput = document.getElementById("cityInput");
const cityForm = document.getElementById("cityForm");
const statusMessage = document.getElementById("statusMessage");

const weatherTemp = document.getElementById("weatherTemp");
const weatherCity = document.getElementById("weatherCity");
const weatherCondition = document.getElementById("weatherCondition");
const weatherIcon = document.getElementById("weatherIcon");
const weatherExtra = document.getElementById("weatherExtra");

const outfitModeLabel = document.getElementById("outfitModeLabel");
const outfitText = document.getElementById("outfitText");
const outfitList = document.getElementById("outfitList");

const modeCasualBtn = document.getElementById("modeCasual");
const modeFormalBtn = document.getElementById("modeFormal");
const lastCityLabel = document.getElementById("lastCityLabel");

const STORAGE_KEY_CITY = "outfitmate_last_city_v1";
const STORAGE_KEY_MODE = "outfitmate_mode_v1";

let currentMode = "casual";
let lastWeather = null;

function setStatus(message, isError = false) {
  statusMessage.textContent = message || "";
  statusMessage.style.color = isError ? "#b91c1c" : "#f97316";
}

function saveLastCity(city) {
  try {
    localStorage.setItem(STORAGE_KEY_CITY, city);
  } catch {
    // ignore
  }
}

function loadLastCity() {
  try {
    const city = localStorage.getItem(STORAGE_KEY_CITY);
    if (city) {
      lastCityLabel.textContent = city;
      cityInput.value = city;
      return city;
    }
  } catch {
    // ignore
  }
  return null;
}

function saveMode(mode) {
  try {
    localStorage.setItem(STORAGE_KEY_MODE, mode);
  } catch {
    // ignore
  }
}

function loadMode() {
  try {
    const mode = localStorage.getItem(STORAGE_KEY_MODE);
    if (mode === "casual" || mode === "formal") {
      setMode(mode);
    }
  } catch {
    // ignore
  }
}

function setMode(mode) {
  currentMode = mode;
  outfitModeLabel.textContent =
    mode === "casual" ? "Mode: Casual" : "Mode: Formal";

  modeCasualBtn.classList.toggle("chip--active", mode === "casual");
  modeFormalBtn.classList.toggle("chip--active", mode === "formal");

  if (lastWeather) {
    updateOutfit(lastWeather);
  }

  saveMode(mode);
}

function mapWeatherCodeToInfo(code) {
  // Open-Meteo weather codes
  // https://open-meteo.com/en/docs
  const groups = [
    { codes: [0], label: "Clear sky", icon: "☀️" },
    { codes: [1, 2, 3], label: "Partly cloudy", icon: "⛅" },
    { codes: [45, 48], label: "Foggy", icon: "🌫️" },
    { codes: [51, 53, 55, 56, 57], label: "Drizzle", icon: "🌦️" },
    { codes: [61, 63, 65, 66, 67], label: "Rainy", icon: "🌧️" },
    { codes: [71, 73, 75, 77], label: "Snowy", icon: "❄️" },
    { codes: [80, 81, 82], label: "Showers", icon: "🌦️" },
    { codes: [95, 96, 99], label: "Thunderstorm", icon: "⛈️" },
  ];

  for (const group of groups) {
    if (group.codes.includes(code)) {
      return group;
    }
  }

  return { label: "Unknown", icon: "🌎" };
}

function buildOutfitSuggestion(tempC, weatherCode) {
  const { label } = mapWeatherCodeToInfo(weatherCode);

  const base = {
    casual: {
      hot: {
        text: "It’s hot out – keep it light and breezy 😎",
        items: [
          "Breathable t‑shirt or tank top",
          "Light shorts or airy skirt",
          "Sneakers or sandals",
          "Sunglasses & sunscreen",
        ],
      },
      warm: {
        text: "Warm and comfy – perfect casual day ☀️",
        items: [
          "Cotton t‑shirt or polo",
          "Chinos or jeans",
          "Light sneakers",
          "Optional light overshirt",
        ],
      },
      cool: {
        text: "A bit cool – layer up just right 🍂",
        items: [
          "Long‑sleeve tee or hoodie",
          "Jeans or thicker chinos",
          "Trainers or boots",
          "Light jacket or cardigan",
        ],
      },
      cold: {
        text: "Chilly outside – time to get cozy 🧣",
        items: [
          "Warm sweater or fleece",
          "Thermal or lined pants",
          "Coat or puffer jacket",
          "Beanie, scarf & gloves",
        ],
      },
    },
    formal: {
      hot: {
        text: "Hot but you still look sharp 😎💼",
        items: [
          "Lightweight cotton or linen shirt",
          "Breathable suit or smart trousers",
          "Low‑cut socks & breathable dress shoes",
          "Minimal layers under your blazer",
        ],
      },
      warm: {
        text: "Great weather for a clean, polished look ✨",
        items: [
          "Button‑down shirt or blouse",
          "Tailored trousers or pencil skirt",
          "Loafers or dress shoes",
          "Optional light blazer",
        ],
      },
      cool: {
        text: "Cool and crisp – perfect for layers 🧥",
        items: [
          "Shirt with a fine knit or vest",
          "Structured trousers",
          "Smart coat or trench",
          "Closed dress shoes",
        ],
      },
      cold: {
        text: "Cold outside – stay elegant and warm ❄️",
        items: [
          "Thick shirt or sweater under blazer",
          "Wool trousers or lined skirt + tights",
          "Heavy coat over your outfit",
          "Leather gloves & scarf",
        ],
      },
    },
  };

  let bucket = "warm";
  if (tempC >= 26) bucket = "hot";
  else if (tempC >= 18) bucket = "warm";
  else if (tempC >= 10) bucket = "cool";
  else bucket = "cold";

  const modeSet = base[currentMode][bucket];
  const conditionNote = `Weather: ${label.toLowerCase()}.`;

  return {
    headline: modeSet.text,
    items: [...modeSet.items, conditionNote],
  };
}

function updateOutfit(weather) {
  const { temperature, weathercode } = weather;
  const suggestion = buildOutfitSuggestion(temperature, weathercode);

  outfitText.textContent = suggestion.headline;
  outfitList.innerHTML = "";
  suggestion.items.forEach((item) => {
    const li = document.createElement("li");
    li.textContent = `• ${item}`;
    outfitList.appendChild(li);
  });
}

function updateWeatherUI(cityName, weather) {
  const { temperature, weathercode, windspeed } = weather;
  const info = mapWeatherCodeToInfo(weathercode);

  weatherTemp.textContent = `${Math.round(temperature)}°C`;
  weatherCity.textContent = cityName;
  weatherCondition.textContent = info.label;
  weatherIcon.textContent = info.icon;
  weatherExtra.textContent = `Feels like ${Math.round(
    temperature
  )}°C • Wind ${Math.round(windspeed)} km/h`;

  lastWeather = weather;
  updateOutfit(weather);
}

async function fetchWeatherForCity(city) {
  setStatus("Looking up city…");

  const geoUrl = new URL("https://geocoding-api.open-meteo.com/v1/search");
  geoUrl.searchParams.set("name", city);
  geoUrl.searchParams.set("count", "1");

  const geoRes = await fetch(geoUrl.toString());
  if (!geoRes.ok) {
    throw new Error("Could not find that city");
  }
  const geoData = await geoRes.json();

  if (!geoData.results || geoData.results.length === 0) {
    throw new Error("City not found. Try another name.");
  }

  const place = geoData.results[0];
  const { latitude, longitude, name, country } = place;

  setStatus("Fetching live weather…");

  const weatherUrl = new URL("https://api.open-meteo.com/v1/forecast");
  weatherUrl.searchParams.set("latitude", latitude);
  weatherUrl.searchParams.set("longitude", longitude);
  weatherUrl.searchParams.set("current_weather", "true");

  const weatherRes = await fetch(weatherUrl.toString());
  if (!weatherRes.ok) {
    throw new Error("Weather request failed.");
  }
  const weatherData = await weatherRes.json();

  if (!weatherData.current_weather) {
    throw new Error("Weather data unavailable for this location.");
  }

  const cityLabel = country ? `${name}, ${country}` : name;

  return {
    cityLabel,
    weather: weatherData.current_weather,
  };
}

cityForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  const city = cityInput.value.trim();
  if (!city) return;

  setStatus("");
  outfitText.textContent = "Updating your outfit suggestion… 👗👔";

  try {
    const { cityLabel, weather } = await fetchWeatherForCity(city);
    updateWeatherUI(cityLabel, weather);
    lastCityLabel.textContent = cityLabel;
    saveLastCity(cityLabel);
    setStatus("Outfit updated based on current weather.");
  } catch (err) {
    console.error(err);
    setStatus(err.message || "Something went wrong. Please try again.", true);
  }
});

modeCasualBtn.addEventListener("click", () => setMode("casual"));
modeFormalBtn.addEventListener("click", () => setMode("formal"));

// Initial load
const initialCity = loadLastCity();
loadMode();

if (initialCity) {
  // Silently fetch weather for the last city without forcing the user to submit again
  fetchWeatherForCity(initialCity)
    .then(({ cityLabel, weather }) => {
      updateWeatherUI(cityLabel, weather);
      setStatus("Loaded last city from previous visit.");
    })
    .catch(() => {
      // ignore errors on silent load
    });
}


