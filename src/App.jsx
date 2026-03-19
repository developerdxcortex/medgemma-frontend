import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import PatientsPage from "./pages/PatientsPage";
import PatientDetailPage from "./pages/PatientDetailPage";

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/"                     element={<PatientsPage />} />
        <Route path="/patients/:patientId"  element={<PatientDetailPage />} />
        <Route path="*"                     element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
