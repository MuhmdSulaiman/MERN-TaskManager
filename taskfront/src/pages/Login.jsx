// src/pages/Login.jsx
import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import '../styles/login.css';

// images imported from src/IMAGES (Webpack will bundle them)
import sprite from '../IMAGES/Social-uihut.png';
import loginBg from '../IMAGES/Line5.png';
import logo from '../IMAGES/Group.png';

const TOKEN_KEY = 'token';

export default function Login() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: '', password: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleChange = (e) => {
    setError(null);
    setForm(prev => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);

    if (!form.email || !form.password) {
      setError('Please enter email and password.');
      return;
    }

    setLoading(true);
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form)
      });

      const text = await res.text();
      let data;
      try { data = text ? JSON.parse(text) : null; } catch { data = text; }

      if (res.ok) {
        if (!data || !data.token) {
          setError('Login succeeded but token missing from server response.');
          setLoading(false);
          return;
        }
        localStorage.setItem(TOKEN_KEY, data.token);
        navigate('/tasks');
      } else {
        const msg = data?.error || (data?.errors && data.errors.map(x => x.msg).join(', ')) || 'Login failed';
        setError(msg);
      }
    } catch (err) {
      console.error('Login error', err);
      setError('Network error. Check backend.');
    } finally {
      setLoading(false);
    }
  };

  const handleSocialClick = (provider) => {
    // placeholder - redirect to backend social endpoint if available
    alert(`Social login with ${provider} (not wired)`);
  };

  return (
    <div className="login-page">
      <div className="menu-bg">
        <div className="logo-group">
          {/* small circular logo button */}
          <button className="logo-btn" aria-label="Home" onClick={() => navigate('/')}>
            <img src={logo} alt="logo" />
          </button>
          <div className="brand">Listify</div>
        </div>

        <div className="header-nav">
          <div>About us</div>
          <div>Contacts</div>
        </div>
      </div>

      {/* login frame with decorative background image injected via inline style */}
      <div
        className="login-frame"
        style={{
          backgroundImage: `url(${loginBg})`,
          backgroundPosition: 'center bottom',
          backgroundRepeat: 'no-repeat',
          backgroundSize: 'cover'
        }}
      >
        <div className="login-card">
          <div className="login-title">Login</div>
          <div className="login-sub">Sign in with your social account or email to continue</div>

          <div className="social-row" aria-hidden>
            {/* single combined image inside a single button (you said it's one pic) */}
            <button
              type="button"
              className="social-single-btn"
              onClick={() => handleSocialClick('social')}
              aria-label="Social login"
            >
              <img src={sprite} alt="Social providers" className="social-sprite-img" />
            </button>
          </div>

          <form className="form-group" onSubmit={handleSubmit} noValidate>
            {error && <div className="form-error">{error}</div>}

            <div className="pill">
              <input
                name="email"
                type="email"
                placeholder="Email"
                value={form.email}
                onChange={handleChange}
                autoComplete="email"
                required
              />
            </div>

            <div className="pill">
              <input
                name="password"
                type="password"
                placeholder="Password"
                value={form.password}
                onChange={handleChange}
                autoComplete="current-password"
                required
              />
            </div>

            <div className="cta-wrap">
              <button className="cta-btn" type="submit" disabled={loading}>
                {loading ? 'Logging in...' : 'Login'}
              </button>

              <Link to="/register" className="register-link">
                Register
              </Link>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
