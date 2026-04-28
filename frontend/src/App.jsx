import { Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider, useAuth } from './context/AuthContext'
import ProtectedRoute from './components/ProtectedRoute'
import Layout from './components/Layout'
import Login from './pages/Login'
import ApplyLeave from './pages/ApplyLeave'
import MyRequests from './pages/MyRequests'
import EmployeeDashboard from './pages/EmployeeDashboard'
import ManagerDashboard from './pages/ManagerDashboard'
import PendingRequests from './pages/PendingRequests'
import TeamRequests from './pages/TeamRequests'
import HRDashboard from './pages/HRDashboard'
import ManageQuotas from './pages/ManageQuotas'
import AllRequests from './pages/AllRequests'

function DashboardRedirect() {
  const { user } = useAuth()
  if (!user) return <Navigate to="/login" replace />
  if (user.role === 'hr') return <HRDashboard />
  if (user.role === 'manager') return <ManagerDashboard />
  return <EmployeeDashboard />
}

function App() {
  return (
    <AuthProvider>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route
          element={
            <ProtectedRoute>
              <Layout />
            </ProtectedRoute>
          }
        >
          <Route path="/" element={<DashboardRedirect />} />
          <Route path="/apply-leave" element={<ApplyLeave />} />
          <Route path="/my-requests" element={<MyRequests />} />
          <Route
            path="/pending-requests"
            element={
              <ProtectedRoute roles={['manager', 'hr']}>
                <PendingRequests />
              </ProtectedRoute>
            }
          />
          <Route
            path="/team-requests"
            element={
              <ProtectedRoute roles={['manager', 'hr']}>
                <TeamRequests />
              </ProtectedRoute>
            }
          />
          <Route
            path="/manage-quotas"
            element={
              <ProtectedRoute roles={['hr']}>
                <ManageQuotas />
              </ProtectedRoute>
            }
          />
          <Route
            path="/all-requests"
            element={
              <ProtectedRoute roles={['hr']}>
                <AllRequests />
              </ProtectedRoute>
            }
          />
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </AuthProvider>
  )
}

export default App
