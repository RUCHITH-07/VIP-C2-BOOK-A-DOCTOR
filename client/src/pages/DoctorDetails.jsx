import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { CalendarCheck, ShieldAlert, BadgeCheck, Stethoscope, ChevronLeft } from 'lucide-react';

const DoctorDetails = () => {
  const { id } = useParams();
  const { user, token } = useAuth();
  const navigate = useNavigate();

  const [doctor, setDoctor] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  
  const [date, setDate] = useState('');
  const [selectedSlot, setSelectedSlot] = useState('');
  const [booking, setBooking] = useState(false);

  // Set default date to tomorrow
  useEffect(() => {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    const yyyy = tomorrow.getFullYear();
    const mm = String(tomorrow.getMonth() + 1).padStart(2, '0');
    const dd = String(tomorrow.getDate()).padStart(2, '0');
    setDate(`${yyyy}-${mm}-${dd}`);
  }, []);

  useEffect(() => {
    const fetchDoctorDetails = async () => {
      try {
        const res = await fetch(`/api/doctors/${id}`);
        if (res.ok) {
          const data = await res.json();
          setDoctor(data);
        } else {
          setError('Doctor details not found in our directory');
        }
      } catch (err) {
        setError('Error connecting to server');
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchDoctorDetails();
  }, [id]);

  const handleBooking = async () => {
    setError('');
    setSuccess('');

    if (!user) {
      navigate('/login');
      return;
    }

    if (user.role !== 'patient') {
      setError('Only registered patients can book appointments.');
      return;
    }

    if (!date) {
      setError('Please choose a valid appointment date.');
      return;
    }

    if (!selectedSlot) {
      setError('Please select an available appointment time slot.');
      return;
    }

    setBooking(true);

    try {
      const res = await fetch('/api/appointments', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          doctor: doctor.user?._id,
          date,
          timeSlot: selectedSlot,
        }),
      });

      const data = await res.json();

      if (res.ok) {
        setSuccess('Appointment requested successfully! You can track its status in the dashboard.');
        setSelectedSlot('');
      } else {
        setError(data.message || 'Failed to book appointment. The slot might already be taken.');
      }
    } catch (err) {
      setError('Network error booking appointment.');
      console.error(err);
    } finally {
      setBooking(false);
    }
  };

  if (loading) {
    return (
      <div className="flex-center" style={{ minHeight: '300px' }}>
        <div className="badge animate-pulse">Loading profile database...</div>
      </div>
    );
  }

  if (error && !doctor) {
    return (
      <div className="animate-fade-in">
        <Link to="/" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.2rem', marginBottom: '1.5rem' }}>
          <ChevronLeft size={16} /> Back to Doctor Directory
        </Link>
        <div className="alert alert-danger">
          <ShieldAlert size={20} />
          <span>{error}</span>
        </div>
      </div>
    );
  }

  return (
    <div className="animate-fade-in">
      <Link to="/" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.2rem', marginBottom: '1.5rem' }}>
        <ChevronLeft size={16} /> Back to Doctor Directory
      </Link>

      {error && (
        <div className="alert alert-danger mb-2">
          <ShieldAlert size={20} />
          <span>{error}</span>
        </div>
      )}

      {success && (
        <div className="alert alert-success mb-2">
          <BadgeCheck size={20} />
          <span>{success}</span>
        </div>
      )}

      {doctor && (
        <div>
          <div className="doctor-header">
            <div className="doctor-avatar">
              <Stethoscope size={48} />
            </div>
            <div className="doctor-info">
              <span className="badge" style={{ width: 'fit-content' }}>{doctor.specialty}</span>
              <h1>Dr. {doctor.user?.name}</h1>
              <p style={{ color: 'var(--text-muted)' }}>
                {doctor.experience} Years Experience | Registered Medical Practitioner
              </p>
              <div style={{ display: 'flex', gap: '2rem', marginTop: '0.5rem' }}>
                <div>
                  <span style={{ fontSize: '0.8rem', color: 'var(--text-light)', display: 'block' }}>CONSULTATION FEES</span>
                  <span style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--color-accent)' }}>₹{doctor.fees}</span>
                </div>
                <div>
                  <span style={{ fontSize: '0.8rem', color: 'var(--text-light)', display: 'block' }}>EMAIL</span>
                  <span style={{ fontSize: '1.05rem', fontWeight: 500 }}>{doctor.user?.email}</span>
                </div>
              </div>
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '2rem', marginTop: '2rem' }}>
            {/* Left Col: Biography & Slots */}
            <div>
              <h3 className="section-title">Biography</h3>
              <p style={{ color: 'var(--text-muted)', marginBottom: '2.5rem' }}>
                {doctor.bio}
              </p>

              <h3 className="section-title">Select Available Time Slot</h3>
              {doctor.availableSlots?.length === 0 ? (
                <p style={{ color: 'var(--text-muted)' }}>No slots published by doctor.</p>
              ) : (
                <div className="slots-grid">
                  {doctor.availableSlots?.map((slot) => (
                    <div
                      key={slot}
                      className={`slot-item ${selectedSlot === slot ? 'selected' : ''}`}
                      onClick={() => setSelectedSlot(slot)}
                    >
                      {slot}
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Right Col: Appointment Booking Form */}
            <div>
              <div className="card" style={{ position: 'sticky', top: '100px' }}>
                <h3 style={{ fontFamily: 'var(--font-heading)', fontSize: '1.3rem', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <CalendarCheck size={20} style={{ color: 'var(--color-primary)' }} />
                  Schedule Appointment
                </h3>

                <div className="form-group">
                  <label className="form-label">Appointment Date</label>
                  <input
                    type="date"
                    className="form-control"
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    min={new Date().toISOString().split('T')[0]}
                    required
                  />
                </div>

                <div className="form-group" style={{ marginBottom: '1.5rem' }}>
                  <label className="form-label">Selected Slot</label>
                  <input
                    type="text"
                    className="form-control"
                    value={selectedSlot || 'Please select a slot from the left'}
                    disabled
                    style={{ background: 'rgba(255,255,255,0.03)', color: selectedSlot ? 'var(--text-main)' : 'var(--text-light)' }}
                  />
                </div>

                {user ? (
                  user.role === 'patient' ? (
                    <button
                      className="btn btn-primary"
                      style={{ width: '100%' }}
                      onClick={handleBooking}
                      disabled={booking}
                    >
                      {booking ? 'Scheduling...' : 'Confirm Appointment'}
                    </button>
                  ) : (
                    <div className="alert alert-danger" style={{ margin: 0, fontSize: '0.85rem' }}>
                      Doctors cannot book appointments.
                    </div>
                  )
                ) : (
                  <button
                    className="btn btn-primary"
                    style={{ width: '100%' }}
                    onClick={() => navigate('/login')}
                  >
                    Login to Book
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default DoctorDetails;
