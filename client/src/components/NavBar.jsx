import React from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';

const NavBar = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const token = localStorage.getItem('token');
  const userStr = localStorage.getItem('user');
  const user = userStr ? JSON.parse(userStr) : null;

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/login');
  };

  const isActive = (path) => {
    return location.pathname === path ? 'active' : '';
  };

  return (
    <nav className="navbar">
      <Link to="/" className="navbar-brand">
        🚕 U<span>cab</span>
      </Link>

      {token && user ? (
        <>
          <ul className="navbar-links">
            {/* User links */}
            {user.role === 'user' && (
              <>
                <li className={`navbar-item ${isActive('/uhome')}`}>
                  <Link to="/uhome">Home</Link>
                </li>
                <li className={`navbar-item ${isActive('/cabs')}`}>
                  <Link to="/cabs">Book Cab</Link>
                </li>
                <li className={`navbar-item ${isActive('/mybookings')}`}>
                  <Link to="/mybookings">My Bookings</Link>
                </li>
              </>
            )}

            {/* Driver links */}
            {user.role === 'driver' && (
              <>
                <li className={`navbar-item ${isActive('/dhome')}`}>
                  <Link to="/dhome">Console</Link>
                </li>
                <li className={`navbar-item ${isActive('/driver-rides')}`}>
                  <Link to="/driver-rides">Ride History</Link>
                </li>
              </>
            )}

            {/* Admin links */}
            {user.role === 'admin' && (
              <>
                <li className={`navbar-item ${isActive('/ahome')}`}>
                  <Link to="/ahome">Dashboard</Link>
                </li>
                <li className={`navbar-item ${isActive('/admin-users')}`}>
                  <Link to="/admin-users">Users & Drivers</Link>
                </li>
                <li className={`navbar-item ${isActive('/admin-cabs')}`}>
                  <Link to="/admin-cabs">Fleet Manager</Link>
                </li>
                <li className={`navbar-item ${isActive('/admin-bookings')}`}>
                  <Link to="/admin-bookings">Bookings</Link>
                </li>
              </>
            )}
          </ul>

          <div className="navbar-user">
            <span className="user-tag">{user.role}</span>
            <span style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{user.name}</span>
            <button className="btn btn-secondary" onClick={handleLogout} style={{ padding: '8px 16px', fontSize: '0.85rem' }}>
              Logout
            </button>
          </div>
        </>
      ) : (
        <div className="navbar-user">
          <Link to="/login" className="btn btn-secondary" style={{ padding: '8px 16px', fontSize: '0.85rem' }}>
            Login
          </Link>
          <Link to="/register" className="btn btn-primary" style={{ padding: '8px 16px', fontSize: '0.85rem' }}>
            Register
          </Link>
        </div>
      )}
    </nav>
  );
};

export default NavBar;
