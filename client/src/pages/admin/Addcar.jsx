import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import API from '../../api';

const Addcar = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    driverName: '',
    carModel: '',
    carType: 'Mini',
    carNo: '',
    price: '',
    baseFare: ''
  });
  const [imageFile, setImageFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
    setError('');
  };

  const handleFileChange = (e) => {
    setImageFile(e.target.files[0]);
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const { driverName, carModel, carType, carNo, price, baseFare } = formData;

    if (!driverName || !carModel || !carType || !carNo || !price || !baseFare) {
      return setError('Please fill in all details.');
    }

    setLoading(true);
    setError('');
    setSuccess('');

    try {
      const data = new FormData();
      data.append('driverName', driverName);
      data.append('carName', carModel);
      data.append('carType', carType);
      data.append('carNumber', carNo);
      data.append('pricePerKm', price);
      data.append('baseFare', baseFare);
      if (imageFile) {
        data.append('carImage', imageFile);
      }

      await API.post('/cars', data, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });

      setSuccess('Vehicle registered successfully!');
      setTimeout(() => {
        navigate('/admin-cabs');
      }, 1500);
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.message || 'Failed to add vehicle. Ensure the driver name exists and the car number is unique.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container" style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '80vh' }}>
      <div className="glass-panel" style={{ width: '100%', maxWidth: '520px' }}>
        <h2 style={{ fontSize: '1.8rem', marginBottom: '8px' }}>Register Fleet Vehicle</h2>
        <p style={{ color: 'var(--text-secondary)', marginBottom: '24px' }}>Add a new cab class and assign it to an approved driver user</p>

        {error && (
          <div style={{ background: 'rgba(239, 68, 68, 0.1)', color: 'var(--danger-color)', border: '1px solid rgba(239, 68, 68, 0.2)', padding: '10px', borderRadius: '8px', marginBottom: '16px', fontSize: '0.85rem', textAlign: 'center' }}>
            {error}
          </div>
        )}

        {success && (
          <div style={{ background: 'rgba(16, 185, 129, 0.1)', color: 'var(--success-color)', border: '1px solid rgba(16, 185, 129, 0.2)', padding: '10px', borderRadius: '8px', marginBottom: '16px', fontSize: '0.85rem', textAlign: 'center' }}>
            {success}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="driverName">Driver Account Name</label>
            <input
              type="text"
              id="driverName"
              name="driverName"
              className="form-control"
              placeholder="e.g. John Doe (Must match their registered driver name)"
              value={formData.driverName}
              onChange={handleChange}
              required
            />
          </div>

          <div className="grid-2" style={{ gap: '16px' }}>
            <div className="form-group">
              <label htmlFor="carModel">Car Model / Name</label>
              <input
                type="text"
                id="carModel"
                name="carModel"
                className="form-control"
                placeholder="e.g. Toyota Prius"
                value={formData.carModel}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="carType">Car Type Category</label>
              <select
                id="carType"
                name="carType"
                className="form-control"
                value={formData.carType}
                onChange={handleChange}
                required
              >
                <option value="Mini">Mini</option>
                <option value="Sedan">Sedan</option>
                <option value="SUV">SUV</option>
                <option value="Luxury">Luxury</option>
                <option value="Bike">Bike</option>
              </select>
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="carNo">License Plate Number</label>
            <input
              type="text"
              id="carNo"
              name="carNo"
              className="form-control"
              placeholder="e.g. CAB-9988-NY"
              value={formData.carNo}
              onChange={handleChange}
              required
            />
          </div>

          <div className="grid-2" style={{ gap: '16px' }}>
            <div className="form-group">
              <label htmlFor="price">Price Rate (₹ Per Km)</label>
              <input
                type="number"
                step="0.1"
                min="0.1"
                id="price"
                name="price"
                className="form-control"
                placeholder="1.5"
                value={formData.price}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="baseFare">Base Booking Fare (₹)</label>
              <input
                type="number"
                step="0.1"
                min="0"
                id="baseFare"
                name="baseFare"
                className="form-control"
                placeholder="5.0"
                value={formData.baseFare}
                onChange={handleChange}
                required
              />
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="carImage">Car Cover Photo</label>
            <input
              type="file"
              id="carImage"
              className="form-control"
              accept="image/*"
              onChange={handleFileChange}
            />
          </div>

          <div style={{ display: 'flex', gap: '12px', marginTop: '24px' }}>
            <button type="submit" className="btn btn-primary" style={{ flex: 1 }} disabled={loading}>
              {loading ? 'Adding vehicle...' : 'Register Vehicle'}
            </button>
            <Link to="/admin-cabs" className="btn btn-secondary" style={{ flex: 1 }}>
              Cancel
            </Link>
          </div>
        </form>
      </div>
    </div>
  );
};

export default Addcar;
