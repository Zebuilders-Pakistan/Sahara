import { Route, Routes } from "react-router-dom";
import { AppShell } from "./components/AppShell";
import { Board } from "./screens/Board";
import { Caregiver } from "./screens/Caregiver";
import { Emergency } from "./screens/Emergency";
import { Feelings } from "./screens/Feelings";
import { Home } from "./screens/Home";
import { Login } from "./screens/Login";
import { MyCards } from "./screens/MyCards";
import { Routine } from "./screens/Routine";
import { Settings } from "./screens/Settings";
import { Sign } from "./screens/Sign";
import { Voice } from "./screens/Voice";

export default function App() {
  return (
    <Routes>
      <Route element={<AppShell />}>
        <Route index element={<Home />} />
        <Route path="board" element={<Board />} />
        <Route path="feelings" element={<Feelings />} />
        <Route path="emergency" element={<Emergency />} />
        <Route path="voice" element={<Voice />} />
        <Route path="sign" element={<Sign />} />
        <Route path="my-cards" element={<MyCards />} />
        <Route path="routine" element={<Routine />} />
        <Route path="caregiver" element={<Caregiver />} />
        <Route path="login" element={<Login />} />
        <Route path="settings" element={<Settings />} />
      </Route>
    </Routes>
  );
}
