import { BrowserRouter, Routes, Route } from "react-router-dom";
import RequireAuth from "./components/RequireAuth";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import { AuthProvider } from "./context/AuthContext";

// Pages
import Home from "./pages/Home";

// Owner pages
import OwnerDashboard from "./pages/OwnerDashboard";
import AddProperty from "./pages/AddProperty";
import MyProperties from "./pages/MyProperties";

// Admin pages
import AdminDashboard from "./pages/AdminDashboard";

// Chat
import ChatPage from "./pages/ChatPage";

// Auth
import Login from "./pages/Login";
import Register from "./pages/Register";
import ForgotPassword from "./pages/ForgotPassword";
import ResetPassword from "./pages/ResetPassword";

// Booking pages
import PropertyList from "./pages/PropertyList";   // ⭐ Show all PG/Hostels
import BookProperty from "./pages/BookProperty";   // ⭐ One-click booking form
import MyBookings from "./pages/MyBookings";       // ⭐ User booking list
import OwnerBookings from "./pages/OwnerBookings"; // ⭐ Owner approve/reject

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <div className="min-h-screen flex flex-col">
          <Navbar />
          
          <main className="flex-grow pt-16">
          <Routes>
            <Route path="/" element={<Home />} />

            {/* Property List */}
            <Route path="/properties" element={<PropertyList />} />

            {/* Auth */}
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/forgot-password" element={<ForgotPassword />} />
            <Route path="/reset-password" element={<ResetPassword />} />

            {/* Owner Pages */}
            <Route path="/owner/dashboard" element={<RequireAuth><OwnerDashboard /></RequireAuth>} />
            <Route path="/owner/add-property" element={<RequireAuth><AddProperty /></RequireAuth>} />
            <Route path="/owner/my-properties" element={<RequireAuth><MyProperties /></RequireAuth>} />

            {/* Admin Pages */}
            <Route path="/admin/dashboard" element={<RequireAuth><AdminDashboard /></RequireAuth>} />

            {/* Chat */}
            <Route path="/chat" element={<RequireAuth><ChatPage /></RequireAuth>} />

            {/* Booking */}
            <Route path="/book/:id" element={<RequireAuth><BookProperty /></RequireAuth>} />
            <Route path="/my-bookings" element={<RequireAuth><MyBookings /></RequireAuth>} />
            <Route path="/owner/bookings" element={<RequireAuth><OwnerBookings /></RequireAuth>} />
          </Routes>
        </main>
        
        <Footer />
      </div>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
