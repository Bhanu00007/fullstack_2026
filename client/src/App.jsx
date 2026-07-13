import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';

// Layout Components
import NavBar from './components/NavBar';
import ProtectedRoute from './components/ProtectedRoute';

// Public Pages
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';

// Rider Pages
import Uhome from './pages/user/Uhome';
import Cabs from './pages/user/Cabs';
import BookCab from './pages/user/BookCab';
import MyBookings from './pages/user/MyBookings';

// Driver Pages
import Dhome from './pages/driver/Dhome';
import DriverRides from './pages/driver/DriverRides';

// Admin Pages
import Ahome from './pages/admin/Ahome';
import AdminUsers from './pages/admin/AdminUsers';
import UserEdit from './pages/admin/UserEdit';
import Acabs from './pages/admin/Acabs';
import Addcar from './pages/admin/Addcar';
import Acabedit from './pages/admin/Acabedit';
import AdminBookings from './pages/admin/AdminBookings';

function App() {
  return (
    <Router>
      <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
        <NavBar />
        <main style={{ flexGrow: 1 }}>
          <Routes>
            {/* Public paths */}
            <Route path="/" element={<Home />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />

            {/* Rider protected paths */}
            <Route
              path="/uhome"
              element={
                <ProtectedRoute allowedRoles={['user']}>
                  <Uhome />
                </ProtectedRoute>
              }
            />
            <Route
              path="/cabs"
              element={
                <ProtectedRoute allowedRoles={['user']}>
                  <Cabs />
                </ProtectedRoute>
              }
            />
            <Route
              path="/bookcab/:id"
              element={
                <ProtectedRoute allowedRoles={['user']}>
                  <BookCab />
                </ProtectedRoute>
              }
            />
            <Route
              path="/mybookings"
              element={
                <ProtectedRoute allowedRoles={['user']}>
                  <MyBookings />
                </ProtectedRoute>
              }
            />

            {/* Driver protected paths */}
            <Route
              path="/dhome"
              element={
                <ProtectedRoute allowedRoles={['driver']}>
                  <Dhome />
                </ProtectedRoute>
              }
            />
            <Route
              path="/driver-rides"
              element={
                <ProtectedRoute allowedRoles={['driver']}>
                  <DriverRides />
                </ProtectedRoute>
              }
            />

            {/* Admin protected paths */}
            <Route
              path="/ahome"
              element={
                <ProtectedRoute allowedRoles={['admin']}>
                  <Ahome />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin-users"
              element={
                <ProtectedRoute allowedRoles={['admin']}>
                  <AdminUsers />
                </ProtectedRoute>
              }
            />
            <Route
              path="/user-edit/:id"
              element={
                <ProtectedRoute allowedRoles={['admin']}>
                  <UserEdit />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin-cabs"
              element={
                <ProtectedRoute allowedRoles={['admin']}>
                  <Acabs />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin-cabs/add"
              element={
                <ProtectedRoute allowedRoles={['admin']}>
                  <Addcar />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin-cabs/edit/:id"
              element={
                <ProtectedRoute allowedRoles={['admin']}>
                  <Acabedit />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin-bookings"
              element={
                <ProtectedRoute allowedRoles={['admin']}>
                  <AdminBookings />
                </ProtectedRoute>
              }
            />

            {/* Wildcard fallback redirects to Home */}
            <Route path="*" element={<Home />} />
          </Routes>
        </main>
      </div>
    </Router>
  );
}

export default App;
