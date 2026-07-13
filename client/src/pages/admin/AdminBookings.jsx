import React, { useState, useEffect } from 'react';
import API from '../../api';

const AdminBookings = () => {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchAllBookings = async () => {
    try {
      const res = await API.get('/rides/all');
      setBookings(res.data);
    } catch (err) {
      console.error(err);
      setError('Could not retrieve booking logs.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAllBookings();
  }, []);

  const handleDeleteBooking = async (rideId) => {
    if (!window.confirm('Are you sure you want to permanently delete this booking record?')) return;
    try {
      await API.delete(`/rides/${rideId}`);
      fetchAllBookings();
    } catch (err) {
      alert(err.response?.data?.message || 'Delete operation failed.');
    }
  };

  const handleCancelBooking = async (rideId) => {
    if (!window.confirm('Are you sure you want to cancel this booking?')) return;
    try {
      await API.put(`/rides/${rideId}/status`, { status: 'cancelled' });
      fetchAllBookings();
    } catch (err) {
      alert(err.response?.data?.message || 'Cancellation failed.');
    }
  };

  return (
    <div className="container">
      <div style={{ marginBottom: '32px' }}>
        <h1 style={{ fontSize: '2.2rem', marginBottom: '8px' }}>Global Booking Monitor</h1>
        <p style={{ color: 'var(--text-secondary)' }}>Supervise all ride flows, transaction receipts, and scheduling parameters</p>
      </div>

      {error && (
        <div style={{ background: 'rgba(239, 68, 68, 0.1)', color: 'var(--danger-color)', border: '1px solid rgba(239, 68, 68, 0.2)', padding: '12px', borderRadius: '12px', marginBottom: '20px' }}>
          {error}
        </div>
      )}

      {loading ? (
        <div style={{ textAlign: 'center', padding: '40px' }}>Loading bookings...</div>
      ) : (
        <div className="glass-panel">
          <h3 style={{ fontSize: '1.4rem', marginBottom: '16px' }}>Master Booking Ledger</h3>
          {bookings.length === 0 ? (
            <p style={{ color: 'var(--text-muted)' }}>No bookings recorded on the platform.</p>
          ) : (
            <div className="table-responsive">
              <table className="custom-table">
                <thead>
                  <tr>
                    <th style={{ width: '60px' }}>Sl. No.</th>
                    <th>Date</th>
                    <th>Rider</th>
                    <th>Itinerary</th>
                    <th>Schedule</th>
                    <th>Driver Assigned</th>
                    <th>Vehicle</th>
                    <th>Fare Cost</th>
                    <th>Paid?</th>
                    <th>Status</th>
                    <th style={{ width: '200px', textAlign: 'right' }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {bookings.map((ride, idx) => (
                    <tr key={ride._id}>
                      <td>{idx + 1}</td>
                      <td style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                        {new Date(ride.bookedDate).toLocaleDateString()}
                      </td>
                      <td style={{ fontWeight: 600 }}>{ride.userName}</td>
                      <td>
                        {ride.pickupCity} → {ride.dropCity}
                      </td>
                      <td>{ride.pickupDate} at {ride.pickupTime}</td>
                      <td>{ride.driverName}</td>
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
                      <td style={{ textAlign: 'right' }}>
                        <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end' }}>
                          {!['completed', 'cancelled'].includes(ride.status) && (
                            <button
                              className="btn btn-danger"
                              style={{ padding: '6px 12px', fontSize: '0.8rem' }}
                              onClick={() => handleCancelBooking(ride._id)}
                            >
                              Cancel
                            </button>
                          )}
                          <button
                            className="btn btn-secondary"
                            style={{ padding: '6px 12px', fontSize: '0.8rem', background: '#3b3b4f', color: '#fff', border: 'none' }}
                            onClick={() => handleDeleteBooking(ride._id)}
                          >
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default AdminBookings;
