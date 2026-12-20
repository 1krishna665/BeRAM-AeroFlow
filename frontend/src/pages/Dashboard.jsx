
import { useEffect, useState } from "react";
import { useNavigate, Link, useLocation } from "react-router-dom";
import {
  LayoutDashboard,
  ShoppingBag,
  Bike,
  Store,
  Map,
  LogOut,
  RefreshCw,
  PlusCircle,
  CheckCircle,
  MapPin
} from "lucide-react";
import api from "../services/api";

function Dashboard() {
  const navigate = useNavigate();
  const location = useLocation();

  const [orders, setOrders] = useState([]);
  const [riders, setRiders] = useState([]);
  const [stores, setStores] = useState([]);
  const [loading, setLoading] = useState(true);
  const [acceptingId, setAcceptingId] = useState(null);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const user = JSON.parse(localStorage.getItem("user") || "{}");
  const isAdmin = user.role === "admin";
  const isRider = user.role === "rider";

  const fetchDashboardData = async () => {
    try {
      setError("");

      if (isRider) {
        const response = await api.get("/riders/my-orders");
        setOrders(response.data.orders || []);
        return;
      }

      if (isAdmin) {
        const [ordersRes, ridersRes, storesRes] = await Promise.all([
          api.get("/orders"),
          api.get("/riders"),
          api.get("/stores")
        ]);

        setOrders(ordersRes.data.orders || []);
        setRiders(ridersRes.data.riders || []);
        setStores(storesRes.data.stores || []);
      }
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to load dashboard data. Please check your backend."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!localStorage.getItem("token")) {
      navigate("/");
      return;
    }

    fetchDashboardData();

    const interval = setInterval(fetchDashboardData, 5000);
    return () => clearInterval(interval);
  }, []);

  const handleAcceptOrder = async (orderId) => {
    try {
      setAcceptingId(orderId);
      setError("");
      setSuccess("");

      const response = await api.patch(`/orders/${orderId}/accept`);

      setSuccess(
        response.data.message ||
        `Order #${orderId} accepted and rider assigned successfully!`
      );

      await fetchDashboardData();
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to accept this order. Please try again."
      );
    } finally {
      setAcceptingId(null);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/");
  };

  const placedOrders = orders.filter(
    order => order.status === "placed"
  ).length;

  const assignedOrders = orders.filter(
    order => order.status === "rider_assigned"
  ).length;

  const availableRiders = riders.filter(
    rider => rider.is_available
  ).length;

  return (
    <div className="dashboard-layout">
      <aside className="sidebar">
        <div className="brand">
          <Bike size={28} />
          <span>BeRAM AeroFlow</span>
        </div>

        <nav>
          <Link
            to="/dashboard"
            className={`nav-item ${
              location.pathname === "/dashboard" ? "active" : ""
            }`}
          >
            <LayoutDashboard size={19} />
            Dashboard
          </Link>

          <Link
            to="/map"
            className={`nav-item ${
              location.pathname === "/map" ? "active" : ""
            }`}
          >
            <Map size={19} />
            Live Map
          </Link>

          {isAdmin && (
            <>
              <Link
                to="/orders"
                className={`nav-item ${
                  location.pathname === "/orders" ? "active" : ""
                }`}
              >
                <ShoppingBag size={19} />
                Orders
              </Link>

              <Link
                to="/riders"
                className={`nav-item ${
                  location.pathname === "/riders" ? "active" : ""
                }`}
              >
                <Bike size={19} />
                Riders
              </Link>

              <Link
                to="/stores"
                className={`nav-item ${
                  location.pathname === "/stores" ? "active" : ""
                }`}
              >
                <Store size={19} />
                Stores
              </Link>
            </>
          )}
        </nav>

        <button className="logout-button" onClick={handleLogout}>
          <LogOut size={18} />
          Logout
        </button>
      </aside>

      <main className="dashboard-main">
        <header className="dashboard-header">
          <div>
            <h1>{isRider ? "Rider Dashboard" : "Admin Dashboard"}</h1>
            <p>Welcome back, {user.name || "User"}</p>
          </div>

          <div className="dashboard-header-actions">
            {isAdmin && (
              <button
                className="create-order-button"
                onClick={() => navigate("/create-order")}
              >
                <PlusCircle size={18} />
                Create Order
              </button>
            )}

            <button
              className="refresh-button"
              onClick={fetchDashboardData}
            >
              <RefreshCw size={17} />
              Refresh
            </button>
          </div>
        </header>

        {error && <div className="error-message">{error}</div>}
        {success && <div className="success-message">{success}</div>}

        {isAdmin && (
          <section className="stats-grid">
            <div className="stat-card">
              <div className="stat-icon blue">
                <ShoppingBag />
              </div>
              <div>
                <p>Total Orders</p>
                <h2>{loading ? "..." : orders.length}</h2>
              </div>
            </div>

            <div className="stat-card">
              <div className="stat-icon orange">
                <ShoppingBag />
              </div>
              <div>
                <p>Pending Orders</p>
                <h2>{loading ? "..." : placedOrders}</h2>
              </div>
            </div>

            <div className="stat-card">
              <div className="stat-icon green">
                <Bike />
              </div>
              <div>
                <p>Assigned Orders</p>
                <h2>{loading ? "..." : assignedOrders}</h2>
              </div>
            </div>

            <div className="stat-card">
              <div className="stat-icon purple">
                <Bike />
              </div>
              <div>
                <p>Available Riders</p>
                <h2>{loading ? "..." : availableRiders}</h2>
              </div>
            </div>
          </section>
        )}

        <section className="orders-section">
          <div className="section-heading">
            <div>
              <h2>{isRider ? "My Assigned Orders" : "Recent Orders"}</h2>
              <p>
                {isRider
                  ? "Orders assigned to your rider account"
                  : "Latest delivery orders and their status"}
              </p>
            </div>

            <span className="order-count">
              {orders.length} Orders
            </span>
          </div>

          {loading ? (
            <p className="empty-message">Loading orders...</p>
          ) : orders.length === 0 ? (
            <p className="empty-message">
              {isRider
                ? "No orders assigned to you yet."
                : "No orders found."}
            </p>
          ) : (
            <div className="table-wrapper">
              <table>
                <thead>
                  <tr>
                    <th>Order ID</th>
                    <th>Customer</th>
                    <th>Store</th>

                    {isAdmin && <th>Rider</th>}

                    <th>Amount</th>
                    <th>Status</th>

                    {isRider && <th>Delivery Address</th>}

                    {isAdmin && <th>Action</th>}
                  </tr>
                </thead>

                <tbody>
                  {orders.map(order => (
                    <tr key={order.id}>
                      <td>#{order.id}</td>
                      <td>{order.customer_name}</td>
                      <td>{order.store_name}</td>

                      {isAdmin && (
                        <td>{order.rider_name || "Not assigned"}</td>
                      )}

                      <td>₹{Number(order.amount).toFixed(2)}</td>

                      <td>
                        <span className={`status-badge ${order.status}`}>
                          {order.status.replaceAll("_", " ")}
                        </span>
                      </td>

                      {isRider && (
                        <td>
                          <MapPin size={15} />
                          {order.customer_address}
                        </td>
                      )}

                      {isAdmin && (
                        <td>
                          {order.status === "placed" ? (
                            <button
                              className="accept-order-button"
                              onClick={() => handleAcceptOrder(order.id)}
                              disabled={acceptingId !== null}
                            >
                              <CheckCircle size={16} />
                              {acceptingId === order.id
                                ? "Assigning..."
                                : "Accept"}
                            </button>
                          ) : (
                            <span className="action-completed">
                              {order.status === "cancelled"
                                ? "Cancelled"
                                : "—"}
                            </span>
                          )}
                        </td>
                      )}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </main>
    </div>
  );
}

export default Dashboard;
