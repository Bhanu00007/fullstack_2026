import React, { useState, useEffect } from 'react';
import { useNavigate, Link, useSearchParams } from 'react-router-dom';
import API from '../api';

const Register = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [role, setRole] = useState('user'); // 'user' or 'driver'

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    licenseNumber: '',
    contactInfo: ''
  });

  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    // If role query parameter is passed (e.g. ?role=driver)
    const roleParam = searchParams.get('role');
    if (roleParam === 'driver') {
      setRole('driver');
    } else {
      setRole('user');
    }
  }, [searchParams]);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const { name, email, password, confirmPassword, licenseNumber, contactInfo } = formData;

    if (!name || !email || !password || !confirmPassword) {
      return setError('Please fill in all core fields.');
    }

    if (password !== confirmPassword) {
      return setError('Passwords do not match.');
    }

    if (role === 'driver' && (!licenseNumber || !contactInfo)) {
      return setError('Drivers must provide licensing and contact details.');
    }

    setLoading(true);
    try {
      if (role === 'driver') {
        const res = await API.post('/drivers/register', {
          name,
          email,
          password,
          licenseNumber,
          contactInfo
        });
        setSuccess('Registration successful! Waiting for admin account verification.');
        setTimeout(() => {
          const { token, ...userData } = res.data;
          localStorage.setItem('token', token);
          localStorage.setItem('user', JSON.stringify(userData));
          navigate('/dhome');
        }, 2000);
      } else {
        const res = await API.post('/users/register', {
          name,
          email,
          password,
          role: 'user'
        });
        setSuccess('Account created successfully!');
        setTimeout(() => {
          const { token, ...userData } = res.data;
          localStorage.setItem('token', token);
          localStorage.setItem('user', JSON.stringify(userData));
          navigate('/uhome');
        }, 1500);
      }
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.message || 'Registration failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container" style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '80vh' }}>
      <div className="glass-panel" style={{ width: '100%', maxWidth: '480px' }}>
        <h2 style={{ textAlign: 'center', marginBottom: '8px', fontSize: '2rem' }}>Create Account</h2>
        <p style={{ textAlign: 'center', color: 'var(--text-secondary)', marginBottom: '24px' }}>Register to start booking rides</p>

        {/* Role Toggle Tabs */}
        <div style={{ display: 'flex', background: 'var(--bg-tertiary)', borderRadius: '12px', padding: '4px', marginBottom: '24px' }}>
          <button
            type="button"
            className="btn"
            style={{
              flex: 1,
              background: role === 'user' ? 'var(--accent-color)' : 'transparent',
              color: role === 'user' ? '#000000' : 'var(--text-secondary)',
              borderRadius: '8px',
              padding: '8px'
            }}
            onClick={() => setRole('user')}
          >
            Rider
          </button>
          <button
            type="button"
            className="btn"
            style={{
              flex: 1,
              background: role === 'driver' ? 'var(--accent-color)' : 'transparent',
              color: role === 'driver' ? '#000000' : 'var(--text-secondary)',
              borderRadius: '8px',
              padding: '8px'
            }}
            onClick={() => setRole('driver')}
          >
            Driver
          </button>
        </div>

        {error && (
          <div style={{ background: 'rgba(239, 68, 68, 0.1)', color: 'var(--danger-color)', border: '1px solid rgba(239, 68, 68, 0.2)', padding: '12px', borderRadius: '12px', marginBottom: '20px', fontSize: '0.9rem', textAlign: 'center' }}>
            {error}
          </div>
        )}

        {success && (
          <div style={{ background: 'rgba(16, 185, 129, 0.1)', color: 'var(--success-color)', border: '1px solid rgba(16, 185, 129, 0.2)', padding: '12px', borderRadius: '12px', marginBottom: '20px', fontSize: '0.9rem', textAlign: 'center' }}>
            {success}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="name">Full Name</label>
            <input
              type="text"
              id="name"
              name="name"
              className="form-control"
              placeholder="John Doe"
              value={formData.name}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="email">Email Address</label>
            <input
              type="email"
              id="email"
              name="email"
              className="form-control"
              placeholder="john@example.com"
              value={formData.email}
              onChange={handleChange}
              required
            />
          </div>

          {role === 'driver' && (
            <>
              <div className="form-group">
                <label htmlFor="licenseNumber">Driver License Number</label>
                <input
                  type="text"
                  id="licenseNumber"
                  name="licenseNumber"
                  className="form-control"
                  placeholder="DL-XXXXXXXX"
                  value={formData.licenseNumber}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="contactInfo">Contact Information (Phone)</label>
                <input
                  type="text"
                  id="contactInfo"
                  name="contactInfo"
                  className="form-control"
                  placeholder="+1 (555) 000-0000"
                  value={formData.contactInfo}
                  onChange={handleChange}
                  required
                />
              </div>
            </>
          )}

          <div className="grid-2" style={{ gap: '16px' }}>
            <div className="form-group">
              <label htmlFor="password">Password</label>
              <input
                type="password"
                id="password"
                name="password"
                className="form-control"
                placeholder="******"
                value={formData.password}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="confirmPassword">Confirm Password</label>
              <input
                type="password"
                id="confirmPassword"
                name="confirmPassword"
                className="form-control"
                placeholder="******"
                value={formData.confirmPassword}
                onChange={handleChange}
                required
              />
            </div>
          </div>

          <button type="submit" className="btn btn-primary" style={{ width: '100%', marginTop: '8px' }} disabled={loading}>
            {loading ? 'Creating Account...' : 'Register'}
          </button>
        </form>

        <p style={{ textAlign: 'center', marginTop: '24px', fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
          Already have an account? <Link to="/login" style={{ fontWeight: 600 }}>Login here</Link>
        </p>
      </div>
    </div>
  );
};

export default Register;
