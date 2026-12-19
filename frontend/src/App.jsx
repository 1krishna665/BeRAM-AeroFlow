
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";

import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import MapView from "./pages/MapView";
import CreateOrder from "./pages/CreateOrder";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Admin Login */}
        <Route path="/" element={<Login />} />

        {/* Admin Dashboard */}
        <Route path="/dashboard" element={<Dashboard />} />

        {/* Live Delivery Map */}
        <Route path="/map" element={<MapView />} />

        {/* Redirect unknown routes */}
        <Route path="*" element={<Navigate to="/" />} />

        {/* Create Order */}
        <Route path="/create-order" element={<CreateOrder />} />  
      </Routes>
    </BrowserRouter>
  );
}

export default App;
