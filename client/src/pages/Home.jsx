import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Search, Calendar, Star, ShieldAlert } from 'lucide-react';

const Home = () => {
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [specialty, setSpecialty] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchDoctors = async () => {
      try {
        const res = await fetch('/api/doctors');
        if (res.ok) {
          const data = await res.json();
          setDoctors(data);
        } else {
          setError('Failed to fetch doctors');
        }
      } catch (err) {
        setError('Server error connecting to database');
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchDoctors();
  }, []);

  const specialties = [
    'All Specialties',
    'General Physician',
    'Cardiologist',
    'Dermatologist',
    'Pediatrician',
    'Gynecologist',
    'Neurologist',
    'Orthopedician'
  ];

  // Filtering doctors
  const filteredDoctors = doctors.filter((doc) => {
    const matchesSearch = doc.user?.name.toLowerCase().includes(search.toLowerCase());
    const matchesSpecialty =
      !specialty || specialty === 'All Specialties' || doc.specialty === specialty;
    return matchesSearch && matchesSpecialty;
  });

  return (
    <div className="animate-fade-in">
      <div className="hero">
        <h1>Your Health, Our Priority</h1>
        <p>
          Find and schedule appointments with top-rated medical experts in your area.
          Secure, simple, and immediate booking at your fingertips.
        </p>

        <div className="search-bar">
          <div style={{ display: 'flex', alignItems: 'center', width: '100%' }}>
            <Search size={20} style={{ color: 'var(--text-muted)', marginLeft: '1rem' }} />
            <input
              type="text"
              placeholder="Search doctors by name..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <select value={specialty} onChange={(e) => setSpecialty(e.target.value)}>
            {specialties.map((spec) => (
              <option key={spec} value={spec === 'All Specialties' ? '' : spec}>
                {spec}
              </option>
            ))}
          </select>
        </div>
      </div>

      <h2 className="section-title">Available Doctors</h2>

      {loading ? (
        <div className="flex-center" style={{ minHeight: '200px' }}>
          <div className="badge animate-pulse">Loading doctors database...</div>
        </div>
      ) : error ? (
        <div className="alert alert-danger">
          <ShieldAlert size={20} />
          <span>{error}</span>
        </div>
      ) : filteredDoctors.length === 0 ? (
        <div className="card text-center" style={{ padding: '3rem', textAlign: 'center' }}>
          <p style={{ color: 'var(--text-muted)' }}>No doctors found matching your criteria.</p>
        </div>
      ) : (
        <div className="grid-3">
          {filteredDoctors.map((doc) => (
            <div key={doc._id} className="card">
              <div className="flex-between" style={{ alignItems: 'flex-start' }}>
                <span className="badge">{doc.specialty}</span>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.2rem', color: 'var(--color-warning)' }}>
                  <Star size={16} fill="currentColor" />
                  <span style={{ fontSize: '0.9rem', fontWeight: 600 }}>4.9</span>
                </div>
              </div>

              <h3 style={{ fontFamily: 'var(--font-heading)', fontSize: '1.25rem', marginTop: '0.5rem' }}>
                Dr. {doc.user?.name}
              </h3>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginBottom: '1rem' }}>
                {doc.experience} Years Experience
              </p>

              <p style={{ fontSize: '0.95rem', color: 'var(--text-muted)', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden', height: '40px', marginBottom: '1rem' }}>
                {doc.bio}
              </p>

              <div className="flex-between" style={{ borderTop: '1px solid var(--border-color)', paddingTop: '1rem', marginTop: '1rem' }}>
                <div>
                  <span style={{ display: 'block', fontSize: '0.75rem', color: 'var(--text-light)', uppercase: true }}>
                    CONSULTATION FEE
                  </span>
                  <span style={{ fontSize: '1.2rem', fontWeight: 700, color: 'var(--color-accent)' }}>
                    ₹{doc.fees}
                  </span>
                </div>
                <Link to={`/doctor/${doc.user?._id}`} className="btn btn-primary btn-sm">
                  <Calendar size={14} />
                  Book Now
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Home;
