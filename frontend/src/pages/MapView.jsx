
import { useEffect, useState } from "react";
import {
  MapContainer,
  TileLayer,
  Marker,
  Popup
} from "react-leaflet";
import { Bike, Store, Users, RefreshCw } from "lucide-react";
import L from "leaflet";
import api from "../services/api";

// // Fix default Leaflet marker icons in Vite
// import markerIcon from "leaflet/dist/images/marker-icon.png";
// import markerIcon2x from "leaflet/dist/images/marker-icon-2x.png";
// import markerShadow from "leaflet/dist/images/marker-shadow.png";

delete L.Icon.Default.prototype._getIconUrl;

const createMapIcon = (emoji, color, anchor = [19, 19]) =>
  L.divIcon({
    className: "custom-map-marker",
    html: `
      <div style="
        background: ${color};
        width: 38px;
        height: 38px;
        border-radius: 50%;
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 20px;
        border: 3px solid white;
        box-shadow: 0 2px 6px rgba(0,0,0,0.3);
      ">
        ${emoji}
      </div>
    `,
    iconSize: [38, 38],
    iconAnchor: anchor,
    popupAnchor: [0, -19]
  });

const riderIcon = createMapIcon("🏍️", "#2563eb");
const storeIcon = createMapIcon("🏪", "#16a34a");
const customerIcon = createMapIcon("📍", "#dc2626", [-20, 19]);

function MapView() {
  const [riders, setRiders] = useState([]);
  const [stores, setStores] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchLocations = async () => {
    try {
      setError("");

      const [ridersRes, storesRes, customersRes] = await Promise.all([
        api.get("/riders"),
        api.get("/stores"),
        api.get("/customers")
      ]);

      setRiders(ridersRes.data.riders || []);
      setStores(storesRes.data.stores || []);
      setCustomers(customersRes.data.customers || []);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to load map locations."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLocations();

    const interval = setInterval(fetchLocations, 5000);

    return () => clearInterval(interval);
  }, []);

  const validRiders = riders.filter(
    rider =>
      rider.latitude != null &&
      rider.longitude != null
  );

  const validStores = stores.filter(
    store =>
      store.latitude != null &&
      store.longitude != null
  );

  const validCustomers = customers.filter(
    customer =>
      customer.latitude != null &&
      customer.longitude != null
  );

  return (
    <div className="map-page">
      <div className="map-header">
        <div>
          <h1>Live Delivery Map</h1>
          <p>Monitor stores, customers and rider locations</p>
        </div>

        <button className="refresh-button" onClick={fetchLocations}>
          <RefreshCw size={17} />
          Refresh
        </button>
      </div>

      <div className="map-summary">
        <div className="map-summary-card">
          <Bike size={22} />
          <div>
            <span>Riders on Map</span>
            <strong>{validRiders.length}</strong>
          </div>
        </div>

        <div className="map-summary-card">
          <Store size={22} />
          <div>
            <span>Stores</span>
            <strong>{validStores.length}</strong>
          </div>
        </div>

        <div className="map-summary-card">
          <Users size={22} />
          <div>
            <span>Customers</span>
            <strong>{validCustomers.length}</strong>
          </div>
        </div>
      </div>

      {error && <div className="error-message">{error}</div>}

      {loading ? (
        <p className="empty-message">Loading map locations...</p>
      ) : (
        <>
          <div className="map-legend">
            <span>🔵 Riders</span>
            <span>🟢 Stores</span>
            <span>🔴 Customers</span>
          </div>

          <div className="map-container">
            <MapContainer
              center={[21.1458, 79.0882]}
              zoom={13}
              scrollWheelZoom={true}
              className="leaflet-map"
            >
              <TileLayer
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              />

              {validRiders.map(rider => (
                <Marker
                  key={`rider-${rider.id}`}
                  position={[Number(rider.latitude), Number(rider.longitude)]}
                  icon={riderIcon}
                  zIndexOffset={1000}
                >
                  <Popup>
                    <strong>{rider.name}</strong>
                    <br />
                    Rider ID: {rider.id}
                    <br />
                    Status: {rider.is_available ? "Available" : "Busy"}
                    <br />
                    Location: {Number(rider.latitude).toFixed(4)},{" "}
                    {Number(rider.longitude).toFixed(4)}
                  </Popup>
                </Marker>
              ))}

              {validStores.map(store => (
                <Marker
                  key={`store-${store.id}`}
                  position={[Number(store.latitude), Number(store.longitude)]}
                  icon={storeIcon}  
                >
                  <Popup>
                    <strong>{store.name}</strong>
                    <br />
                    Store
                    <br />
                    {store.address}
                  </Popup>
                </Marker>
              ))}

              {validCustomers.map(customer => (
                <Marker
                  key={`customer-${customer.id}`}
                  position={[
                    Number(customer.latitude),
                    Number(customer.longitude)
                  ]}
                  icon={customerIcon}
                >
                  <Popup>
                    <strong>{customer.name}</strong>
                    <br />
                    Customer
                    <br />
                    {customer.address}
                  </Popup>
                </Marker>
              ))}
            </MapContainer>
          </div>
        </>
      )}
    </div>
  );
}

export default MapView;
