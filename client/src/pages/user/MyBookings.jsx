import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import API from '../../api';

const MyBookings = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  // Tracked ride state
  const [trackedRideId, setTrackedRideId] = useState(null);
  const [trackedRide, setTrackedRide] = useState(null);

  // Payment states
  const [paymentRide, setPaymentRide] = useState(null);
  const [paymentMethod, setPaymentMethod] = useState('card');
  const [paymentLoading, setPaymentLoading] = useState(false);
  const [paymentError, setPaymentError] = useState('');

  // Receipt states
  const [receiptData, setReceiptData] = useState(null);

  // Mid-ride refreshment details
  const [newRefreshment, setNewRefreshment] = useState('');
  const [refreshmentSuccess, setRefreshmentSuccess] = useState('');

  const fetchBookings = async () => {
    try {
      const res = await API.get('/rides/user');
      setBookings(res.data);
      
      // If we are currently tracking a ride, update its details too
      if (trackedRideId) {
        const updated = res.data.find(r => r._id === trackedRideId);
        if (updated) setTrackedRide(updated);
      }
    } catch (err) {
      console.error(err);
      setError('Could not retrieve bookings.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBookings();
  }, [trackedRideId]);

  // Handle URL track query parameters
  useEffect(() => {
    const trackId = searchParams.get('track');
    if (trackId) {
      setTrackedRideId(trackId);
      const matched = bookings.find(b => b._id === trackId);
      if (matched) setTrackedRide(matched);
    }
  }, [searchParams, bookings]);

  // Status index for live tracker
  const getStatusIndex = (status) => {
    switch (status) {
      case 'pending': return 0;
      case 'accepted': return 1;
      case 'started': return 2;
      case 'in_progress': return 3;
      case 'completed': return 4;
      default: return 0;
    }
  };

  const handleCancelBooking = async (rideId) => {
    if (!window.confirm('Are you sure you want to cancel this booking?')) return;
    try {
      await API.put(`/rides/${rideId}/status`, { status: 'cancelled' });
      fetchBookings();
    } catch (err) {
      alert(err.response?.data?.message || 'Cancellation failed.');
    }
  };

  const handleRefreshmentOrder = async (e) => {
    e.preventDefault();
    if (!newRefreshment) return;
    try {
      const res = await API.put(`/rides/${trackedRideId}/refreshment`, { refreshmentDetails: newRefreshment });
      setTrackedRide(res.data);
      setNewRefreshment('');
      setRefreshmentSuccess('Refreshment ordered! ₹5.00 added to fare.');
      setTimeout(() => setRefreshmentSuccess(''), 3000);
      fetchBookings();
    } catch (err) {
      alert('Could not order refreshments.');
    }
  };

  const handlePaymentSubmit = async (e) => {
    e.preventDefault();
    setPaymentLoading(true);
    setPaymentError('');
    try {
      await API.post('/payments', {
        rideId: paymentRide._id,
        method: paymentMethod,
        amount: paymentRide.fare
      });
      setPaymentRide(null);
      fetchBookings();
    } catch (err) {
      setPaymentError(err.response?.data?.message || 'Payment simulation failed.');
    } finally {
      setPaymentLoading(false);
    }
  };

  const handleViewReceipt = async (rideId) => {
    try {
      const res = await API.get(`/payments/receipt/${rideId}`);
      setReceiptData(res.data);
    } catch (err) {
      alert('Could not fetch receipt information.');
    }
  };

  return (
    <div className="container">
      {/* Receipt Modal Overlay */}
      {receiptData && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.85)', zIndex: 1000, display: 'flex', justifyContent: 'center', alignItems: 'center', padding: '20px' }}>
          <div className="receipt-wrapper" style={{ width: '100%' }}>
            <div className="receipt-header">
              <div className="receipt-logo">🚕 UCAB</div>
              <p style={{ fontSize: '0.85rem', color: '#555', marginTop: '4px' }}>OFFICIAL RIDE INVOICE</p>
            </div>
            
            <div style={{ fontSize: '0.9rem', marginBottom: '20px' }}>
              <div className="receipt-row">
                <span>Rider Name:</span>
                <span>{receiptData.booking.userName}</span>
              </div>
              <div className="receipt-row">
                <span>Transaction ID:</span>
                <span style={{ fontSize: '0.8rem', fontWeight: 'bold' }}>{receiptData.payment.transactionId}</span>
              </div>
              <div className="receipt-row">
                <span>Date:</span>
                <span>{new Date(receiptData.payment.paymentDate).toLocaleDateString()}</span>
              </div>
              <div className="receipt-row">
                <span>Payment Method:</span>
                <span style={{ textTransform: 'uppercase' }}>{receiptData.payment.method}</span>
              </div>
            </div>

            <div style={{ fontSize: '0.9rem', borderTop: '1px solid #ddd', paddingTop: '12px', marginBottom: '20px' }}>
              <div className="receipt-row" style={{ fontWeight: 'bold' }}>
                <span>Route Itinerary</span>
              </div>
              <p style={{ margin: '4px 0', fontSize: '0.85rem' }}>
                From: {receiptData.booking.pickupCity}, {receiptData.booking.pickupState}
              </p>
              <p style={{ margin: '4px 0', fontSize: '0.85rem' }}>
                To: {receiptData.booking.dropCity}, {receiptData.booking.dropState}
              </p>
            </div>

            <div style={{ fontSize: '0.9rem', borderTop: '1px solid #ddd', paddingTop: '12px', marginBottom: '20px' }}>
              <div className="receipt-row">
                <span>Base Fare:</span>
                <span>₹{receiptData.booking.baseFare.toFixed(2)}</span>
              </div>
              <div className="receipt-row">
                <span>Distance Rate:</span>
                <span>₹{(receiptData.booking.fare - receiptData.booking.baseFare - receiptData.booking.extras.donationAmount - (receiptData.booking.extras.refreshmentOrdered ? 5 : 0) + receiptData.booking.extras.discountAmount).toFixed(2)}</span>
              </div>
              
              {receiptData.booking.extras.discountAmount > 0 && (
                <div className="receipt-row" style={{ color: 'green' }}>
                  <span>Promo Discount:</span>
                  <span>-₹{receiptData.booking.extras.discountAmount.toFixed(2)}</span>
                </div>
              )}

              {receiptData.booking.extras.refreshmentOrdered && (
                <div className="receipt-row">
                  <span>Refreshments Fee:</span>
                  <span>₹5.00</span>
                </div>
              )}

              {receiptData.booking.extras.donationAmount > 0 && (
                <div className="receipt-row">
                  <span>Green Donation Offset:</span>
                  <span>₹{receiptData.booking.extras.donationAmount.toFixed(2)}</span>
                </div>
              )}
            </div>

            <div className="receipt-row receipt-total">
              <span>TOTAL CHARGED:</span>
              <span>₹{receiptData.payment.amount.toFixed(2)}</span>
            </div>

            <div style={{ marginTop: '24px', display: 'flex', gap: '8px' }}>
              <button className="btn btn-primary" onClick={() => window.print()} style={{ flex: 1, padding: '8px 12px', fontSize: '0.85rem' }}>
                Print Receipt
              </button>
              <button className="btn btn-secondary" onClick={() => setReceiptData(null)} style={{ flex: 1, padding: '8px 12px', fontSize: '0.85rem' }}>
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Payment Checkout Modal Overlay */}
      {paymentRide && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.85)', zIndex: 1000, display: 'flex', justifyContent: 'center', alignItems: 'center', padding: '20px' }}>
          <div className="glass-panel" style={{ width: '100%', maxWidth: '400px' }}>
            <h3 style={{ marginBottom: '8px', fontSize: '1.4rem' }}>Pay for Ride</h3>
            <p style={{ color: 'var(--text-secondary)', marginBottom: '20px', fontSize: '0.9rem' }}>
              Complete the payment of <strong>₹{paymentRide.fare.toFixed(2)}</strong> for your trip to {paymentRide.dropCity}.
            </p>

            {paymentError && (
              <div style={{ background: 'rgba(239, 68, 68, 0.1)', color: 'var(--danger-color)', border: '1px solid rgba(239, 68, 68, 0.2)', padding: '10px', borderRadius: '8px', marginBottom: '16px', fontSize: '0.85rem', textAlign: 'center' }}>
                {paymentError}
              </div>
            )}

            <form onSubmit={handlePaymentSubmit}>
              <div className="form-group">
                <label>Payment Method</label>
                <select className="form-control" value={paymentMethod} onChange={(e) => setPaymentMethod(e.target.value)}>
                  <option value="card">Credit / Debit Card</option>
                  <option value="upi">UPI App Transfer</option>
                  <option value="cash">Cash to Driver</option>
                </select>
              </div>

              {paymentMethod === 'card' && (
                <>
                  <div className="form-group">
                    <label>Card Number</label>
                    <input type="text" className="form-control" placeholder="4111 2222 3333 4444" required />
                  </div>
                  <div className="grid-2" style={{ gap: '16px' }}>
                    <div className="form-group">
                      <label>Expiry Date</label>
                      <input type="text" className="form-control" placeholder="MM/YY" required />
                    </div>
                    <div className="form-group">
                      <label>CVV</label>
                      <input type="password" className="form-control" placeholder="123" required />
                    </div>
                  </div>
                </>
              )}

              <button type="submit" className="btn btn-primary" style={{ width: '100%', marginTop: '10px' }} disabled={paymentLoading}>
                {paymentLoading ? 'Processing transaction...' : `Pay ₹${paymentRide.fare.toFixed(2)}`}
              </button>
              <button type="button" className="btn btn-secondary" style={{ width: '100%', marginTop: '8px' }} onClick={() => setPaymentRide(null)}>
                Cancel
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Main Layout Header */}
      <div style={{ marginBottom: '32px' }}>
        <h1 style={{ fontSize: '2.2rem', marginBottom: '8px' }}>My Bookings</h1>
        <p style={{ color: 'var(--text-secondary)' }}>Track live trips, review history, and process payments</p>
      </div>

      {/* Conditional Tracker Panel */}
      {trackedRide && (
        <div className="glass-panel" style={{ marginBottom: '40px', border: '1px solid var(--accent-color)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
            <h3 style={{ fontSize: '1.4rem' }}>Live Trip Tracker</h3>
            <button className="btn btn-secondary" style={{ padding: '6px 12px', fontSize: '0.85rem' }} onClick={() => {
              setTrackedRideId(null);
              setTrackedRide(null);
              setSearchParams({});
            }}>
              Minimize Tracker
            </button>
          </div>

          <div style={{ display: 'flex', gap: '20px', flexWrap: 'wrap', marginBottom: '30px' }}>
            <div style={{ flex: '2 1 350px' }}>
              <div style={{ background: 'var(--bg-secondary)', padding: '16px', borderRadius: '12px', border: '1px solid var(--border-color)', marginBottom: '16px' }}>
                <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>ITINERARY</p>
                <h4 style={{ fontSize: '1.1rem', marginTop: '4px' }}>{trackedRide.pickupCity} → {trackedRide.dropCity}</h4>
                <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', marginTop: '4px' }}>
                  Departing at: {trackedRide.pickupDate} {trackedRide.pickupTime}
                </p>
              </div>

              <div style={{ display: 'flex', gap: '16px', flexWrap: 'wrap' }}>
                <div style={{ background: 'var(--bg-secondary)', padding: '12px 16px', borderRadius: '12px', border: '1px solid var(--border-color)', flex: 1 }}>
                  <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>DRIVER</p>
                  <p style={{ fontWeight: 600, fontSize: '0.95rem', marginTop: '2px' }}>{trackedRide.driverName || 'Matching Driver'}</p>
                </div>
                <div style={{ background: 'var(--bg-secondary)', padding: '12px 16px', borderRadius: '12px', border: '1px solid var(--border-color)', flex: 1 }}>
                  <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>VEHICLE</p>
                  <p style={{ fontWeight: 600, fontSize: '0.95rem', marginTop: '2px' }}>{trackedRide.carName} ({trackedRide.carNumber})</p>
                </div>
              </div>
            </div>

            {/* Refreshment shopping console while riding */}
            <div style={{ flex: '1 1 250px' }} className="glass-panel">
              <h4 style={{ fontSize: '1.1rem', marginBottom: '10px' }}>In-Ride Snacks / Refreshments</h4>
              
              {trackedRide.extras.refreshmentOrdered ? (
                <div style={{ background: 'rgba(16,185,129,0.1)', border: '1px solid rgba(16,185,129,0.2)', padding: '10px', borderRadius: '8px', marginBottom: '10px' }}>
                  <p style={{ fontSize: '0.8rem', color: 'var(--success-color)' }}>ORDERED ADD-ON</p>
                  <p style={{ fontSize: '0.9rem', fontWeight: 600 }}>{trackedRide.extras.refreshmentDetails}</p>
                </div>
              ) : (
                <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '12px' }}>
                  Need a bottle of water, soda, or snacks? Send requests directly to the driver!
                </p>
              )}

              {['accepted', 'started', 'in_progress'].includes(trackedRide.status) && (
                <form onSubmit={handleRefreshmentOrder}>
                  <div className="form-group" style={{ marginBottom: '12px' }}>
                    <input
                      type="text"
                      className="form-control"
                      placeholder="e.g. Diet Coke, Potato Chips"
                      value={newRefreshment}
                      onChange={(e) => setNewRefreshment(e.target.value)}
                      required
                    />
                  </div>
                  <button type="submit" className="btn btn-primary" style={{ width: '100%', padding: '8px' }}>
                    Order (+₹5.00)
                  </button>
                </form>
              )}
              {refreshmentSuccess && (
                <p style={{ color: 'var(--success-color)', fontSize: '0.8rem', marginTop: '6px', textAlign: 'center' }}>
                  {refreshmentSuccess}
                </p>
              )}
            </div>
          </div>

          {/* Stepper Tracking Visualizer */}
          <div className="tracker-container">
            <div className="tracker-steps">
              {/* Computed progress line */}
              <div 
                className="tracker-progress-bar"
                style={{ width: `${(getStatusIndex(trackedRide.status) - 1) * 33.33}%` }}
              ></div>

              <div className={`tracker-step ${getStatusIndex(trackedRide.status) >= 1 ? 'completed' : ''} ${trackedRide.status === 'accepted' ? 'active' : ''}`}>
                <div className="tracker-dot">1</div>
                <span className="tracker-label">Accepted</span>
              </div>

              <div className={`tracker-step ${getStatusIndex(trackedRide.status) >= 2 ? 'completed' : ''} ${trackedRide.status === 'started' ? 'active' : ''}`}>
                <div className="tracker-dot">2</div>
                <span className="tracker-label">Started</span>
              </div>

              <div className={`tracker-step ${getStatusIndex(trackedRide.status) >= 3 ? 'completed' : ''} ${trackedRide.status === 'in_progress' ? 'active' : ''}`}>
                <div className="tracker-dot">3</div>
                <span className="tracker-label">In Progress</span>
              </div>

              <div className={`tracker-step ${getStatusIndex(trackedRide.status) >= 4 ? 'completed' : ''} ${trackedRide.status === 'completed' ? 'active' : ''}`}>
                <div className="tracker-dot">4</div>
                <span className="tracker-label">Arrived</span>
              </div>
            </div>
          </div>

          <div style={{ textAlign: 'center', marginTop: '20px' }}>
            <button className="btn btn-secondary" style={{ padding: '8px 16px' }} onClick={fetchBookings}>
              🔄 Refresh Tracking Status
            </button>
            <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '8px' }}>
              (Drivers will update the ride status as they pick you up and complete the journey)
            </p>
          </div>
        </div>
      )}

      {/* Bookings History list */}
      {loading ? (
        <div style={{ textAlign: 'center', padding: '40px' }}>Loading trip histories...</div>
      ) : bookings.length === 0 ? (
        <div className="glass-panel" style={{ textAlign: 'center', padding: '60px' }}>
          <div style={{ fontSize: '3rem', marginBottom: '16px' }}>🚏</div>
          <h3>No rides booked yet</h3>
          <p style={{ color: 'var(--text-secondary)', marginTop: '8px' }}>Your trip history will appear here once you book a cab.</p>
          <Link to="/cabs" className="btn btn-primary" style={{ marginTop: '20px' }}>Book a Ride</Link>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          {bookings.map((ride) => (
            <div key={ride._id} className="glass-panel list-item-card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '20px' }}>
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap', marginBottom: '8px' }}>
                  <span className={`badge badge-${ride.status}`}>{ride.status.replace('_', ' ')}</span>
                  <span className={`badge badge-${ride.paymentStatus}`}>{ride.paymentStatus}</span>
                  <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                    Booked on: {new Date(ride.bookedDate).toLocaleDateString()}
                  </span>
                </div>

                <h3 style={{ fontSize: '1.25rem', marginBottom: '6px' }}>
                  {ride.pickupCity} ({ride.pickupState}) → {ride.dropCity} ({ride.dropState})
                </h3>

                <div className="grid-3" style={{ gap: '16px', marginTop: '12px' }}>
                  <div style={{ fontSize: '0.85rem' }}>
                    <span style={{ color: 'var(--text-muted)' }}>Vehicle:</span> {ride.carName} ({ride.carNumber})
                  </div>
                  <div style={{ fontSize: '0.85rem' }}>
                    <span style={{ color: 'var(--text-muted)' }}>Driver:</span> {ride.driverName}
                  </div>
                  <div style={{ fontSize: '0.85rem' }}>
                    <span style={{ color: 'var(--text-muted)' }}>Schedule:</span> {ride.pickupDate} {ride.pickupTime}
                  </div>
                </div>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '12px' }}>
                <div style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--accent-color)' }}>
                  ₹{ride.fare.toFixed(2)}
                </div>

                <div style={{ display: 'flex', gap: '8px' }}>
                  {/* Cancel Option */}
                  {ride.status === 'pending' && (
                    <button className="btn btn-danger" style={{ padding: '8px 14px', fontSize: '0.8rem' }} onClick={() => handleCancelBooking(ride._id)}>
                      Cancel Ride
                    </button>
                  )}

                  {/* Track Option */}
                  {['accepted', 'started', 'in_progress'].includes(ride.status) && (
                    <button className="btn btn-primary" style={{ padding: '8px 14px', fontSize: '0.8rem' }} onClick={() => setTrackedRideId(ride._id)}>
                      Track Live
                    </button>
                  )}

                  {/* Pay Option */}
                  {ride.status === 'completed' && ride.paymentStatus === 'unpaid' && (
                    <button className="btn btn-primary" style={{ padding: '8px 14px', fontSize: '0.8rem' }} onClick={() => setPaymentRide(ride)}>
                      Pay Now
                    </button>
                  )}

                  {/* Invoice Receipt Option */}
                  {ride.paymentStatus === 'paid' && (
                    <button className="btn btn-secondary" style={{ padding: '8px 14px', fontSize: '0.8rem' }} onClick={() => handleViewReceipt(ride._id)}>
                      Receipt
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default MyBookings;
