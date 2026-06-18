import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { CalendarRange, ShieldAlert, Check, X, Edit, Clock, Settings, UserCheck } from 'lucide-react';

const Dashboard = () => {
  const { user, token } = useAuth();
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Doctor Profile Edit State
  const [specialty, setSpecialty] = useState('');
  const [experience, setExperience] = useState(0);
  const [fees, setFees] = useState(0);
  const [bio, setBio] = useState('');
  const [availableSlots, setAvailableSlots] = useState([]);
  const [newSlot, setNewSlot] = useState('');
  const [savingProfile, setSavingProfile] = useState(false);
  const [activeTab, setActiveTab] = useState('appointments'); // For doctors: 'appointments' or 'profile'

  // Load appointments
  const fetchAppointments = async () => {
    try {
      const endpoint = user.role === 'doctor' ? '/api/appointments/doctor' : '/api/appointments/patient';
      const res = await fetch(endpoint, {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (res.ok) {
        const data = await res.json();
        setAppointments(data);
      } else {
        setError('Failed to retrieve appointments');
      }
    } catch (err) {
      setError('Network error connecting to backend.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  // Load doctor profile (if doctor)
  const fetchDoctorProfile = async () => {
    if (user.role !== 'doctor') return;
    try {
      const res = await fetch(`/api/doctors/${user._id}`);
      if (res.ok) {
        const data = await res.json();
        setSpecialty(data.specialty || '');
        setExperience(data.experience || 0);
        setFees(data.fees || 0);
        setBio(data.bio || '');
        setAvailableSlots(data.availableSlots || []);
      }
    } catch (err) {
      console.error('Error fetching doctor details:', err);
    }
  };

  useEffect(() => {
    if (user) {
      fetchAppointments();
      if (user.role === 'doctor') {
        fetchDoctorProfile();
      }
    }
  }, [user]);

  // Update appointment status (Doctor: approve/cancel, Patient: cancel)
  const handleStatusUpdate = async (apptId, newStatus) => {
    setError('');
    setSuccess('');
    try {
      const res = await fetch(`/api/appointments/${apptId}/status`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ status: newStatus }),
      });

      const data = await res.json();

      if (res.ok) {
        setSuccess(`Appointment ${newStatus} successfully!`);
        // Refresh list
        fetchAppointments();
      } else {
        setError(data.message || 'Failed to update appointment status');
      }
    } catch (err) {
      setError('Network error updating status');
      console.error(err);
    }
  };

  // Save Doctor Profile
  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setSavingProfile(true);

    try {
      const res = await fetch('/api/doctors/profile', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          specialty,
          experience: Number(experience),
          fees: Number(fees),
          bio,
          availableSlots,
        }),
      });

      const data = await res.json();

      if (res.ok) {
        setSuccess('Professional profile updated successfully!');
      } else {
        setError(data.message || 'Failed to update profile details');
      }
    } catch (err) {
      setError('Network error saving profile details');
      console.error(err);
    } finally {
      setSavingProfile(false);
    }
  };

  // Availability Slot Operations
  const handleAddSlot = () => {
    if (!newSlot.trim()) return;
    if (availableSlots.includes(newSlot.trim())) {
      setError('This availability slot already exists.');
      return;
    }
    setAvailableSlots([...availableSlots, newSlot.trim()]);
    setNewSlot('');
  };

  const handleRemoveSlot = (slotToRemove) => {
    setAvailableSlots(availableSlots.filter((s) => s !== slotToRemove));
  };

  const getStatusBadgeClass = (status) => {
    switch (status) {
      case 'approved':
        return 'badge badge-success';
      case 'cancelled':
        return 'badge badge-danger';
      case 'pending':
      default:
        return 'badge badge-warning';
    }
  };

  if (loading) {
    return (
      <div className="flex-center" style={{ minHeight: '300px' }}>
        <div className="badge animate-pulse">Loading dashboard environment...</div>
      </div>
    );
  }

  return (
    <div className="animate-fade-in">
      <div className="flex-between" style={{ marginBottom: '2rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '1rem' }}>
        <div>
          <h1 style={{ fontFamily: 'var(--font-heading)', fontSize: '2.2rem', fontWeight: 800 }}>
            Dashboard
          </h1>
          <p style={{ color: 'var(--text-muted)' }}>
            Welcome, {user.role === 'doctor' ? `Dr. ${user.name}` : user.name} • Registered {user.role} Account
          </p>
        </div>

        {user.role === 'doctor' && (
          <div style={{ display: 'flex', gap: '0.5rem', background: 'var(--bg-card)', padding: '0.25rem', borderRadius: '10px', border: '1px solid var(--border-color)' }}>
            <button
              onClick={() => setActiveTab('appointments')}
              className={`btn btn-sm ${activeTab === 'appointments' ? 'btn-primary' : 'btn-secondary'}`}
              style={{ padding: '0.5rem 1rem', borderRadius: '8px' }}
            >
              <CalendarRange size={16} />
              Appointments
            </button>
            <button
              onClick={() => setActiveTab('profile')}
              className={`btn btn-sm ${activeTab === 'profile' ? 'btn-primary' : 'btn-secondary'}`}
              style={{ padding: '0.5rem 1rem', borderRadius: '8px' }}
            >
              <Settings size={16} />
              Profile Config
            </button>
          </div>
        )}
      </div>

      {error && (
        <div className="alert alert-danger mb-2">
          <ShieldAlert size={20} />
          <span>{error}</span>
        </div>
      )}

      {success && (
        <div className="alert alert-success mb-2">
          <UserCheck size={20} />
          <span>{success}</span>
        </div>
      )}

      {/* Patient view OR Doctor appointments tab */}
      {(user.role === 'patient' || (user.role === 'doctor' && activeTab === 'appointments')) && (
        <div>
          <h2 className="section-title">
            {user.role === 'doctor' ? 'Scheduled Appointments' : 'My Booked Consultations'}
          </h2>

          {appointments.length === 0 ? (
            <div className="card text-center" style={{ padding: '3rem', textAlign: 'center' }}>
              <Clock size={40} style={{ color: 'var(--text-light)', marginBottom: '1rem' }} />
              <p style={{ color: 'var(--text-muted)' }}>No appointments found.</p>
            </div>
          ) : (
            <div className="table-container">
              <table>
                <thead>
                  <tr>
                    <th>{user.role === 'doctor' ? 'Patient Name' : 'Doctor Name'}</th>
                    <th>Date</th>
                    <th>Time Slot</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {appointments.map((appt) => (
                    <tr key={appt._id}>
                      <td style={{ fontWeight: 600 }}>
                        {user.role === 'doctor'
                          ? appt.patient?.name
                          : `Dr. ${appt.doctor?.name}`}
                        <div style={{ fontSize: '0.8rem', color: 'var(--text-light)', fontWeight: 400 }}>
                          {user.role === 'doctor' ? appt.patient?.email : appt.doctor?.email}
                        </div>
                      </td>
                      <td>{appt.date}</td>
                      <td>{appt.timeSlot}</td>
                      <td>
                        <span className={getStatusBadgeClass(appt.status)}>
                          {appt.status}
                        </span>
                      </td>
                      <td>
                        {appt.status === 'pending' && (
                          <div style={{ display: 'flex', gap: '0.5rem' }}>
                            {user.role === 'doctor' && (
                              <button
                                onClick={() => handleStatusUpdate(appt._id, 'approved')}
                                className="btn btn-primary btn-sm"
                                style={{ background: 'var(--color-accent)' }}
                                title="Approve appointment"
                              >
                                <Check size={14} /> Approve
                              </button>
                            )}
                            <button
                              onClick={() => handleStatusUpdate(appt._id, 'cancelled')}
                              className="btn btn-danger btn-sm"
                              title="Cancel appointment"
                            >
                              <X size={14} /> Cancel
                            </button>
                          </div>
                        )}
                        {appt.status === 'approved' && (
                          <button
                            onClick={() => handleStatusUpdate(appt._id, 'cancelled')}
                            className="btn btn-danger btn-sm"
                            title="Cancel appointment"
                          >
                            <X size={14} /> Cancel
                          </button>
                        )}
                        {appt.status === 'cancelled' && (
                          <span style={{ fontSize: '0.85rem', color: 'var(--text-light)' }}>Closed</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* Doctor profile configuration tab */}
      {user.role === 'doctor' && activeTab === 'profile' && (
        <div className="animate-fade-in" style={{ display: 'grid', gridTemplateColumns: '1.5fr 1fr', gap: '2rem' }}>
          {/* Left: Main details */}
          <div className="card">
            <h3 className="section-title">Professional Profile</h3>

            <form onSubmit={handleSaveProfile}>
              <div className="form-row">
                <div className="form-group">
                  <label className="form-label">Specialization</label>
                  <select
                    className="form-control"
                    value={specialty}
                    onChange={(e) => setSpecialty(e.target.value)}
                  >
                    <option value="General Physician">General Physician</option>
                    <option value="Cardiologist">Cardiologist</option>
                    <option value="Dermatologist">Dermatologist</option>
                    <option value="Pediatrician">Pediatrician</option>
                    <option value="Gynecologist">Gynecologist</option>
                    <option value="Neurologist">Neurologist</option>
                    <option value="Orthopedician">Orthopedician</option>
                  </select>
                </div>

                <div className="form-group">
                  <label className="form-label">Experience (Years)</label>
                  <input
                    type="number"
                    className="form-control"
                    value={experience}
                    onChange={(e) => setExperience(e.target.value)}
                    min="0"
                    required
                  />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Consultation Fee (₹)</label>
                <input
                  type="number"
                  className="form-control"
                  value={fees}
                  onChange={(e) => setFees(e.target.value)}
                  min="0"
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label">Professional Biography</label>
                <textarea
                  className="form-control"
                  rows="5"
                  placeholder="Describe your qualifications, hospital associations, background, etc."
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  required
                ></textarea>
              </div>

              <button
                type="submit"
                className="btn btn-primary"
                style={{ marginTop: '1rem' }}
                disabled={savingProfile}
              >
                <Edit size={16} />
                {savingProfile ? 'Saving profile...' : 'Save Profile Details'}
              </button>
            </form>
          </div>

          {/* Right: Availability Slots Editor */}
          <div className="card">
            <h3 className="section-title">Availability Slots</h3>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginBottom: '1rem' }}>
              Add timeslots for patients to select. (Format recommendation: 'Day HourAM - HourPM')
            </p>

            <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1.5rem' }}>
              <input
                type="text"
                placeholder="e.g. Tuesday 11:00 AM - 12:00 PM"
                className="form-control"
                value={newSlot}
                onChange={(e) => setNewSlot(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleAddSlot()}
              />
              <button onClick={handleAddSlot} className="btn btn-primary">
                Add
              </button>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              {availableSlots.length === 0 ? (
                <p style={{ color: 'var(--text-light)', fontStyle: 'italic', fontSize: '0.9rem' }}>
                  No active availability slots. Add one above.
                </p>
              ) : (
                availableSlots.map((slot) => (
                  <div
                    key={slot}
                    className="flex-between"
                    style={{
                      background: 'var(--bg-input)',
                      border: '1px solid var(--border-color)',
                      padding: '0.75rem 1rem',
                      borderRadius: '10px',
                    }}
                  >
                    <span style={{ fontSize: '0.9rem', fontWeight: 500 }}>{slot}</span>
                    <button
                      onClick={() => handleRemoveSlot(slot)}
                      style={{ background: 'transparent', border: 'none', cursor: 'pointer', color: 'var(--color-danger)' }}
                      title="Remove Slot"
                    >
                      <X size={16} />
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Dashboard;
