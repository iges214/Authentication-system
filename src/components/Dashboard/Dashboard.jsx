import React, { useState, useEffect } from "react";
import { useAuth } from "../../context/AuthContext";
import authService from "../../services/authService";
import "./Dashboard.css";

const Dashboard = () => {
  const { user, isAdmin, logout } = useAuth();
  const [dashboardData, setDashboardData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      let data;
      if (isAdmin) {
        data = await authService.getAdminDashboard();
      } else {
        data = await authService.getUserDashboard();
      }
      console.log("Dashboard data received:", data); // Debug log
      setDashboardData(data);
      setError(null);
    } catch (err) {
      setError("Failed to load dashboard data");
      console.error("Dashboard error:", err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="loading">Loading dashboard...</div>;
  }

  if (error) {
    return <div className="error">{error}</div>;
  }

  // Helper function to render different value types
  const renderValue = (value) => {
    // If it's null or undefined
    if (value === null || value === undefined) {
      return <span className="null-value">N/A</span>;
    }

    // If it's an array
    if (Array.isArray(value)) {
      return (
        <div className="array-value">
          {value.length === 0 ? (
            <span className="empty-array">No items</span>
          ) : (
            value.map((item, index) => (
              <div key={index} className="array-item">
                {typeof item === "object" ? (
                  // If array item is an object (like {action, time})
                  <div className="object-item">
                    {Object.entries(item).map(([objKey, objValue]) => (
                      <span key={objKey} className="object-property">
                        <strong>{objKey}:</strong> {String(objValue)}
                      </span>
                    ))}
                  </div>
                ) : (
                  // If array item is primitive
                  <span>{String(item)}</span>
                )}
              </div>
            ))
          )}
        </div>
      );
    }

    // If it's an object (but not array)
    if (typeof value === "object") {
      return (
        <div className="object-value">
          {Object.entries(value).map(([objKey, objValue]) => (
            <div key={objKey} className="object-property">
              <strong>{objKey}:</strong> {String(objValue)}
            </div>
          ))}
        </div>
      );
    }

    // If it's a primitive (string, number, boolean)
    return <span className="primitive-value">{String(value)}</span>;
  };

  return (
    <div className="dashboard">
      <div className="dashboard-header">
        <h1>Welcome, {user?.username}!</h1>
        <p className="role-badge">{isAdmin ? "Administrator" : "User"}</p>
        <button onClick={logout} className="btn-logout">
          Logout
        </button>
      </div>

      <div className="dashboard-content">
        <div className="user-info">
          <h2>User Information</h2>
          <div className="info-card">
            <p>
              <strong>Username:</strong> {user?.username}
            </p>
            <p>
              <strong>Email:</strong> {user?.email}
            </p>
            <p>
              <strong>Role:</strong> {user?.role}
            </p>
          </div>
        </div>

        {dashboardData && (
          <div className="dashboard-stats">
            <h2>Dashboard Statistics</h2>

            {/* Show message if present */}
            {dashboardData.message && (
              <div className="dashboard-message">{dashboardData.message}</div>
            )}

            <div className="stats-grid">
              {Object.entries(dashboardData.data || {}).map(([key, value]) => (
                <div key={key} className="stat-card">
                  <h3>
                    {key
                      .replace(/([A-Z])/g, " $1")
                      .replace(/^./, (str) => str.toUpperCase())}
                  </h3>
                  <div className="stat-value-container">
                    {renderValue(value)}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Dashboard;
