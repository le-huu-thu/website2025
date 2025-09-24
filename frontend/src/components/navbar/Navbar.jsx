import React, { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import Logo from '/logo.png';
import Button_Dark_Light from './Button_Dark_Light.jsx';
import { FaSearch, FaUser, FaBars, FaTimes } from "react-icons/fa";
import './Navbar.css';

const Navbar = () => {
  const [openUser, setOpenUser] = useState(false);
  const [openMenu, setOpenMenu] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const isLoggedIn = !!localStorage.getItem('access_token');

  const handleLogout = () => {
    localStorage.removeItem('access_token');
    setOpenUser(false);
    setMobileMenuOpen(false);
  };

  const userMenuRef = useRef(null);
  const aiMenuRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (userMenuRef.current && !userMenuRef.current.contains(event.target)) {
        setOpenUser(false);
      }
      if (aiMenuRef.current && !aiMenuRef.current.contains(event.target)) {
        setOpenMenu(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const closeMobileMenu = () => {
    setMobileMenuOpen(false);
    setOpenMenu(false);
  };

  return (
    <div className='navbar'>
      <Link to="/" onClick={closeMobileMenu}>
        <img src={Logo} className='logo' alt='logo' />
      </Link>

      {/* Nút hamburger chỉ hiện trên mobile */}
      <button
        className="hamburger"
        onClick={() => setMobileMenuOpen(prev => !prev)}
        aria-label="Toggle menu"
      >
        {mobileMenuOpen ? <FaTimes /> : <FaBars />}
      </button>

      {/* Desktop nav-links - hiện bình thường trên desktop */}
      <div className={`nav-links ${mobileMenuOpen ? 'open' : ''}`}>
        <ul>
          <li><Link to="/" onClick={closeMobileMenu}>Trang chủ</Link></li>

          <li className="nav-item" ref={aiMenuRef}>
            <button className="nav-button" onClick={() => setOpenMenu(!openMenu)}>
              Công cụ
            </button>
            {openMenu && (
              <div className="submenu">
                <div className="submenu-header">
                  <p>AI Suite</p>
                  <a href="#">AI new</a>
                </div>

                <div className="submenu-grid">
                  <div className="submenu-column">
                    <p className="submenu-title">IMAGE GENERATION</p>
                    <Link to="/ai-suite/image" onClick={closeMobileMenu}>Image Generator</Link>
                    <Link to="/ai-suite/art" onClick={closeMobileMenu}>AI Art</Link>
                  </div>

                  <div className="submenu-column">
                    <p className="submenu-title">VIDEO GENERATION</p>
                    <Link to="/ai-suite/analytics" onClick={closeMobileMenu}>Video Generator</Link>
                    <Link to="/ai-suite/editing" onClick={closeMobileMenu}>Video Editing</Link>
                  </div>

                  <div className="submenu-column">
                    <p className="submenu-title">AUDIO TOOLS</p>
                    <Link to="/ai-suite/voice" onClick={closeMobileMenu}>Voice AI</Link>
                    <Link to="/ai-suite/music" onClick={closeMobileMenu}>Music Generator</Link>
                  </div>
                </div>
              </div>
            )}
          </li>

          <li><Link to="/resources" onClick={closeMobileMenu}>Resources</Link></li>
        </ul>

        {/* Mobile-only sections - chỉ hiện khi mở mobile menu */}
        <div className="mobile-only-content">
          {/* Search section trong mobile menu */}
          <div className="mobile-menu-section">
            <div className="mobile-search">
              <input type='text' placeholder='Search...' />
              <button><FaSearch /></button>
            </div>
          </div>

          {/* Dark/Light theme section */}
          <div className="mobile-menu-section">
            <div className="mobile-theme-section">
              <span>Theme</span>
              <Button_Dark_Light />
            </div>
          </div>

          {/* User section */}
          <div className="mobile-menu-section">
            {!isLoggedIn ? (
              <div className="mobile-user-section">
                <Link to="/signin" onClick={closeMobileMenu}>Sign In</Link>
              </div>
            ) : (
              <div className="mobile-user-section">
                <Link to="/profile" onClick={closeMobileMenu}>Profile</Link>
                <Link to="/settings" onClick={closeMobileMenu}>Settings</Link>
                <button onClick={handleLogout} className='logout-button'>
                  Logout
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      <div className='search'>
        <input type='text' placeholder='Search...' />
        <button><FaSearch /></button>
        <Button_Dark_Light />
      </div>

      <div>
        {!isLoggedIn && <Link to="/signin" style={{ color: 'var(--text-color)', textDecoration: 'none' }} onClick={closeMobileMenu}>Sign In</Link>}
        {isLoggedIn && (
          <div className='user-menu' ref={userMenuRef}>
            <button className='user-icon' onClick={() => setOpenUser(!openUser)}>
              <FaUser />
            </button>
            {openUser && (
              <div className='dropdown-menu'>
                <Link to="/profile" onClick={() => setOpenUser(false)}>Profile</Link>
                <Link to="/settings" onClick={() => setOpenUser(false)}>Settings</Link>
                <button onClick={handleLogout} className='logout-button'>
                  Logout
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default Navbar;