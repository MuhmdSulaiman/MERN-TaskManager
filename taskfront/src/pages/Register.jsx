// src/pages/Register.jsx
import React, { useState } from 'react';
import '../styles/register.css';
import { useNavigate } from 'react-router-dom';

// images (bundle with webpack)
// Put these files in src/IMAGES/ (case-sensitive)
import loginBg from '../IMAGES/Line5.png';
import ICON from '../IMAGES/Social-uihut.png';


export default function Register(){
  const navigate = useNavigate();
  const [form, setForm] = useState({ name:'', email:'', password:'' });
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);

  const onChange = (e) => {
    setError(null);
    setForm(prev => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    if(!form.name || !form.email || !form.password){
      setError('Please fill all fields');
      return;
    }
    setLoading(true);
    try {
      const res = await fetch('/api/auth/register', {
        method:'POST',
        headers:{ 'Content-Type':'application/json' },
        body: JSON.stringify(form)
      });
      const text = await res.text();
      let data;
      try { data = text ? JSON.parse(text) : null; } catch { data = text; }
      if(res.ok){
        if (data?.token) localStorage.setItem('token', data.token);
        navigate('/profile');
      } else {
        setError(data?.error || (data?.errors && data.errors.map(x=>x.msg).join(', ')) || 'Registration failed');
      }
    } catch(err) {
      console.error(err);
      setError('Network error. Check backend.');
    } finally { setLoading(false); }
  };

  const handleSocial = (provider) => {
    // wire up social redirects if you have backend endpoints
    alert(`Social sign up with ${provider} (not wired)`);
  };

  return (
    <div className="register-page">
      <div className="menu-bg">
        <div className="logo-group top-left-logo">
          <button className="logo-btn" aria-label="Home" onClick={() => navigate('/')}>
            <img src={ICON} alt="Listify logo" />
          </button>
          <div className="brand">Listify</div>
        </div>
        <div className="header-nav">
          <div>About us</div>
          <div>Contacts</div>
        </div>
      </div>

      <div
        className="register-frame"
        style={{
          backgroundImage: `url(${loginBg})`,
          backgroundPosition: 'center bottom',
          backgroundRepeat: 'no-repeat',
          backgroundSize: 'cover'
        }}
      >
        <div className="register-card">
          <div className="center-guide" />
          <div className="register-title">Register</div>
          <div className="register-sub">Welcome! Sign up using your social account or email to continue.</div>

          <div className="social-row">
            <button type="button" className="social-btn"  aria-label="Sign up with Facebook">
              <img src={ICON} alt="facebook" width={22} height={22} />
            </button>
            {/* <button type="button" className="social-btn" onClick={() => handleSocial('google')} aria-label="Sign up with Google">
              <img src={googleIcon} alt="google" width={22} height={22} />
            </button>
            <button type="button" className="social-btn" onClick={() => handleSocial('apple')} aria-label="Sign up with Apple">
              <img src={appleIcon} alt="apple" width={20} height={20} />
            </button> */}
          </div>

          <form className="form-group" onSubmit={onSubmit}>
            {error && <div className="form-error">{error}</div>}

            <div className="field">
              <div className="pill">
                <input
                  name="name"
                  placeholder="Name"
                  value={form.name}
                  onChange={onChange}
                  autoComplete="name"
                />
              </div>
            </div>

            <div className="field">
              <div className="pill">
                <input
                  name="email"
                  type="email"
                  placeholder="Email"
                  value={form.email}
                  onChange={onChange}
                  autoComplete="email"
                />
              </div>
            </div>

            <div className="field">
              <div className="pill">
                <input
                  name="password"
                  type="password"
                  placeholder="Password"
                  value={form.password}
                  onChange={onChange}
                  autoComplete="new-password"
                />
              </div>
            </div>

            <div className="cta-wrap">
              <button className="cta-btn" type="submit" disabled={loading}>
                {loading ? 'Registering...' : 'Register'}
              </button>
            </div>
          </form>

        </div>
      </div>
    </div>
  );
}
