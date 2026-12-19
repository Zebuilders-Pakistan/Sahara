import { Navigate, Route, Routes, useLocation } from "react-router-dom";
import { AppShell } from "./components/AppShell";
import { ThemeSync } from "./components/ThemeSync";
import { Board } from "./screens/Board";
import { Caregiver } from "./screens/Caregiver";
import { Dashboard } from "./screens/Dashboard";
import { Emergency } from "./screens/Emergency";
import { Feelings } from "./screens/Feelings";
import { Landing } from "./screens/Landing";
import { Login } from "./screens/Login";
import { MyCards } from "./screens/MyCards";
import { Routine } from "./screens/Routine";
import { Settings } from "./screens/Settings";
import { Sign } from "./screens/Sign";
import { Voice } from "./screens/Voice";
import { isFocusRoute, useFocusLock } from "./store/focusLock";

export default function App() {
  const location = useLocation();
  const locked = useFocusLock((state) => state.locked);
  if (locked && !isFocusRoute(location.pathname)) {
    return <Navigate to="/board" replace />;
  }

  return (
    <>
      <ThemeSync />
      <Routes>
        {/* Public SaaS Landing & Dummy Auth Pages */}
        <Route path="/" element={<Landing />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Login />} />

        {/* Left-Sidebar Workspace & Dedicated Feature Screens */}
        <Route element={<AppShell />}>
          <Route path="dashboard" element={<Dashboard />} />
          <Route path="board" element={<Board />} />
          <Route path="feelings" element={<Feelings />} />
          <Route path="emergency" element={<Emergency />} />
          <Route path="voice" element={<Voice />} />
          <Route path="sign" element={<Sign />} />
          <Route path="my-cards" element={<MyCards />} />
          <Route path="routine" element={<Routine />} />
          <Route path="caregiver" element={<Caregiver />} />
          <Route path="settings" element={<Settings />} />
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </>
  );
}
