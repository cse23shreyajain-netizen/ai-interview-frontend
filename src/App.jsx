import { Routes, Route } from "react-router-dom"

import Home from "./pages/Home"
import Login from "./pages/Login"
import Register from "./pages/Register"
import RoleSelection from "./pages/RoleSelection"
import Dashboard from "./pages/Dashboard"
import Interview from "./pages/Interview"

function App() {

  return (

    <Routes>

      <Route path="/" element={<Home />} />

      <Route path="/login" element={<Login />} />

      <Route path="/register" element={<Register />} />

      <Route path="/select-role" element={<RoleSelection />} />

      <Route path="/dashboard" element={<Dashboard />} />

      <Route path="/interview" element={<Interview />} />

    </Routes>

  )

}

export default App