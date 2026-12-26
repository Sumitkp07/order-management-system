import {
  BrowserRouter,
  Navigate,
  Route,
  Routes,
} from 'react-router-dom'
import './App.css'
import { PlaceholderPage } from './pages/PlaceholderPage'
import { LoginPage } from './features/auth/LoginPage'
import { GuestRoute } from './features/auth/GuestRoute'
import { ProtectedRoute } from './features/auth/ProtectedRoute'

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<GuestRoute />}>
          <Route path="/login" element={<LoginPage />} />
        </Route>

        <Route element={<ProtectedRoute />}>
          <Route path="/" element={<Navigate to="/dashboard" replace />} />

          <Route
            path="/dashboard"
            element={
              <PlaceholderPage
                title="Dashboard"
                description="Monitor orders, revenue and business performance."
              />
            }
          />

          <Route
            path="/orders"
            element={
              <PlaceholderPage
                title="Orders"
                description="Search, filter and manage customer orders."
              />
            }
          />

          <Route
            path="/customers"
            element={
              <PlaceholderPage
                title="Customers"
                description="Manage customer information and order history."
              />
            }
          />

          <Route
            path="/products"
            element={
              <PlaceholderPage
                title="Products"
                description="Manage products, pricing and inventory."
              />
            }
          />

          <Route
            path="/notifications"
            element={
              <PlaceholderPage
                title="Notifications"
                description="View and manage your notifications."
              />
            }
          />
        </Route>

        <Route
          path="*"
          element={
            <PlaceholderPage
              title="Page not found"
              description="The page you are looking for does not exist."
            />
          }
        />
      </Routes>
    </BrowserRouter>
  )
}

export default App
