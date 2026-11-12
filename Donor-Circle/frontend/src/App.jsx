import { Routes, Route, useLocation } from "react-router-dom";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";

import Home from "./pages/Home";
import Login from "./pages/Login";
import Register from "./pages/Register";
import PendingApproval from "./pages/PendingApproval";
import ProtectedRoute from "./components/ProtectedRoute";

// Donor pages
import DonorDashboard from "./pages/donor/DonorDashboard";
import Needs from "./pages/donor/Needs";
import NGOs from "./pages/donor/NGOs";
import Notifications from "./pages/donor/Notifications";
import Profile from "./pages/donor/Profile";
import Activity from "./pages/donor/Activity";
import Settings from "./pages/donor/Settings";

// NGO pages
import NGODashboard from "./pages/ngo/NGODashboard";
import AddNeed from "./pages/ngo/AddNeed";
import MyNeeds from "./pages/ngo/MyNeeds";
import DonorResponses from "./pages/ngo/DonorResponses";
import NGOProfile from "./pages/ngo/NGOProfile";
import NGONotifications from "./pages/ngo/Notifications";
import NGOSettings from "./pages/ngo/Settings";

// Admin pages
import AdminDashboard from "./pages/admin/AdminDashboard";
import NGORequests from "./pages/admin/NGORequests";
import Users from "./pages/admin/Users";
import NGOsManagement from "./pages/admin/NGOsManagement";
import NeedsManagement from "./pages/admin/NeedsManagement";

function App() {
  const location = useLocation();

  // Agar URL /donor, /ngo, ya /admin se start ho raha hai,
  // to public Navbar/Footer hide kar do (kyunki wo apna khud ka navbar rakhte hain)
  const isDashboardRoute =
    location.pathname.startsWith("/donor") ||
    location.pathname.startsWith("/ngo") ||
    location.pathname.startsWith("/admin");

  return (
    <>
      {!isDashboardRoute && <Navbar />}

      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        {/* Donor routes - allowedRoles={["donor"]} */}
<Route path="/donor/dashboard" element={<ProtectedRoute allowedRoles={["donor"]}><DonorDashboard /></ProtectedRoute>} />
<Route path="/donor/needs" element={<ProtectedRoute allowedRoles={["donor"]}><Needs /></ProtectedRoute>} />
<Route path="/donor/ngos" element={<ProtectedRoute allowedRoles={["donor"]}><NGOs /></ProtectedRoute>} />
<Route path="/donor/notifications" element={<ProtectedRoute allowedRoles={["donor"]}><Notifications /></ProtectedRoute>} />
<Route path="/donor/profile" element={<ProtectedRoute allowedRoles={["donor"]}><Profile /></ProtectedRoute>} />
<Route path="/donor/activity" element={<ProtectedRoute allowedRoles={["donor"]}><Activity /></ProtectedRoute>} />
<Route path="/donor/settings" element={<ProtectedRoute allowedRoles={["donor"]}><Settings /></ProtectedRoute>} />

{/* NGO routes - allowedRoles={["ngo"]} */}
<Route path="/ngo/dashboard" element={<ProtectedRoute allowedRoles={["ngo"]}><NGODashboard /></ProtectedRoute>} />
<Route path="/ngo/add-need" element={<ProtectedRoute allowedRoles={["ngo"]}><AddNeed /></ProtectedRoute>} />
<Route path="/ngo/my-needs" element={<ProtectedRoute allowedRoles={["ngo"]}><MyNeeds /></ProtectedRoute>} />
<Route path="/ngo/responses" element={<ProtectedRoute allowedRoles={["ngo"]}><DonorResponses /></ProtectedRoute>} />
<Route path="/ngo/profile" element={<ProtectedRoute allowedRoles={["ngo"]}><NGOProfile /></ProtectedRoute>} />
<Route path="/ngo/notifications" element={<ProtectedRoute allowedRoles={["ngo"]}><NGONotifications /></ProtectedRoute>} />
<Route path="/ngo/settings" element={<ProtectedRoute allowedRoles={["ngo"]}><NGOSettings /></ProtectedRoute>} />

{/* Admin routes - allowedRoles={["admin"]} */}
<Route path="/admin/dashboard" element={<ProtectedRoute allowedRoles={["admin"]}><AdminDashboard /></ProtectedRoute>} />
<Route path="/admin/ngo-requests" element={<ProtectedRoute allowedRoles={["admin"]}><NGORequests /></ProtectedRoute>} />
<Route path="/admin/users" element={<ProtectedRoute allowedRoles={["admin"]}><Users /></ProtectedRoute>} />
<Route path="/admin/ngos" element={<ProtectedRoute allowedRoles={["admin"]}><NGOsManagement /></ProtectedRoute>} />
<Route path="/admin/needs" element={<ProtectedRoute allowedRoles={["admin"]}><NeedsManagement /></ProtectedRoute>} />

        <Route path="/pending-approval" element={<PendingApproval />} />
      </Routes>

      {!isDashboardRoute && <Footer />}
    </>
  );
}

export default App;