import { Link, useNavigate, useLocation } from 'react-router-dom';
import { Film, LogOut, User, Menu, X } from 'lucide-react';
import { useState, useRef, useEffect, useCallback } from 'react';
import { useAuth } from '../../context/AuthContext';
import { getInitials, stringToColor } from '../../utils/helpers';
import styles from './Navbar.module.css';

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const menuRef = useRef(null);

  const handleLogout = useCallback(async () => {
    try {
      await logout();
      navigate('/');
    } catch (error) {
      console.error('Logout error:', error);
    }
  }, [logout, navigate]);

  // Close menu on outside click
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setShowUserMenu(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Close mobile menu on route change
  useEffect(() => {
    setMobileOpen(false);
  }, [location]);

  return (
    <nav className={styles.navbar}>
      <div className={styles.inner}>
        {/* Logo */}
        <Link to={user ? '/dashboard' : '/'} className={styles.logo}>
          <Film size={28} className={styles.logoIcon} />
          <span className={styles.logoText}>PreProd</span>
        </Link>

        {/* Mobile toggle */}
        <button
          className={styles.mobileToggle}
          onClick={() => setMobileOpen(!mobileOpen)}
          aria-label="Toggle menu"
        >
          {mobileOpen ? <X size={24} /> : <Menu size={24} />}
        </button>

        {/* Nav links */}
        <div className={`${styles.navLinks} ${mobileOpen ? styles.mobileOpen : ''}`}>
          {!user ? (
            <>
              <Link to="/login" className={styles.navLink}>Log In</Link>
              <Link to="/signup" className={styles.signupBtn}>Get Started</Link>
            </>
          ) : (
            <div className={styles.userSection} ref={menuRef}>
              <button
                className={styles.userButton}
                onClick={() => setShowUserMenu(!showUserMenu)}
              >
                <div
                  className={styles.avatar}
                  style={{ background: stringToColor(user.email) }}
                >
                  {user.photoURL ? (
                    <img src={user.photoURL} alt="" className={styles.avatarImg} />
                  ) : (
                    getInitials(user.displayName)
                  )}
                </div>
                <span className={styles.userName}>{user.displayName}</span>
              </button>

              {showUserMenu && (
                <div className={styles.dropdown}>
                  <div className={styles.dropdownHeader}>
                    <span className={styles.dropdownEmail}>{user.email}</span>
                  </div>
                  <button className={styles.dropdownItem} onClick={() => { setShowUserMenu(false); }}>
                    <User size={16} />
                    Profile
                  </button>
                  <button className={styles.dropdownItem} onClick={handleLogout}>
                    <LogOut size={16} />
                    Log Out
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
