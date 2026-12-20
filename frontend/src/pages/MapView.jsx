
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

delete L.Icon.Default.prototype._getIconUrl;

// Create custom map icons
const createMapIcon = (letter, color) =>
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
        font-size: 18px;
        font-weight: bold;
        color: white;
        border: 3px solid white;
        box-shadow: 0 2px 6px rgba(0,0,0,0.4);
      ">
        ${letter}
      </div>
    `,
    iconSize: [38, 38],
    iconAnchor: [19, 19],
    popupAnchor: [0, -19]
  });

const riderIcon = createMapIcon("🏍️", "#2563eb");
const storeIcon = createMapIcon("🏬", "#16a34a");
const customerIcon = createMapIcon("📍", "#dc2626");

// Separate markers that have identical coordinates
const separateOverlappingMarkers = (riders, stores, customers) => {
  const all = [
    ...riders.map(item => ({ ...item, type: "rider" })),
    ...stores.map(item => ({ ...item, type: "store" })),
    ...customers.map(item => ({ ...item, type: "customer" }))
  ];

  const groups = {};

  all.forEach(item => {
    const key = `${Number(item.latitude).toFixed(6)},${Number(item.longitude).toFixed(6)}`;

    if (!groups[key]) {
      groups[key] = [];
    }

    groups[key].push(item);
  });

  const positions = {};

  Object.values(groups).forEach(group => {
    group.forEach((item, index) => {
      const angle = (2 * Math.PI * index) / group.length;

      // Small visual offset only; database coordinates remain unchanged
      const radius = group.length > 1 ? 0.00025 : 0;

      const latitude =
        Number(item.latitude) + radius * Math.cos(angle);

      const longitude =
        Number(item.longitude) +
        (radius * Math.sin(angle)) /
          Math.cos(Number(item.latitude) * Math.PI / 180);

      positions[`${item.type}-${item.id}`] = [
        latitude,
        longitude
      ];
    });
  });

  return positions;
};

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

  const separatedPositions = separateOverlappingMarkers(
    validRiders,
    validStores,
    validCustomers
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

              {/* Rider markers */}
              {validRiders.map(rider => (
                <Marker
                  key={`rider-${rider.id}`}
                  position={separatedPositions[`rider-${rider.id}`]}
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

              {/* Store markers */}
              {validStores.map(store => (
                <Marker
                  key={`store-${store.id}`}
                  position={separatedPositions[`store-${store.id}`]}
                  icon={storeIcon}
                  zIndexOffset={2000}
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

              {/* Customer markers */}
              {validCustomers.map(customer => (
                <Marker
                  key={`customer-${customer.id}`}
                  position={separatedPositions[`customer-${customer.id}`]}
                  icon={customerIcon}
                  zIndexOffset={500}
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
