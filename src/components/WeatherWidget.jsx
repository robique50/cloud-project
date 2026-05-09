import React, { useState } from "react";
import { collection, addDoc, query, where, getDocs } from "firebase/firestore";
import { db } from "../firebase";
import { useNotificationStore } from "../store/notificationStore";
import { Cloud, MapPin, Wind, Droplets, Heart } from "lucide-react";
import "../styles/WeatherWidget.css";

const OPENWEATHER_API_KEY = import.meta.env.VITE_OPENWEATHER_API_KEY;

function WeatherWidget({ user }) {
  const [city, setCity] = useState("");
  const [weather, setWeather] = useState(null);
  const [forecast, setForecast] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const { addNotification } = useNotificationStore();

  const getCityFromCoordinates = async (lat, lon) => {
    try {
      const response = await fetch(
        `https://api.openweathermap.org/geo/1.0/reverse?lat=${lat}&lon=${lon}&limit=1&appid=${OPENWEATHER_API_KEY}`,
      );
      const data = await response.json();
      if (data && data.length > 0) {
        return data[0].name;
      }
      return "Unknown Location";
    } catch (err) {
      addNotification("Error getting city name.", "error", 4000);
      return "Unknown Location";
    }
  };

  const fetchWeather = async (lat, lon, cityName = "") => {
    setLoading(true);
    setError("");
    try {
      let finalCityName = cityName;
      if (!finalCityName) {
        finalCityName = await getCityFromCoordinates(lat, lon);
      }

      const currentRes = await fetch(
        `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&units=metric&appid=${OPENWEATHER_API_KEY}`,
      );
      const currentData = await currentRes.json();

      const forecastRes = await fetch(
        `https://api.openweathermap.org/data/2.5/forecast?lat=${lat}&lon=${lon}&units=metric&appid=${OPENWEATHER_API_KEY}`,
      );
      const forecastData = await forecastRes.json();

      setWeather({
        city: finalCityName,
        temp: Math.round(currentData.main.temp),
        description: currentData.weather[0].description,
        icon: currentData.weather[0].icon,
        humidity: currentData.main.humidity,
        windSpeed: currentData.wind.speed,
        lat,
        lon,
      });

      const dailyForecasts = {};
      forecastData.list.forEach((item) => {
        const date = item.dt_txt.split(" ")[0];
        if (!dailyForecasts[date]) {
          dailyForecasts[date] = {
            date,
            temp: Math.round(item.main.temp),
            icon: item.weather[0].icon,
            description: item.weather[0].description,
          };
        }
      });
      setForecast(Object.values(dailyForecasts).slice(0, 5));
      addNotification(`Weather loaded for ${finalCityName}!`, "success", 3000);
    } catch (err) {
      const errorMsg =
        "Could not load weather. Please check your API key or try again.";
      setError(errorMsg);
      addNotification(errorMsg, "error", 4000);
    }
    setLoading(false);
  };

  const handleSearch = async () => {
    if (!city.trim()) {
      addNotification("Please enter a city name.", "info", 3000);
      return;
    }
    try {
      const geoRes = await fetch(
        `https://api.openweathermap.org/geo/1.0/direct?q=${city}&limit=1&appid=${OPENWEATHER_API_KEY}`,
      );
      const geoData = await geoRes.json();
      if (geoData.length === 0) {
        addNotification("City not found.", "error", 3000);
        return;
      }
      await fetchWeather(geoData[0].lat, geoData[0].lon, geoData[0].name);
      setCity("");
    } catch (err) {
      addNotification("Error searching for city.", "error", 4000);
    }
  };

  const handleUseLocation = () => {
    if (navigator.geolocation) {
      setLoading(true);
      addNotification("Getting your location...", "info", 3000);
      navigator.geolocation.getCurrentPosition(
        (position) => {
          fetchWeather(position.coords.latitude, position.coords.longitude);
        },
        () => {
          addNotification("Location access denied.", "error", 4000);
          setLoading(false);
        },
      );
    } else {
      addNotification("Location access not available.", "error", 4000);
    }
  };

  const handleSaveToFavorites = async () => {
    if (!weather) return;
    try {
      const favRef = collection(db, "favorites");
      const q = query(
        favRef,
        where("userId", "==", user.uid),
        where("cityName", "==", weather.city),
      );
      const snapshot = await getDocs(q);

      if (!snapshot.empty) {
        addNotification(
          "This city is already in your favorites!",
          "info",
          3000,
        );
        return;
      }

      await addDoc(favRef, {
        userId: user.uid,
        cityName: weather.city,
        currentTemp: weather.temp,
        note: "",
        createdAt: new Date(),
      });
      addNotification("Added to favorites!", "success", 3000);
    } catch (err) {
      addNotification("Could not save to favorites.", "error", 4000);
    }
  };

  return (
    <div className="weather-widget">
      <div className="search-section">
        <div className="search-box">
          <input
            type="text"
            value={city}
            onChange={(e) => setCity(e.target.value)}
            onKeyPress={(e) => e.key === "Enter" && handleSearch()}
            placeholder="Search for a city..."
            className="search-input"
          />
          <button
            onClick={handleSearch}
            className="btn btn-primary"
            disabled={loading}
          >
            {loading ? "Searching..." : "Search"}
          </button>
          <button
            onClick={handleUseLocation}
            className="btn btn-secondary"
            disabled={loading}
          >
            <MapPin size={18} />
            Use My Location
          </button>
        </div>

        {error && (
          <div className="error-message">
            <span>{error}</span>
          </div>
        )}
      </div>

      {weather && (
        <div className="weather-content">
          <div className="current-weather">
            <div className="weather-left">
              <h2>{weather.city}</h2>
              <p className="description">{weather.description}</p>
              <div className="weather-details">
                <div className="detail">
                  <Droplets size={18} />
                  <span>Humidity: {weather.humidity}%</span>
                </div>
                <div className="detail">
                  <Wind size={18} />
                  <span>Wind: {weather.windSpeed} m/s</span>
                </div>
              </div>
            </div>
            <div className="weather-right">
              <img
                src={`https://openweathermap.org/img/wn/${weather.icon}@2x.png`}
                alt="weather icon"
              />
              <div className="temperature">{weather.temp}°C</div>
            </div>
          </div>

          <button onClick={handleSaveToFavorites} className="btn btn-accent">
            <Heart size={20} />
            Save to Favorites
          </button>

          <div className="forecast-section">
            <h3>5-Day Forecast</h3>
            <div className="forecast-grid">
              {forecast.map((day, idx) => (
                <div key={idx} className="forecast-card">
                  <p className="forecast-date">{day.date}</p>
                  <img
                    src={`https://openweathermap.org/img/wn/${day.icon}.png`}
                    alt={day.description}
                  />
                  <p className="forecast-temp">{day.temp}°C</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default WeatherWidget;
