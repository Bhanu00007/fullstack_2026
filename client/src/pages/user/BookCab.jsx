import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import API from '../../api';

const BookCab = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [cab, setCab] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Form Fields
  const [pickupState, setPickupState] = useState('');
  const [pickupCity, setPickupCity] = useState('');
  const [dropState, setDropState] = useState('');
  const [dropCity, setDropCity] = useState('');
  const [pickupDate, setPickupDate] = useState('');
  const [pickupTime, setPickupTime] = useState('');
  const [dropDate, setDropDate] = useState('');
  const [dropTime, setDropTime] = useState('');

  // Extras
  const [donationAmount, setDonationAmount] = useState(0);
  const [refreshmentOrdered, setRefreshmentOrdered] = useState(false);
  const [refreshmentDetails, setRefreshmentDetails] = useState('');
  const [discountCode, setDiscountCode] = useState('');
  
  // Calculation results
  const [distance, setDistance] = useState(null);
  const [fareBreakdown, setFareBreakdown] = useState(null);
  const [finalFare, setFinalFare] = useState(null);
  const [discountApplied, setDiscountApplied] = useState({ code: '', amount: 0 });
  const [promoError, setPromoError] = useState('');

  useEffect(() => {
    const fetchCabDetails = async () => {
      try {
        const res = await API.get(`/cars/${id}`);
        setCab(res.data);
      } catch (err) {
        console.error('Error fetching cab details:', err);
        setError('Could not retrieve vehicle details.');
      } finally {
        setLoading(false);
      }
    };
    fetchCabDetails();
  }, [id]);

  // Dynamic calculations when parameters change
  useEffect(() => {
    if (fareBreakdown) {
      let subtotal = fareBreakdown.subtotal;
      let disc = 0;
      
      if (discountApplied.code) {
        if (discountApplied.code === 'UCAB10') disc = Math.round(subtotal * 0.1);
        else if (discountApplied.code === 'UCAB20') disc = Math.round(subtotal * 0.2);
        else if (discountApplied.code === 'UCAB50') disc = Math.round(subtotal * 0.5);
      }

      let refreshmentFee = refreshmentOrdered ? 5 : 0;
      let donation = Number(donationAmount) || 0;
      let total = Math.max(10, subtotal - disc + refreshmentFee + donation);

      setFinalFare(total);
      setDiscountApplied(prev => ({ ...prev, amount: disc }));
    }
  }, [donationAmount, refreshmentOrdered, discountApplied.code, fareBreakdown]);

  const handleCalculateFare = () => {
    if (!pickupCity || !dropCity) {
      return setError('Please fill in pickup and drop cities to calculate the fare.');
    }

    setError('');
    
    // Deterministic distance calculation
    const calcDistance = () => {
      if (pickupCity.toLowerCase() === dropCity.toLowerCase()) return 8;
      const val = Math.abs(pickupCity.charCodeAt(0) - dropCity.charCodeAt(0)) + 5;
      return val > 45 ? 15 : val;
    };

    const tripDistance = calcDistance();
    const subtotal = (tripDistance * cab.pricePerKm) + cab.baseFare;

    setDistance(tripDistance);
    setFareBreakdown({
      baseFare: cab.baseFare,
      distanceCharge: tripDistance * cab.pricePerKm,
      subtotal: subtotal
    });
    setFinalFare(subtotal);
  };

  const handleApplyPromo = () => {
    if (!discountCode) return;
    const promo = discountCode.toUpperCase();
    if (['UCAB10', 'UCAB20', 'UCAB50'].includes(promo)) {
      setDiscountApplied({ code: promo, amount: 0 }); // amount will be calculated by useEffect
      setPromoError('');
    } else {
      setPromoError('Invalid promo code.');
      setDiscountApplied({ code: '', amount: 0 });
    }
  };

  const handleBookRide = async (e) => {
    e.preventDefault();
    if (!pickupState || !pickupCity || !dropState || !dropCity || !pickupDate || !pickupTime || !dropDate || !dropTime) {
      return setError('Please fill in all booking itinerary fields.');
    }

    if (!finalFare) {
      return setError('Please calculate fare before submitting.');
    }

    setLoading(true);
    try {
      const payload = {
        carId: cab._id,
        pickupState,
        pickupCity,
        dropState,
        dropCity,
        pickupDate,
        pickupTime,
        dropDate,
        dropTime,
        extras: {
          donationAmount: Number(donationAmount),
          refreshmentOrdered,
          refreshmentDetails: refreshmentOrdered ? refreshmentDetails || 'Water Bottled & Mints' : '',
          discountCode: discountApplied.code,
          discountAmount: discountApplied.amount
        }
      };

      await API.post('/rides/book', payload);
      navigate('/mybookings');
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.message || 'Booking failed. Please try again.');
      setLoading(false);
    }
  };

  if (loading && !cab) {
    return <div className="container" style={{ textAlign: 'center' }}>Loading cab booking engine...</div>;
  }

  if (error && !cab) {
    return (
      <div className="container" style={{ textAlign: 'center' }}>
        <div style={{ background: 'rgba(239, 68, 68, 0.1)', color: 'var(--danger-color)', border: '1px solid rgba(239, 68, 68, 0.2)', padding: '16px', borderRadius: '12px', marginBottom: '20px' }}>
          {error}
        </div>
        <Link to="/cabs" className="btn btn-primary">Back to Cabs</Link>
      </div>
    );
  }

  return (
    <div className="container">
      <div style={{ marginBottom: '32px' }}>
        <h1 style={{ fontSize: '2.2rem', marginBottom: '8px' }}>Book Your Ride</h1>
        <p style={{ color: 'var(--text-secondary)' }}>Configure trip parameters and checkout safely</p>
      </div>

      <div className="grid-2">
        {/* Left Side: Route Form */}
        <div className="glass-panel">
          <h3 style={{ marginBottom: '20px', fontSize: '1.3rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '10px' }}>
            Trip Details
          </h3>

          <form onSubmit={handleBookRide}>
            {/* Pickup Details */}
            <div className="grid-2" style={{ gap: '16px' }}>
              <div className="form-group">
                <label>Pickup State</label>
                <input
                  type="text"
                  className="form-control"
                  placeholder="e.g. New York"
                  value={pickupState}
                  onChange={(e) => setPickupState(e.target.value)}
                  required
                />
              </div>
              <div className="form-group">
                <label>Pickup City</label>
                <input
                  type="text"
                  className="form-control"
                  placeholder="e.g. Manhattan"
                  value={pickupCity}
                  onChange={(e) => setPickupCity(e.target.value)}
                  required
                />
              </div>
            </div>

            {/* Drop Details */}
            <div className="grid-2" style={{ gap: '16px' }}>
              <div className="form-group">
                <label>Drop State</label>
                <input
                  type="text"
                  className="form-control"
                  placeholder="e.g. New Jersey"
                  value={dropState}
                  onChange={(e) => setDropState(e.target.value)}
                  required
                />
              </div>
              <div className="form-group">
                <label>Drop City</label>
                <input
                  type="text"
                  className="form-control"
                  placeholder="e.g. Newark"
                  value={dropCity}
                  onChange={(e) => setDropCity(e.target.value)}
                  required
                />
              </div>
            </div>

            {/* Timestamps */}
            <div className="grid-2" style={{ gap: '16px' }}>
              <div className="form-group">
                <label>Pickup Date</label>
                <input
                  type="date"
                  className="form-control"
                  value={pickupDate}
                  onChange={(e) => setPickupDate(e.target.value)}
                  required
                />
              </div>
              <div className="form-group">
                <label>Pickup Time</label>
                <input
                  type="time"
                  className="form-control"
                  value={pickupTime}
                  onChange={(e) => setPickupTime(e.target.value)}
                  required
                />
              </div>
            </div>

            <div className="grid-2" style={{ gap: '16px' }}>
              <div className="form-group">
                <label>Drop Date (Est.)</label>
                <input
                  type="date"
                  className="form-control"
                  value={dropDate}
                  onChange={(e) => setDropDate(e.target.value)}
                  required
                />
              </div>
              <div className="form-group">
                <label>Drop Time (Est.)</label>
                <input
                  type="time"
                  className="form-control"
                  value={dropTime}
                  onChange={(e) => setDropTime(e.target.value)}
                  required
                />
              </div>
            </div>

            <button
              type="button"
              className="btn btn-secondary"
              style={{ width: '100%', marginBottom: '20px' }}
              onClick={handleCalculateFare}
            >
              Calculate Fare
            </button>

            {/* Addons Section */}
            <h3 style={{ marginBottom: '20px', fontSize: '1.3rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '10px' }}>
              Checkout Add-ons & Promos
            </h3>

            {/* Promo Code */}
            <div className="form-group">
              <label>Discount Promo Code</label>
              <div style={{ display: 'flex', gap: '8px' }}>
                <input
                  type="text"
                  className="form-control"
                  placeholder="e.g. UCAB10, UCAB20, UCAB50"
                  value={discountCode}
                  onChange={(e) => setDiscountCode(e.target.value)}
                />
                <button type="button" className="btn btn-secondary" onClick={handleApplyPromo}>
                  Apply
                </button>
              </div>
              {discountApplied.code && (
                <span style={{ color: 'var(--success-color)', fontSize: '0.8rem', display: 'block', marginTop: '6px' }}>
                  Promo code <strong>{discountApplied.code}</strong> applied successfully!
                </span>
              )}
              {promoError && (
                <span style={{ color: 'var(--danger-color)', fontSize: '0.8rem', display: 'block', marginTop: '6px' }}>
                  {promoError}
                </span>
              )}
            </div>

            {/* Refreshments */}
            <div className="form-group" style={{ display: 'flex', alignItems: 'center', gap: '10px', margin: '20px 0' }}>
              <input
                type="checkbox"
                id="refreshment"
                style={{ width: '18px', height: '18px', cursor: 'pointer' }}
                checked={refreshmentOrdered}
                onChange={(e) => setRefreshmentOrdered(e.target.checked)}
              />
              <label htmlFor="refreshment" style={{ margin: 0, textTransform: 'none', cursor: 'pointer', fontSize: '0.95rem' }}>
                Pre-order Cabin Refreshments (adds ₹5.00)
              </label>
            </div>

            {refreshmentOrdered && (
              <div className="form-group">
                <label>Refreshment Details</label>
                <input
                  type="text"
                  className="form-control"
                  placeholder="e.g. Bottled Water, Lemon Lime Soda, Chips"
                  value={refreshmentDetails}
                  onChange={(e) => setRefreshmentDetails(e.target.value)}
                />
              </div>
            )}

            {/* Donation */}
            <div className="form-group">
              <label>Optional Carbon-Offset Donation (₹)</label>
              <input
                type="number"
                min="0"
                className="form-control"
                placeholder="e.g. 5"
                value={donationAmount === 0 ? '' : donationAmount}
                onChange={(e) => setDonationAmount(Math.max(0, Number(e.target.value)))}
              />
            </div>

            <button
              type="submit"
              className="btn btn-primary"
              style={{ width: '100%', padding: '14px' }}
              disabled={!finalFare || loading}
            >
              {loading ? 'Booking Ride...' : 'Book Cab'}
            </button>
          </form>
        </div>

        {/* Right Side: Visual Vehicle & Fare Panel */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          {/* Cab Card details */}
          <div className="glass-panel">
            <h3 style={{ marginBottom: '16px', fontSize: '1.2rem' }}>Selected Vehicle</h3>
            <img
              src={cab.carImage !== 'default-car.png' ? `http://localhost:8000/uploads/${cab.carImage}` : 'https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?auto=format&fit=crop&w=400&q=80'}
              alt={cab.carName}
              style={{ width: '100%', height: '180px', objectFit: 'cover', borderRadius: '12px', marginBottom: '16px', border: '1px solid var(--border-color)' }}
            />
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <h4 style={{ fontSize: '1.2rem' }}>{cab.carName}</h4>
                <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Category: {cab.carType}</p>
              </div>
              <span className="badge badge-pending">{cab.carNumber}</span>
            </div>
            <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', marginTop: '8px' }}>
              Driver assigned: <strong>{cab.driverName}</strong>
            </p>
          </div>

          {/* Fare Estimation Card */}
          <div className="glass-panel">
            <h3 style={{ marginBottom: '20px', fontSize: '1.2rem' }}>Fare Estimation</h3>

            {fareBreakdown ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.95rem' }}>
                  <span>Base Booking Fee</span>
                  <span>₹{fareBreakdown.baseFare.toFixed(2)}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.95rem' }}>
                  <span>Distance ({distance} km @ ₹{cab.pricePerKm}/km)</span>
                  <span>₹{fareBreakdown.distanceCharge.toFixed(2)}</span>
                </div>
                
                {discountApplied.code && (
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.95rem', color: 'var(--success-color)' }}>
                    <span>Promo Discount ({discountApplied.code})</span>
                    <span>-₹{discountApplied.amount.toFixed(2)}</span>
                  </div>
                )}

                {refreshmentOrdered && (
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.95rem' }}>
                    <span>Cabin Refreshments</span>
                    <span>₹5.00</span>
                  </div>
                )}

                {donationAmount > 0 && (
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.95rem' }}>
                    <span>Green Offset Donation</span>
                    <span>₹{Number(donationAmount).toFixed(2)}</span>
                  </div>
                )}

                <div style={{ display: 'flex', justifyContent: 'space-between', borderTop: '1px solid var(--border-color)', paddingTop: '16px', marginTop: '4px' }}>
                  <span style={{ fontWeight: 700, fontSize: '1.1rem' }}>Final Cost</span>
                  <span style={{ fontWeight: 700, fontSize: '1.3rem', color: 'var(--accent-color)' }}>
                    ₹{finalFare.toFixed(2)}
                  </span>
                </div>
              </div>
            ) : (
              <div style={{ textAlign: 'center', padding: '20px', color: 'var(--text-muted)', fontSize: '0.9rem' }}>
                Fill in pickup & drop cities above, then click 'Calculate Fare' to see the breakdown.
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default BookCab;
