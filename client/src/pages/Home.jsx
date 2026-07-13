import React from 'react';
import { Link } from 'react-router-dom';

const Home = () => {
  const token = localStorage.getItem('token');
  const userStr = localStorage.getItem('user');
  const user = userStr ? JSON.parse(userStr) : null;

  return (
    <div className="container">
      <header className="hero-section">
        <div className="hero-content">
          <h1 className="hero-title">
            Your Premium Ride, <br />
            Just a Click <span>Away.</span>
          </h1>
          <p className="hero-subtitle">
            Experience premium cab booking with Ucab. Enjoy real-time tracking, transparent pricing,
            pre-ordered refreshments, and professional drivers. Secure, fast, and reliable.
          </p>
          <div className="hero-buttons">
            {token && user ? (
              user.role === 'admin' ? (
                <Link to="/ahome" className="btn btn-primary">
                  Go to Admin Panel
                </Link>
              ) : user.role === 'driver' ? (
                <Link to="/dhome" className="btn btn-primary">
                  Go to Driver Console
                </Link>
              ) : (
                <Link to="/uhome" className="btn btn-primary">
                  Book a Ride Now
                </Link>
              )
            ) : (
              <>
                <Link to="/login" className="btn btn-primary">
                  Login to Book
                </Link>
                <Link to="/register" className="btn btn-secondary">
                  Join as Driver / Rider
                </Link>
              </>
            )}
          </div>
        </div>
        <div className="hero-image">
          <img src="/cab_hero_image.png" alt="Ucab Premium Taxi" onError={(e) => {
            // fallback if custom image hasn't finished copying yet
            e.target.src = 'https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?auto=format&fit=crop&w=600&q=80';
          }} />
        </div>
      </header>

      <section style={{ marginTop: '80px' }}>
        <h2 style={{ textAlign: 'center', marginBottom: '40px', fontSize: '2rem' }}>
          Why Choose <span style={{ color: 'var(--accent-color)' }}>Ucab</span>?
        </h2>
        <div className="grid-3">
          <div className="glass-panel" style={{ textAlign: 'center' }}>
            <div style={{ fontSize: '3rem', marginBottom: '16px' }}>⚡</div>
            <h3 style={{ marginBottom: '12px' }}>Instant Matching</h3>
            <p>Our intelligent system matches you with the nearest available driver instantly, reducing waiting times.</p>
          </div>
          <div className="glass-panel" style={{ textAlign: 'center' }}>
            <div style={{ fontSize: '3rem', marginBottom: '16px' }}>🍪</div>
            <h3 style={{ marginBottom: '12px' }}>In-Ride Refreshments</h3>
            <p>Order water, sodas, or light snacks directly through the app to be ready in the cab when you board.</p>
          </div>
          <div className="glass-panel" style={{ textAlign: 'center' }}>
            <div style={{ fontSize: '3rem', marginBottom: '16px' }}>💳</div>
            <h3 style={{ marginBottom: '12px' }}>Secure Checkout</h3>
            <p>Save payment profiles and checkout seamlessly. Review receipts and trip costs instantly.</p>
          </div>
        </div>
      </section>

      <section className="glass-panel" style={{ marginTop: '100px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '40px', gap: '30px' }}>
        <div>
          <h2 style={{ marginBottom: '12px', fontSize: '1.8rem' }}>Are you a Driver?</h2>
          <p style={{ maxWidth: '600px' }}>
            Earn competitive rates, set your own schedule, and manage your ride pipeline directly inside our console. 
            Register today and start taking bookings.
          </p>
        </div>
        <Link to="/register?role=driver" className="btn btn-primary" style={{ whiteSpace: 'nowrap' }}>
          Drive with Ucab
        </Link>
      </section>
    </div>
  );
};

export default Home;
