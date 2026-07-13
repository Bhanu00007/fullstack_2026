import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import API from '../../api';

const Cabs = () => {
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
      console.error('Error fetching cabs:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCabs();
  }, [category, priceSort]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchCabs();
  };

  return (
    <div className="container">
      <div style={{ marginBottom: '32px' }}>
        <h1 style={{ fontSize: '2.2rem', marginBottom: '8px' }}>Available Cabs</h1>
        <p style={{ color: 'var(--text-secondary)' }}>Select a cab category and book your premium trip</p>
      </div>

      {/* Filter and Search Bar */}
      <div className="glass-panel" style={{ marginBottom: '40px', padding: '20px' }}>
        <form onSubmit={handleSearchSubmit} style={{ display: 'flex', flexWrap: 'wrap', gap: '16px', alignItems: 'center' }}>
          <div style={{ flex: '2 1 280px' }}>
            <input
              type="text"
              className="form-control"
              placeholder="Search by cab model or driver name..."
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
              <option value="asc">Price: Low to High</option>
              <option value="desc">Price: High to Low</option>
            </select>
          </div>

          <div>
            <button type="submit" className="btn btn-primary">
              Search
            </button>
          </div>
        </form>
      </div>

      {loading ? (
        <div style={{ textAlign: 'center', padding: '40px', fontSize: '1.2rem', color: 'var(--text-secondary)' }}>
          Finding available cabs...
        </div>
      ) : cabs.length === 0 ? (
        <div className="glass-panel" style={{ textAlign: 'center', padding: '60px', color: 'var(--text-secondary)' }}>
          <div style={{ fontSize: '3rem', marginBottom: '16px' }}>🚖</div>
          <h3>No cabs found</h3>
          <p style={{ marginTop: '8px' }}>Try adjusting your search criteria or filters.</p>
        </div>
      ) : (
        <div className="grid-3">
          {cabs.map((cab) => (
            <div key={cab._id} className="glass-panel car-card">
              <img
                src={cab.carImage !== 'default-car.png' ? `http://localhost:8000/uploads/${cab.carImage}` : 'https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?auto=format&fit=crop&w=400&q=80'}
                alt={cab.carName}
                className="car-card-img"
              />
              <span className="badge badge-pending" style={{ width: 'fit-content', marginBottom: '12px' }}>
                {cab.carType}
              </span>
              <h3 style={{ fontSize: '1.3rem', marginBottom: '4px' }}>{cab.carName}</h3>
              <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '4px' }}>
                Reg: <span style={{ fontWeight: 600 }}>{cab.carNumber}</span>
              </p>
              <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', marginBottom: '16px' }}>
                Driver: <span style={{ fontWeight: 500 }}>{cab.driverName}</span>
              </p>
              
              <div className="car-card-details">
                <div className="price-tag">
                  ₹{cab.pricePerKm}<span>/km</span>
                  <div style={{ fontSize: '0.75rem', fontWeight: 'normal', color: 'var(--text-muted)' }}>
                    Base: ₹{cab.baseFare}
                  </div>
                </div>
                <button
                  className="btn btn-primary"
                  style={{ padding: '8px 16px', fontSize: '0.9rem' }}
                  onClick={() => navigate(`/bookcab/${cab._id}`)}
                >
                  Book
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Cabs;
