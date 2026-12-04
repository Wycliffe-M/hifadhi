import { Navigate, Route, Routes } from 'react-router-dom'
import Layout from './components/Layout.jsx'
import ProtectedRoute from './components/ProtectedRoute.jsx'
import Home from './pages/Home.jsx'
import Login from './pages/Login.jsx'
import MyDeliveries from './pages/MyDeliveries.jsx'
import RecordDelivery from './pages/RecordDelivery.jsx'
import Register from './pages/Register.jsx'

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />

      <Route element={<ProtectedRoute />}>
        <Route element={<Layout />}>
          <Route path="/" element={<Home />} />

          <Route element={<ProtectedRoute roles={['OFFICER']} />}>
            <Route path="/deliveries/new" element={<RecordDelivery />} />
          </Route>

          <Route element={<ProtectedRoute roles={['FARMER']} />}>
            <Route path="/my-deliveries" element={<MyDeliveries />} />
          </Route>
        </Route>
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}