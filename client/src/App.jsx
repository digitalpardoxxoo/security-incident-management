import { Navigate, Route, Routes } from "react-router-dom";
import AppLayout from "./layouts/AppLayout";
import Dashboard from "./pages/Dashboard";
import Incidents from "./pages/Incidents";
import IncidentForm from "./pages/IncidentForm";
import IncidentDetails from "./pages/IncidentDetails";
import Guide from "./pages/Guide";
import AuthPage from "./pages/AuthPage";
import ProtectedRoute from "./components/ProtectedRoute";

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<AuthPage mode="login" />} />
      <Route path="/register" element={<AuthPage mode="register" />} />
      <Route element={<ProtectedRoute><AppLayout /></ProtectedRoute>}>
        <Route index element={<Dashboard />} />
        <Route path="guide" element={<Guide />} />
        <Route path="incidents" element={<Incidents />} />
        <Route path="incidents/new" element={<IncidentForm />} />
        <Route path="incidents/:id" element={<IncidentDetails />} />
        <Route path="incidents/:id/edit" element={<IncidentForm />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  );
}
