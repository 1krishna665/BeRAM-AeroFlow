
import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { ArrowLeft, RefreshCw } from "lucide-react";
import api from "../services/api";

function Management() {
  const location = useLocation();
  const navigate = useNavigate();

  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const section = location.pathname.replace("/", "");

  const config = {
    orders: {
      title: "Orders Management",
      endpoint: "/orders",
      columns: ["Order ID", "Customer", "Store", "Rider", "Amount", "Status"]
    },
    riders: {
      title: "Riders Management",
      endpoint: "/riders",
      columns: ["Rider ID", "Name", "Email", "Availability"]
    },
    stores: {
      title: "Stores Management",
      endpoint: "/stores",
      columns: ["Store ID", "Store Name", "Address", "Latitude", "Longitude"]
    }
  };

  const current = config[section];

  const fetchData = async () => {
    if (!current) return;

    try {
      setLoading(true);
      setError("");

      const response = await api.get(current.endpoint);

      const key = section;
      const singularKey = section === "orders"
        ? "orders"
        : section;

      setData(
        response.data[key] ||
        response.data[singularKey] ||
        []
      );
    } catch (err) {
      setError(
        err.response?.data?.message ||
        `Unable to load ${section}.`
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [section]);

  const user = JSON.parse(localStorage.getItem("user") || "{}");

  if (!user.role || user.role !== "admin") {
    return <div className="dashboard-main">Admin access required.</div>;
  }

  if (!current) {
    return <div className="dashboard-main">Page not found.</div>;
  }

  const renderRow = (item) => {
    if (section === "orders") {
      return (
        <>
          <td>#{item.id}</td>
          <td>{item.customer_name || "—"}</td>
          <td>{item.store_name || "—"}</td>
          <td>{item.rider_name || "Not assigned"}</td>
          <td>₹{Number(item.amount || 0).toFixed(2)}</td>
          <td>{item.status || "—"}</td>
        </>
      );
    }

    if (section === "riders") {
      return (
        <>
          <td>{item.id}</td>
          <td>{item.name || "—"}</td>
          <td>{item.email || "—"}</td>
          <td>{item.is_available ? "Available" : "Busy"}</td>
        </>
      );
    }

    return (
      <>
        <td>{item.id}</td>
        <td>{item.name || "—"}</td>
        <td>{item.address || "—"}</td>
        <td>{item.latitude ?? "—"}</td>
        <td>{item.longitude ?? "—"}</td>
      </>
    );
  };

  return (
    <div className="dashboard-main">
      <header className="dashboard-header">
        <div>
          <h1>{current.title}</h1>
          <p>View and monitor BeRAM AeroFlow {section}.</p>
        </div>

        <button className="refresh-button" onClick={fetchData}>
          <RefreshCw size={17} />
          Refresh
        </button>
      </header>

      <button
        className="back-button"
        onClick={() => navigate("/dashboard")}
      >
        <ArrowLeft size={17} />
        Back to Dashboard
      </button>

      {error && <div className="error-message">{error}</div>}

      {loading ? (
        <p className="empty-message">Loading {section}...</p>
      ) : data.length === 0 ? (
        <p className="empty-message">No {section} found.</p>
      ) : (
        <div className="orders-section">
          <div className="section-heading">
            <h2>All {section}</h2>
            <span className="order-count">{data.length} Records</span>
          </div>

          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  {current.columns.map(column => (
                    <th key={column}>{column}</th>
                  ))}
                </tr>
              </thead>

              <tbody>
                {data.map(item => (
                  <tr key={item.id}>
                    {renderRow(item)}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}

export default Management;
