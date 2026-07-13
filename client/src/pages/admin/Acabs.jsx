import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import API from '../../api';

const Acabs = () => {
  const navigate = useNavigate();
  const [cabs, setCabs] = useState([]);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [priceSort, setPriceSort] = useState('');
  const [loading, setLoading] = useState(true);

  const fetchCabs = async () => {
    setLoading(true);
    try {
      const res = await API.get('/cars', {
        params: {
          search,
          type: category,
          sortByPrice: priceSort
        }
      });
      setCabs(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCabs();
  }, [category, priceSort]);

  const handleSearch = (e) => {
    e.preventDefault();
    fetchCabs();
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this vehicle from the fleet?')) return;
    try {
      await API.delete(`/cars/${id}`);
      fetchCabs();
    } catch (err) {
      alert(err.response?.data?.message || 'Delete operation failed.');
    }
  };

  return (
    <div className="container">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '20px', marginBottom: '32px' }}>
        <div>
          <h1 style={{ fontSize: '2.2rem', marginBottom: '8px' }}>Fleet Vehicles (Cabs)</h1>
          <p style={{ color: 'var(--text-secondary)' }}>Manage categories, driver assignments, and pricing tariffs</p>
        </div>
        <Link to="/admin-cabs/add" className="btn btn-primary">
          ➕ Register New Vehicle
        </Link>
      </div>

      {/* Filter and Search Bar */}
      <div className="glass-panel" style={{ marginBottom: '40px', padding: '20px' }}>
        <form onSubmit={handleSearch} style={{ display: 'flex', flexWrap: 'wrap', gap: '16px', alignItems: 'center' }}>
          <div style={{ flex: '2 1 280px' }}>
            <input
              type="text"
              className="form-control"
              placeholder="Search by model or driver..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <div style={{ flex: '1 1 150px' }}>
            <select
              className="form-control filter-select"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
            >
              <option value="All">All Categories</option>
              <option value="Mini">Mini</option>
              <option value="Sedan">Sedan</option>
              <option value="SUV">SUV</option>
              <option value="Luxury">Luxury</option>
              <option value="Bike">Bike</option>
            </select>
          </div>

          <div style={{ flex: '1 1 150px' }}>
            <select
              className="form-control filter-select"
              value={priceSort}
              onChange={(e) => setPriceSort(e.target.value)}
            >
              <option value="">Sort By Price</option>
              <option value="asc">Rate: Low to High</option>
              <option value="desc">Rate: High to Low</option>
            </select>
          </div>

          <div>
            <button type="submit" className="btn btn-secondary">
              Search
            </button>
          </div>
        </form>
      </div>

      {loading ? (
        <div style={{ textAlign: 'center', padding: '40px' }}>Syncing fleet status...</div>
      ) : cabs.length === 0 ? (
        <div className="glass-panel" style={{ textAlign: 'center', padding: '60px' }}>
          <h3>No vehicles registered</h3>
          <p style={{ color: 'var(--text-secondary)', marginTop: '8px' }}>Register a new vehicle category to get started.</p>
        </div>
      ) : (
        <div className="table-responsive glass-panel">
          <table className="custom-table">
            <thead>
              <tr>
                <th>Image</th>
                <th>Model Name</th>
                <th>Category</th>
                <th>Number Plate</th>
                <th>Assigned Driver</th>
                <th>Rates (Per Km)</th>
                <th>Base Fare</th>
                <th style={{ textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {cabs.map((cab) => (
                <tr key={cab._id}>
                  <td>
                    <img
                      src={cab.carImage !== 'default-car.png' ? `http://localhost:8000/uploads/${cab.carImage}` : 'https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?auto=format&fit=crop&w=100&q=80'}
                      alt={cab.carName}
                      style={{ width: '60px', height: '40px', objectFit: 'cover', borderRadius: '6px', border: '1px solid var(--border-color)' }}
                    />
                  </td>
                  <td style={{ fontWeight: 600 }}>{cab.carName}</td>
                  <td>
                    <span className="badge badge-pending">{cab.carType}</span>
                  </td>
                  <td style={{ fontFamily: 'monospace', fontWeight: 'bold' }}>{cab.carNumber}</td>
                  <td>{cab.driverName}</td>
                  <td style={{ fontWeight: 600, color: 'var(--accent-color)' }}>₹{cab.pricePerKm.toFixed(2)}</td>
                  <td>₹{cab.baseFare.toFixed(2)}</td>
                  <td style={{ textAlign: 'right' }}>
                    <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end' }}>
                      <button
                        className="btn btn-secondary"
                        style={{ padding: '6px 12px', fontSize: '0.8rem' }}
                        onClick={() => navigate(`/admin-cabs/edit/${cab._id}`)}
                      >
                        Edit
                      </button>
                      <button
                        className="btn btn-danger"
                        style={{ padding: '6px 12px', fontSize: '0.8rem' }}
                        onClick={() => handleDelete(cab._id)}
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
  );
};

export default Acabs;
