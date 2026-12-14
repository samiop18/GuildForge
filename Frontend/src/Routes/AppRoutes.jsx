import { Routes, Route } from "react-router-dom"
import Hero from "../pages/Hero"
import Login from "../pages/Login"
import Register from "../pages/Register"
import Dashboard from "../pages/Dashboard"
import Messages from "../pages/Messages"
import Profile from "../pages/Profile"
import Teams from "../pages/Teams"
import Discovery from "../pages/Discovery"
import CompleteProfile from "../pages/CompleteProfile"

const AppRoutes = () => {
    return (
        <>
            <Routes>
                <Route path="/dashboard" element={<Dashboard />} />
                <Route path="/" element={<Hero />} />
                <Route path="/login" element={<Login />} />
                <Route path="/register" element={<Register />} />
                <Route path="/teams" element={<Teams />} />
                <Route path="/discovery" element={<Discovery />} />
                <Route path="/messages" element={<Messages />} />
                <Route path="/profile" element={<Profile />} />
                <Route path="/complete-profile" element={<CompleteProfile />} />
            </Routes>
        </>
    )

}

export default AppRoutes