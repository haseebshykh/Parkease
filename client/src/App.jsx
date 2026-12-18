import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext.jsx";
import { ParkingProvider } from "./context/ParkingContext.jsx";
import AppNavbar from "./components/AppNavbar.jsx";
import Footer from "./components/Footer.jsx";
import ProtectedRoute from "./routes/ProtectedRoute.jsx";
import Home from "./pages/Home.jsx";
import Login from "./pages/Login.jsx";
import Register from "./pages/Register.jsx";
import Dashboard from "./pages/Dashboard.jsx";
import Slots from "./pages/Slots.jsx";
import BookingHistory from "./pages/BookingHistory.jsx";
import Support from "./pages/Support.jsx";
import Settings from "./pages/Settings.jsx";
import AdminDashboard from "./pages/AdminDashboard.jsx";
import AdminSlots from "./pages/AdminSlots.jsx";
import AdminBookings from "./pages/AdminBookings.jsx";
import AdminUsers from "./pages/AdminUsers.jsx";
import AdminSupport from "./pages/AdminSupport.jsx";
import OperatorDashboard from "./pages/operator/OperatorDashboard.jsx";
import OperatorOccupied from "./pages/operator/OperatorOccupied.jsx";
import OperatorTransactions from "./pages/operator/OperatorTransactions.jsx";
import OperatorSupport from "./pages/OperatorSupport.jsx";
import Legal from "./pages/Legal.jsx";
import NotFound from "./pages/NotFound.jsx";

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider><ParkingProvider><div className="app-shell">
        <AppNavbar />
        <main className="main-content"><Routes>
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/slots" element={<Slots />} />
          <Route path="/support" element={<Support />} />
          <Route path="/privacy" element={<Legal type="privacy" audience="customer" />} />
          <Route path="/terms" element={<Legal type="terms" audience="customer" />} />

          <Route path="/dashboard" element={<ProtectedRoute role="user"><Dashboard /></ProtectedRoute>} />
          <Route path="/history" element={<ProtectedRoute role="user"><BookingHistory /></ProtectedRoute>} />
          <Route path="/settings" element={<ProtectedRoute role="user"><Settings /></ProtectedRoute>} />

          <Route path="/operator" element={<ProtectedRoute roles={["operator", "admin"]}><OperatorDashboard /></ProtectedRoute>} />
          <Route path="/operator/occupied" element={<ProtectedRoute roles={["operator", "admin"]}><OperatorOccupied /></ProtectedRoute>} />
          <Route path="/operator/transactions" element={<ProtectedRoute roles={["operator", "admin"]}><OperatorTransactions /></ProtectedRoute>} />
          <Route path="/operator/support" element={<ProtectedRoute roles={["operator", "admin"]}><OperatorSupport /></ProtectedRoute>} />
          <Route path="/operator/privacy" element={<ProtectedRoute roles={["operator", "admin"]}><Legal type="privacy" audience="operator" /></ProtectedRoute>} />
          <Route path="/operator/terms" element={<ProtectedRoute roles={["operator", "admin"]}><Legal type="terms" audience="operator" /></ProtectedRoute>} />

          <Route path="/admin" element={<ProtectedRoute role="admin"><AdminDashboard /></ProtectedRoute>} />
          <Route path="/admin/slots" element={<ProtectedRoute role="admin"><AdminSlots /></ProtectedRoute>} />
          <Route path="/admin/bookings" element={<ProtectedRoute role="admin"><AdminBookings /></ProtectedRoute>} />
          <Route path="/admin/users" element={<ProtectedRoute role="admin"><AdminUsers /></ProtectedRoute>} />
          <Route path="/admin/support" element={<ProtectedRoute role="admin"><AdminSupport /></ProtectedRoute>} />

          <Route path="/home" element={<Navigate to="/" replace />} />
          <Route path="*" element={<NotFound />} />
        </Routes></main>
        <Footer />
      </div></ParkingProvider></AuthProvider>
    </BrowserRouter>
  );
}
