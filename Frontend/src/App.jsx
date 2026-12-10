import { Routes, Route } from "react-router-dom";
import { AuthProvider } from "./contexts/AuthContext";
import LandingPage from "./pages/LandingPage";
import AuthPage from "./pages/AuthPage";
import CompanyRegisterPage from "./pages/CompanyRegisterPage";
// import OwnerDashboard from "./pages/OwnerDashboard";
// import SuperAdminDashboard from "./pages/SuperAdminDashboard";
import MyShipments from "./pages/MyShipment";
import BookShipment from "./pages/BookShipment";
import ProtectedRoute from "./components/ProtectedRoute";

// import ShipmentDetails from "./pages/ShipmentDetails";

const App = () => {
  return (
    <AuthProvider>
      <Routes>
        {/* public */}
        <Route path="/" element={<LandingPage />} />
        <Route path="/login" element={<AuthPage />} />
        <Route path="/register" element={<AuthPage />} />
        <Route path="/register-company" element={<CompanyRegisterPage />} />
        <Route path="/Shipment" element={<h1>Track Shipment (coming soon)</h1>} />

        {/* customer */}
        <Route element={<ProtectedRoute roles={["customer"]} />}>
          <Route path="/customer/dashboard" element={<MyShipments />} />
          <Route path="/book" element={<BookShipment />} />
          {/* <Route path="/customer/shipments/:id" element={<ShipmentDetails />} /> */}
        </Route>

        {/* owner */}
        {/* <Route element={<ProtectedRoute roles={["owner"]} />}>
          <Route path="/owner/dashboard" element={<OwnerDashboard />} />
        </Route> */}

        {/* driver */}
        <Route element={<ProtectedRoute roles={["driver"]} />}>
          <Route path="/driver/dashboard" element={<h1>Driver Dashboard</h1>} />
        </Route>

        {/* super admin */}
        {/* <Route element={<ProtectedRoute roles={["superadmin"]} />}>
          <Route path="/superadmin/dashboard" element={<SuperAdminDashboard />} />
        </Route> */}

        <Route path="*" element={<h1>404 - Page not found</h1>} />
      </Routes>
    </AuthProvider>
  );
};

export default App;