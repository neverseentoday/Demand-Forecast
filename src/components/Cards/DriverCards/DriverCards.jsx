import React from "react";
import "./DriverCards.css";

export default function DriverCards({ keyDrivers = [], onSelectDriver }) {
  return (
    <div className="key-drivers-container">

      <div className="driver-card-grid">
        {keyDrivers.map((driver, index) => (
          <div
            key={index}
            className="driver-card"
            onClick={() => onSelectDriver(driver)}
          >
            <div className="driver-card-header">
              <h4 className="driver-name">{driver.driver}</h4>
              {/* <span className="strength-value">
                {Math.round(driver.strength * 100)}%
              </span> */}
            </div>

            <div className="strength-bar">
              <div
                className="strength-fill"
                style={{
                  width: `${driver.strength * 100}%`,
                  background:
                    driver.strength > 0.7
                      ? "#16a34a"
                      : driver.strength > 0.4
                      ? "#facc15"
                      : "#ef4444",
                }}
              ></div>
            </div>

          </div>
        ))}
      </div>
    </div>
  );
}
