import React from "react";
import WeatherWidget from "./WeatherWidget";
import "../styles/Dashboard.css";

function Dashboard({ user }) {
  return (
    <div className="dashboard-container">
      <div className="dashboard-header">
        <h1>Weather Dashboard</h1>
        <p>Search for any city to see the current weather and 5-day forecast</p>
      </div>

      <div className="dashboard-content">
        <WeatherWidget user={user} />
      </div>
    </div>
  );
}

export default Dashboard;
