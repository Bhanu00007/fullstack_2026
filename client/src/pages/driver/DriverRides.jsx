import React, { useState, useEffect } from 'react';
import API from '../../api';

const DriverRides = () => {
  const [rides, setRides] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchHistory = async () => {
      try {
        const res = await API.get('/rides/driver');
        setRides(res.data);
      } catch (err) {
        console.error(err);
        setError('Could not retrieve driver ride history.');
      } finally {
        setLoading(false);
      }
    };
    fetchHistory();
  }, []);

  if (loading) {
    return <div className="container" style={{ textAlign: 'center' }}>Loading ride history...</div>;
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

  const completedRides = rides.filter(r => r.status === 'completed');
  const totalEarnings = completedRides.reduce((sum, r) => sum + r.fare, 0);

  return (
    <div className="container">
      <div style={{ marginBottom: '32px' }}>
        <h1 style={{ fontSize: '2.2rem', marginBottom: '8px' }}>Ride History</h1>
        <p style={{ color: 'var(--text-secondary)' }}>Review all past trips, bookings, and earned payouts</p>
      </div>

      {/* Summary statistics */}
      <div className="grid-2" style={{ marginBottom: '40px' }}>
        <div className="glass-panel" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div>
            <h3 style={{ fontSize: '1rem', color: 'var(--text-secondary)' }}>Completed Trips</h3>
            <span style={{ fontSize: '2.5rem', fontWeight: 800, color: 'var(--success-color)' }}>
              {completedRides.length}
            </span>
          </div>
          <span style={{ fontSize: '3rem' }}>🏁</span>
        </div>

        <div className="glass-panel" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div>
            <h3 style={{ fontSize: '1rem', color: 'var(--text-secondary)' }}>Total Payouts</h3>
            <span style={{ fontSize: '2.5rem', fontWeight: 800, color: 'var(--accent-color)' }}>
              ₹{totalEarnings.toFixed(2)}
            </span>
          </div>
          <span style={{ fontSize: '3rem' }}>💳</span>
        </div>
      </div>

      {/* History table */}
      <div className="glass-panel">
        <h3 style={{ fontSize: '1.25rem', marginBottom: '20px' }}>Trip Ledger</h3>
        {rides.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '40px', color: 'var(--text-muted)' }}>
            No past rides recorded in history.
          </div>
        ) : (
          <div className="table-responsive">
            <table className="custom-table">
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Rider</th>
                  <th>Itinerary (Route)</th>
                  <th>Vehicle</th>
                  <th>Fare</th>
                  <th>Payment</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {rides.map((ride) => (
                  <tr key={ride._id}>
                    <td>{new Date(ride.bookedDate).toLocaleDateString()}</td>
                    <td style={{ fontWeight: 600 }}>{ride.userName}</td>
                    <td>
                      {ride.pickupCity} → {ride.dropCity}
                    </td>
                    <td>{ride.carName}</td>
                    <td style={{ fontWeight: 700, color: 'var(--accent-color)' }}>
                      ₹{ride.fare.toFixed(2)}
                    </td>
                    <td>
                      <span className={`badge badge-${ride.paymentStatus}`}>
                        {ride.paymentStatus}
                      </span>
                    </td>
                    <td>
                      <span className={`badge badge-${ride.status}`}>
                        {ride.status.replace('_', ' ')}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default DriverRides;
