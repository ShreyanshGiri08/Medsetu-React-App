import "./style.css";
import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import ProtectedRoute from "./components/ProtectedRoute";

// Public pages
import Home from "./pages/Home";
import BookConsultation from "./pages/BookConsultation";
import FindDoctors from "./pages/FindDoctors";
import Login from "./pages/Login";
import Register from "./pages/Register";
import ForgotPassword from "./pages/ForgotPassword";
import DoctorProfile from "./pages/DoctorProfile";

// Patient pages
import PatientDashboard from "./pages/patient/Dashboard";
import PatientAppointments from "./pages/patient/Appointments";
import MedicalRecords from "./pages/patient/MedicalRecords";
import Prescriptions from "./pages/patient/Prescriptions";
import VitalsTracker from "./pages/patient/VitalsTracker";
import MedicineReminders from "./pages/patient/MedicineReminders";
import AIChat from "./pages/patient/AIChat";
import BookAppointment from "./pages/BookAppointment";

// Doctor pages
import DoctorDashboard from "./pages/doctor/Dashboard";
import WritePrescription from "./pages/doctor/WritePrescription";
import SlotManagement from "./pages/doctor/SlotManagement";

// Admin pages
import AdminDashboard from "./pages/admin/Dashboard";

// Shared
import Notifications from "./pages/Notifications";

function App() {
  return (
    <Router>
      <Routes>
        {/* Public */}
        <Route path="/" element={<Home />} />
        <Route path="/book-consultation" element={<BookConsultation />} />
        <Route path="/find-doctors" element={<FindDoctors />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/doctors/:id" element={<DoctorProfile />} />

        {/* Patient Protected */}
        <Route path="/patient/dashboard" element={<ProtectedRoute roles={["PATIENT"]}><PatientDashboard /></ProtectedRoute>} />
        <Route path="/patient/appointments" element={<ProtectedRoute roles={["PATIENT"]}><PatientAppointments /></ProtectedRoute>} />
        <Route path="/patient/records" element={<ProtectedRoute roles={["PATIENT"]}><MedicalRecords /></ProtectedRoute>} />
        <Route path="/patient/prescriptions" element={<ProtectedRoute roles={["PATIENT"]}><Prescriptions /></ProtectedRoute>} />
        <Route path="/patient/vitals" element={<ProtectedRoute roles={["PATIENT"]}><VitalsTracker /></ProtectedRoute>} />
        <Route path="/patient/reminders" element={<ProtectedRoute roles={["PATIENT"]}><MedicineReminders /></ProtectedRoute>} />
        <Route path="/patient/chat" element={<ProtectedRoute roles={["PATIENT"]}><AIChat /></ProtectedRoute>} />
        <Route path="/book-appointment" element={<ProtectedRoute roles={["PATIENT"]}><BookAppointment /></ProtectedRoute>} />

        {/* Doctor Protected */}
        <Route path="/doctor/dashboard" element={<ProtectedRoute roles={["DOCTOR"]}><DoctorDashboard /></ProtectedRoute>} />
        <Route path="/doctor/prescriptions/new" element={<ProtectedRoute roles={["DOCTOR"]}><WritePrescription /></ProtectedRoute>} />
        <Route path="/doctor/slots" element={<ProtectedRoute roles={["DOCTOR"]}><SlotManagement /></ProtectedRoute>} />

        {/* Admin Protected */}
        <Route path="/admin/dashboard" element={<ProtectedRoute roles={["ADMIN"]}><AdminDashboard /></ProtectedRoute>} />

        {/* Shared Protected */}
        <Route path="/notifications" element={<ProtectedRoute><Notifications /></ProtectedRoute>} />

        {/* Fallback */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Router>
  );
}

export default App;
