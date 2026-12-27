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
import DashboardPage from './features/dashboard/DashboardPage'
import AppLayout from './components/layout/AppLayout'
import OrdersPage from './features/orders/OrderPage'
import OrderDetailPage from './features/orders/OrderDetailPage'
import CreateOrderPage from './features/orders/CreateOrderPage'
import CustomerPage from './features/customers/CustomerPage'
import CustomerFormPage from './features/customers/CustomerFormPage'
import CustomerDetailPage from './features/customers/CustomerDetailPage'
import ProductPage from './features/products/ProductPage'
import ProductFormPage from './features/products/ProductFormPage'

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<GuestRoute />}>
          <Route path="/login" element={<LoginPage />} />
        </Route>

        <Route element={<ProtectedRoute />}>
          <Route element={<AppLayout />}>
            <Route path="/" element={<Navigate to="/dashboard" replace />} />

            <Route path="/dashboard" element={<DashboardPage />} />

            {/* Orders Routes */}
            <Route path="/orders" element={<OrdersPage />} />
            <Route path="/orders/create" element={<CreateOrderPage />} />
            <Route path="/orders/:id" element={<OrderDetailPage />} />
            <Route path="/orders/:id/edit" element={<CreateOrderPage />} />

            {/* Customers Routes */}
            <Route path="/customers" element={<CustomerPage />} />
            <Route path="/customers/create" element={<CustomerFormPage />} />
            <Route path="/customers/:id/edit" element={<CustomerFormPage />} />
            <Route path="/customers/:id" element={<CustomerDetailPage />} />

            {/* Products Routes */}
            <Route path="/products" element={<ProductPage />} />
            <Route path="/products/create" element={<ProductFormPage />} />
            <Route path="/products/:id/edit" element={<ProductFormPage />} />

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