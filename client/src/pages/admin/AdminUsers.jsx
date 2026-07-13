import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import API from '../../api';

const AdminUsers = () => {
  const navigate = useNavigate();
  const [users, setUsers] = useState([]);
  const [drivers, setDrivers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchUsersAndDrivers = async () => {
    try {
      const usersRes = await API.get('/users');
      const driversRes = await API.get('/drivers');
      
      // Filter out admin accounts from the Riders list
      const ridersList = usersRes.data.filter(u => u.role === 'user');
      setUsers(ridersList);
      setDrivers(driversRes.data);
    } catch (err) {
      console.error(err);
      setError('Could not retrieve user or driver registries.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsersAndDrivers();
  }, []);

  const handleDeleteUser = async (userId) => {
    if (!window.confirm('Are you sure you want to permanently delete this user account?')) return;
    try {
      await API.delete(`/users/${userId}`);
      fetchUsersAndDrivers();
    } catch (err) {
      alert(err.response?.data?.message || 'Delete operation failed.');
    }
  };

  const handleVerifyDriver = async (driverId, newStatus) => {
    try {
      await API.put(`/drivers/${driverId}/verify`, { verificationStatus: newStatus });
      fetchUsersAndDrivers();
    } catch (err) {
      alert(err.response?.data?.message || 'Verification update failed.');
    }
  };

  return (
    <div className="container">
      <div style={{ marginBottom: '32px' }}>
        <h1 style={{ fontSize: '2.2rem', marginBottom: '8px' }}>User & Driver Management</h1>
        <p style={{ color: 'var(--text-secondary)' }}>Verify driver applications and edit system rider credentials</p>
      </div>

      {error && (
        <div style={{ background: 'rgba(239, 68, 68, 0.1)', color: 'var(--danger-color)', border: '1px solid rgba(239, 68, 68, 0.2)', padding: '12px', borderRadius: '12px', marginBottom: '20px' }}>
          {error}
        </div>
      )}

      {loading ? (
        <div style={{ textAlign: 'center', padding: '40px' }}>Loading accounts...</div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '48px' }}>
          
          {/* Riders Management Table */}
          <div className="glass-panel">
            <h3 style={{ fontSize: '1.4rem', marginBottom: '16px' }}>Registered Riders</h3>
            {users.length === 0 ? (
              <p style={{ color: 'var(--text-muted)' }}>No registered riders found on the platform.</p>
            ) : (
              <div className="table-responsive">
                <table className="custom-table">
                  <thead>
                    <tr>
                      <th style={{ width: '80px' }}>Sl. No.</th>
                      <th>Rider ID</th>
                      <th>Full Name</th>
                      <th>Email Address</th>
                      <th style={{ width: '200px', textAlign: 'right' }}>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {users.map((rider, idx) => (
                      <tr key={rider._id}>
                        <td>{idx + 1}</td>
                        <td style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{rider._id}</td>
                        <td style={{ fontWeight: 600 }}>{rider.name}</td>
                        <td>{rider.email}</td>
                        <td style={{ textAlign: 'right' }}>
                          <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end' }}>
                            <button
                              className="btn btn-secondary"
                              style={{ padding: '6px 12px', fontSize: '0.8rem' }}
                              onClick={() => navigate(`/user-edit/${rider._id}`)}
                            >
                              Edit
                            </button>
                            <button
                              className="btn btn-danger"
                              style={{ padding: '6px 12px', fontSize: '0.8rem' }}
                              onClick={() => handleDeleteUser(rider._id)}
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

          {/* Drivers Management Table */}
          <div className="glass-panel">
            <h3 style={{ fontSize: '1.4rem', marginBottom: '16px' }}>Driver Applications & Verification</h3>
            {drivers.length === 0 ? (
              <p style={{ color: 'var(--text-muted)' }}>No registered drivers found on the platform.</p>
            ) : (
              <div className="table-responsive">
                <table className="custom-table">
                  <thead>
                    <tr>
                      <th style={{ width: '60px' }}>Sl. No.</th>
                      <th>Driver Name</th>
                      <th>Email Address</th>
                      <th>License Number</th>
                      <th>Contact Info</th>
                      <th>Status</th>
                      <th>Verification</th>
                      <th style={{ width: '260px', textAlign: 'right' }}>Verify / Manage</th>
                    </tr>
                  </thead>
                  <tbody>
                    {drivers.map((driver, idx) => (
                      <tr key={driver._id}>
                        <td>{idx + 1}</td>
                        <td style={{ fontWeight: 600 }}>{driver.userId?.name || 'Unknown'}</td>
                        <td>{driver.userId?.email || 'N/A'}</td>
                        <td>{driver.licenseNumber}</td>
                        <td>{driver.contactInfo}</td>
                        <td>
                          <span style={{ textTransform: 'uppercase', fontSize: '0.75rem', fontWeight: 'bold', color: driver.status === 'offline' ? 'var(--text-muted)' : 'var(--success-color)' }}>
                            {driver.status}
                          </span>
                        </td>
                        <td>
                          <span className={`badge badge-${driver.verificationStatus}`}>
                            {driver.verificationStatus}
                          </span>
                        </td>
                        <td style={{ textAlign: 'right' }}>
                          <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end' }}>
                            {driver.verificationStatus !== 'approved' && (
                              <button
                                className="btn btn-success"
                                style={{ padding: '6px 10px', fontSize: '0.75rem' }}
                                onClick={() => handleVerifyDriver(driver._id, 'approved')}
                              >
                                Approve
                              </button>
                            )}
                            {driver.verificationStatus !== 'rejected' && (
                              <button
                                className="btn btn-danger"
                                style={{ padding: '6px 10px', fontSize: '0.75rem' }}
                                onClick={() => handleVerifyDriver(driver._id, 'rejected')}
                              >
                                Reject
                              </button>
                            )}
                            <button
                              className="btn btn-secondary"
                              style={{ padding: '6px 10px', fontSize: '0.75rem', background: '#3b3b4f', color: '#fff', border: 'none' }}
                              onClick={() => handleDeleteUser(driver.userId?._id)}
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
          
        </div>
      )}
    </div>
  );
};

export default AdminUsers;
