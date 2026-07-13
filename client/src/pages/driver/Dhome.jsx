import React, { useState, useEffect } from 'react';
import API from '../../api';

const Dhome = () => {
  const [profile, setProfile] = useState(null);
  const [rides, setRides] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchDriverData = async () => {
    try {
      const profileRes = await API.get('/drivers/profile');
      setProfile(profileRes.data);

      const ridesRes = await API.get('/rides/driver');
      setRides(ridesRes.data);
    } catch (err) {
      console.error(err);
      setError('Could not retrieve driver console profile details.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDriverData();
  }, []);

  const handleStatusChange = async (e) => {
    const newStatus = e.target.value;
    try {
      await API.put('/drivers/status', { status: newStatus });
      fetchDriverData();
    } catch (err) {
      alert(err.response?.data?.message || 'Could not update availability.');
    }
  };

  const handleAcceptRide = async (rideId) => {
    try {
      await API.put(`/rides/${rideId}/status`, { status: 'accepted' });
      fetchDriverData();
    } catch (err) {
      alert(err.response?.data?.message || 'Acceptance failed.');
    }
  };

  const handleRejectRide = async (rideId) => {
    try {
      await API.put(`/rides/${rideId}/status`, { status: 'cancelled' });
      fetchDriverData();
    } catch (err) {
      alert(err.response?.data?.message || 'Rejection failed.');
    }
  };

  const handleAdvanceStatus = async (rideId, nextStatus) => {
    try {
      await API.put(`/rides/${rideId}/status`, { status: nextStatus });
      fetchDriverData();
    } catch (err) {
      alert(err.response?.data?.message || 'Status transition failed.');
    }
  };

  if (loading) {
    return <div className="container" style={{ textAlign: 'center' }}>Loading driver console...</div>;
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

  const { driver, vehicle } = profile;
  const isApproved = driver.verificationStatus === 'approved';

  // Sort rides
  const pendingRequests = rides.filter(r => r.status === 'pending');
  const activeRide = rides.find(r => ['accepted', 'started', 'in_progress'].includes(r.status));

  return (
    <div className="container">
      <div style={{ marginBottom: '45px' }}>
        <h1 style={{ fontSize: '2.4rem', marginBottom: '8px' }}>Driver Console</h1>
        <p style={{ color: 'var(--text-secondary)' }}>Welcome, {driver.userId.name}. Monitor earnings and accept ride pipelines.</p>
      </div>

      {/* Verification Warning Alert */}
      {driver.verificationStatus !== 'approved' && (
        <div className="glass-panel" style={{ borderLeft: '4px solid var(--danger-color)', marginBottom: '32px', background: 'rgba(239, 68, 68, 0.05)' }}>
          <h3 style={{ color: 'var(--danger-color)', marginBottom: '4px' }}>Account Status: Verification Pending</h3>
          <p style={{ fontSize: '0.9rem' }}>
            Your driver license and vehicle documents are currently being reviewed by our administrators. 
            You will not be able to go Online or accept rides until your account is approved.
          </p>
        </div>
      )}

      {/* Driver Stats Dashboard */}
      <div className="grid-3" style={{ marginBottom: '40px' }}>
        {/* Earnings Card */}
        <div className="glass-panel" style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          <span style={{ fontSize: '2rem' }}>💰</span>
          <h3 style={{ fontSize: '1.1rem', color: 'var(--text-secondary)' }}>Total Earnings</h3>
          <span style={{ fontSize: '2.5rem', fontWeight: 800, color: 'var(--accent-color)' }}>
            ₹{driver.earnings.toFixed(2)}
          </span>
        </div>

        {/* Availability Status Card */}
        <div className="glass-panel" style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          <span style={{ fontSize: '2rem' }}>📶</span>
          <h3 style={{ fontSize: '1.1rem', color: 'var(--text-secondary)' }}>Availability Status</h3>
          <div style={{ marginTop: '8px' }}>
            <select 
              className="form-control" 
              value={driver.status} 
              onChange={handleStatusChange}
              disabled={!isApproved}
              style={{ fontWeight: 600, border: '1px solid var(--accent-color)' }}
            >
              <option value="offline">OFFLINE</option>
              <option value="available">ONLINE (Available)</option>
              <option value="busy">BUSY (On Ride)</option>
            </select>
          </div>
          <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '4px' }}>
            {!isApproved ? 'Unverified accounts must remain offline.' : 'Go online to receive incoming booking alerts.'}
          </p>
        </div>

        {/* Registered Vehicle Card */}
        <div className="glass-panel" style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          <span style={{ fontSize: '2rem' }}>🚕</span>
          <h3 style={{ fontSize: '1.1rem', color: 'var(--text-secondary)' }}>Assigned Vehicle</h3>
          {vehicle ? (
            <div style={{ marginTop: '4px' }}>
              <p style={{ fontWeight: 600, fontSize: '1.1rem' }}>{vehicle.carName}</p>
              <span className="badge badge-accepted" style={{ marginTop: '4px' }}>{vehicle.carNumber}</span>
              <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginLeft: '10px' }}>({vehicle.carType})</span>
            </div>
          ) : (
            <p style={{ color: 'var(--danger-color)', fontSize: '0.9rem', fontWeight: 500, marginTop: '8px' }}>
              No vehicle registered yet. Please contact administrators.
            </p>
          )}
        </div>
      </div>

      <div className="grid-2">
        {/* Active Ongoing Ride Panel */}
        <div className="glass-panel">
          <h3 style={{ fontSize: '1.3rem', marginBottom: '20px', borderBottom: '1px solid var(--border-color)', paddingBottom: '10px' }}>
            Current Active Journey
          </h3>

          {activeRide ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span className={`badge badge-${activeRide.status}`}>{activeRide.status.replace('_', ' ')}</span>
                <span style={{ fontWeight: 700, color: 'var(--accent-color)' }}>Fare: ₹{activeRide.fare.toFixed(2)}</span>
              </div>

              <div>
                <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>RIDER</p>
                <p style={{ fontWeight: 600, fontSize: '1.1rem' }}>{activeRide.userName}</p>
              </div>

              <div>
                <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>ITINERARY</p>
                <p style={{ fontWeight: 500 }}>From: {activeRide.pickupCity}, {activeRide.pickupState}</p>
                <p style={{ fontWeight: 500 }}>To: {activeRide.dropCity}, {activeRide.dropState}</p>
              </div>

              {activeRide.extras.refreshmentOrdered && (
                <div style={{ background: 'rgba(59, 130, 246, 0.1)', border: '1px solid rgba(59, 130, 246, 0.2)', padding: '12px', borderRadius: '8px' }}>
                  <p style={{ fontSize: '0.75rem', fontWeight: 'bold', color: 'var(--info-color)' }}>🍪 REFRESMENT ORDER REQUESTED</p>
                  <p style={{ fontSize: '0.9rem', marginTop: '2px' }}>{activeRide.extras.refreshmentDetails}</p>
                </div>
              )}

              {/* Transit progression buttons */}
              <div style={{ marginTop: '20px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
                {activeRide.status === 'accepted' && (
                  <button 
                    className="btn btn-primary" 
                    onClick={() => handleAdvanceStatus(activeRide._id, 'started')}
                  >
                    Start Driving to Pickup Location
                  </button>
                )}
                {activeRide.status === 'started' && (
                  <button 
                    className="btn btn-primary" 
                    onClick={() => handleAdvanceStatus(activeRide._id, 'in_progress')}
                  >
                    Start Trip Journey (Rider Onboard)
                  </button>
                )}
                {activeRide.status === 'in_progress' && (
                  <button 
                    className="btn btn-success" 
                    onClick={() => handleAdvanceStatus(activeRide._id, 'completed')}
                  >
                    Arrive & Complete Trip (Drop-off)
                  </button>
                )}
                
                <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textAlign: 'center' }}>
                  Advancing status updates the rider's real-time tracker.
                </p>
              </div>
            </div>
          ) : (
            <div style={{ textAlign: 'center', padding: '40px', color: 'var(--text-muted)' }}>
              No active ride booking currently in transit.
            </div>
          )}
        </div>

        {/* Pending Requests Queue Panel */}
        <div className="glass-panel">
          <h3 style={{ fontSize: '1.3rem', marginBottom: '20px', borderBottom: '1px solid var(--border-color)', paddingBottom: '10px' }}>
            Pending Booking Request Pipeline
          </h3>

          {pendingRequests.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '40px', color: 'var(--text-muted)' }}>
              No new ride requests in your queue. Go Online to receive bookings.
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              {pendingRequests.map((request) => (
                <div 
                  key={request._id} 
                  className="list-item-card"
                  style={{ padding: '16px', borderRadius: '12px' }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                    <span style={{ fontWeight: 600, fontSize: '0.95rem' }}>{request.userName}</span>
                    <span style={{ fontWeight: 700, color: 'var(--accent-color)' }}>₹{request.fare.toFixed(2)}</span>
                  </div>

                  <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                    Pickup: {request.pickupCity} ({request.pickupState})
                  </p>
                  <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                    Drop-off: {request.dropCity} ({request.dropState})
                  </p>
                  <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', margin: '4px 0' }}>
                    Scheduled: {request.pickupDate} at {request.pickupTime}
                  </p>
                  
                  {request.extras.refreshmentOrdered && (
                    <div style={{ background: 'rgba(245,197,24,0.1)', padding: '6px', borderRadius: '6px', fontSize: '0.75rem', marginTop: '6px' }}>
                      🍪 Includes refreshments request
                    </div>
                  )}

                  <div style={{ display: 'flex', gap: '8px', marginTop: '12px' }}>
                    <button 
                      className="btn btn-success" 
                      style={{ flex: 1, padding: '6px 12px', fontSize: '0.85rem' }} 
                      onClick={() => handleAcceptRide(request._id)}
                    >
                      Accept
                    </button>
                    <button 
                      className="btn btn-danger" 
                      style={{ flex: 1, padding: '6px 12px', fontSize: '0.85rem' }} 
                      onClick={() => handleRejectRide(request._id)}
                    >
                      Reject
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Dhome;
