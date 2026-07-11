import { Routes, Route } from "react-router-dom"
import Hero from "../pages/Hero"
import Login from "../pages/Login"
import Register from "../pages/Register"
import Dashboard from "../pages/Dashboard"
const AppRoutes = () => {
    return (
        <>
            <Routes>
                <Route path="/hero" element={<Hero />} />
                <Route path="/login" element={<Login />} />
                <Route path="/register" element={<Register />} />
                <Route path="/dashboard" element={<Dashboard />} />
            </Routes>
        </>
    )

}

export default AppRoutes