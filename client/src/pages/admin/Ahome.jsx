import React, { useState, useEffect } from 'react';
import API from '../../api';

const Ahome = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const res = await API.get('/admin/dashboard');
        setStats(res.data);
      } catch (err) {
        console.error(err);
        setError('Could not retrieve admin dashboard aggregation stats.');
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, []);

  if (loading) {
    return <div className="container" style={{ textAlign: 'center' }}>Loading dashboard analytics...</div>;
  }

  if (error) {
    return (
      <div className="container" style={{ textAlign: 'center' }}>
        <div style={{ background: 'rgba(239, 68, 68, 0.1)', color: 'var(--danger-color)', border: '1px solid rgba(239, 68, 68, 0.2)', padding: '16px', borderRadius: '12px' }}>
          {error}
        </div>
      </div>
    );
  }

  const maxBookingVal = Math.max(...Object.values(stats.bookingsByStatus), 1);
  const maxCabVal = Math.max(...Object.values(stats.cabsByCategory), 1);

  return (
    <div className="container">
      <div style={{ marginBottom: '32px' }}>
        <h1 style={{ fontSize: '2.2rem', marginBottom: '8px' }}>Admin Dashboard</h1>
        <p style={{ color: 'var(--text-secondary)' }}>Overview of platform analytics, registrations, and booking progress</p>
      </div>

      {/* Summary KPI Cards */}
      <div className="grid-4" style={{ marginBottom: '40px' }}>
        <div className="glass-panel" style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
          <span style={{ fontSize: '1.8rem' }}>👥</span>
          <h4 style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>Registered Riders</h4>
          <span style={{ fontSize: '2rem', fontWeight: 800, color: 'var(--accent-color)' }}>{stats.totalUsers}</span>
        </div>

        <div className="glass-panel" style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
          <span style={{ fontSize: '1.8rem' }}>🪪</span>
          <h4 style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>Registered Drivers</h4>
          <span style={{ fontSize: '2rem', fontWeight: 800, color: 'var(--info-color)' }}>{stats.totalDrivers}</span>
        </div>

        <div className="glass-panel" style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
          <span style={{ fontSize: '1.8rem' }}>🚕</span>
          <h4 style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>Cabs Fleet</h4>
          <span style={{ fontSize: '2rem', fontWeight: 800, color: 'var(--success-color)' }}>{stats.totalCabs}</span>
        </div>

        <div className="glass-panel" style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
          <span style={{ fontSize: '1.8rem' }}>💰</span>
          <h4 style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>Total Revenue</h4>
          <span style={{ fontSize: '2rem', fontWeight: 800, color: 'var(--accent-color)' }}>₹{stats.totalRevenue.toFixed(2)}</span>
        </div>
      </div>

      {/* Analytical Charts panel */}
      <div className="grid-2" style={{ gap: '32px' }}>
        {/* Bookings status chart */}
        <div className="glass-panel">
          <h3 style={{ fontSize: '1.25rem', marginBottom: '8px' }}>Bookings by Trip Status</h3>
          <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Status proportions of all {stats.totalBookings} rides</p>
          
          <div className="chart-bar-container">
            {Object.entries(stats.bookingsByStatus).map(([status, count]) => {
              const percentage = (count / maxBookingVal) * 100;
              return (
                <div key={status} className="chart-bar-item">
                  <div className="chart-bar-label" style={{ textTransform: 'capitalize' }}>
                    {status.replace('_', ' ')}
                  </div>
                  <div className="chart-bar-outer">
                    <div 
                      className="chart-bar-inner" 
                      style={{ width: `${percentage}%` }}
                    ></div>
                  </div>
                  <div className="chart-bar-val">{count}</div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Cabs categories chart */}
        <div className="glass-panel">
          <h3 style={{ fontSize: '1.25rem', marginBottom: '8px' }}>Fleet Vehicles by Category</h3>
          <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Distribution of all {stats.totalCabs} cabs</p>

          <div className="chart-bar-container">
            {Object.entries(stats.cabsByCategory).map(([category, count]) => {
              const percentage = (count / maxCabVal) * 100;
              return (
                <div key={category} className="chart-bar-item">
                  <div className="chart-bar-label">{category}</div>
                  <div className="chart-bar-outer">
                    <div 
                      className="chart-bar-inner" 
                      style={{ width: `${percentage}%`, background: 'linear-gradient(90deg, var(--info-color), #60a5fa)' }}
                    ></div>
                  </div>
                  <div className="chart-bar-val">{count}</div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Ahome;
