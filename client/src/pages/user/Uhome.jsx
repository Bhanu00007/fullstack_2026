import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import API from '../../api';

const Uhome = () => {
  const userStr = localStorage.getItem('user');
  const user = userStr ? JSON.parse(userStr) : { name: 'Rider' };
  const [stats, setStats] = useState({
    totalRides: 0,
    activeRides: 0,
    unpaidRides: 0
  });
  const [activeRide, setActiveRide] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchUserRides = async () => {
      try {
        const res = await API.get('/rides/user');
        const rides = res.data;

        const total = rides.length;
        const activeList = rides.filter(
          (r) => !['completed', 'cancelled'].includes(r.status)
        );
        const unpaid = rides.filter((r) => r.paymentStatus === 'unpaid' && r.status === 'completed').length;

        setStats({
          totalRides: total,
          activeRides: activeList.length,
          unpaidRides: unpaid
        });

        if (activeList.length > 0) {
          setActiveRide(activeList[0]); // Get the most recent active ride
        }
      } catch (err) {
        console.error('Error fetching user stats:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchUserRides();
  }, []);

  return (
    <div className="container">
      <div style={{ marginBottom: '40px' }}>
        <h1 style={{ fontSize: '2.5rem' }}>Welcome back, <span style={{ color: 'var(--accent-color)' }}>{user.name}</span>!</h1>
        <p style={{ color: 'var(--text-secondary)', marginTop: '8px' }}>Where would you like to go today?</p>
      </div>

      {activeRide && (
        <div className="glass-panel" style={{ borderLeft: '4px solid var(--accent-color)', marginBottom: '32px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '20px' }}>
          <div>
            <span className="badge badge-pending" style={{ marginBottom: '8px' }}>Active Ride</span>
            <h3 style={{ fontSize: '1.2rem' }}>Trip to {activeRide.dropCity}</h3>
            <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>
              Status: <span style={{ textTransform: 'capitalize', color: 'var(--accent-color)' }}>{activeRide.status.replace('_', ' ')}</span> | Driver: {activeRide.driverName}
            </p>
          </div>
          <Link to={`/mybookings?track=${activeRide._id}`} className="btn btn-primary">
            Track Ride Real-Time
          </Link>
        </div>
      )}

      <div className="grid-3" style={{ marginBottom: '40px' }}>
        <div className="glass-panel" style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          <span style={{ fontSize: '2rem' }}>🚗</span>
          <h3 style={{ fontSize: '1.1rem', color: 'var(--text-secondary)' }}>Total Bookings</h3>
          <span style={{ fontSize: '2.5rem', fontWeight: 800, color: 'var(--accent-color)' }}>{stats.totalRides}</span>
        </div>
        <div className="glass-panel" style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          <span style={{ fontSize: '2rem' }}>📍</span>
          <h3 style={{ fontSize: '1.1rem', color: 'var(--text-secondary)' }}>Active Trips</h3>
          <span style={{ fontSize: '2.5rem', fontWeight: 800, color: 'var(--info-color)' }}>{stats.activeRides}</span>
        </div>
        <div className="glass-panel" style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          <span style={{ fontSize: '2rem' }}>💳</span>
          <h3 style={{ fontSize: '1.1rem', color: 'var(--text-secondary)' }}>Pending Payments</h3>
          <span style={{ fontSize: '2.5rem', fontWeight: 800, color: 'var(--danger-color)' }}>{stats.unpaidRides}</span>
        </div>
      </div>

      <div className="grid-2">
        <div className="glass-panel" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', minHeight: '220px' }}>
          <div>
            <h3 style={{ marginBottom: '12px', fontSize: '1.4rem' }}>Book a New Cab</h3>
            <p style={{ fontSize: '0.95rem', marginBottom: '24px' }}>
              Choose from a variety of vehicle categories like Mini, Sedan, SUV, Luxury, or Bike. Calculate fares instantly before booking.
            </p>
          </div>
          <Link to="/cabs" className="btn btn-primary" style={{ width: 'fit-content' }}>
            Browse Cabs
          </Link>
        </div>

        <div className="glass-panel" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', minHeight: '220px' }}>
          <div>
            <h3 style={{ marginBottom: '12px', fontSize: '1.4rem' }}>My Booking History</h3>
            <p style={{ fontSize: '0.95rem', marginBottom: '24px' }}>
              Monitor your active ride tracking dashboard, verify payment records, order mid-ride refreshments, or download invoices.
            </p>
          </div>
          <Link to="/mybookings" className="btn btn-secondary" style={{ width: 'fit-content' }}>
            View History
          </Link>
        </div>
      </div>
    </div>
  );
};

export default Uhome;
