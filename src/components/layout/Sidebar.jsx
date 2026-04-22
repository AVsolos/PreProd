import { NavLink, useParams } from 'react-router-dom';
import {
  LayoutDashboard,
  ListVideo,
  Wrench,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import { useState } from 'react';
import styles from './Sidebar.module.css';

const Sidebar = () => {
  const [collapsed, setCollapsed] = useState(false);
  const { id: productionId } = useParams();

  const mainLinks = [
    { to: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  ];

  const productionLinks = productionId
    ? [
        { to: `/production/${productionId}/shots`, icon: ListVideo, label: 'Shot List' },
        { to: `/production/${productionId}/gear`, icon: Wrench, label: 'Gear Tracker' },
      ]
    : [];

  return (
    <aside className={`${styles.sidebar} ${collapsed ? styles.collapsed : ''}`}>
      <div className={styles.content}>
        {/* Main Navigation */}
        <div className={styles.section}>
          <span className={styles.sectionLabel}>{!collapsed && 'Navigation'}</span>
          {mainLinks.map(({ to, icon: Icon, label }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) =>
                `${styles.link} ${isActive ? styles.active : ''}`
              }
              title={label}
            >
              <Icon size={20} />
              {!collapsed && <span>{label}</span>}
            </NavLink>
          ))}
        </div>

        {/* Production Navigation */}
        {productionLinks.length > 0 && (
          <div className={styles.section}>
            <span className={styles.sectionLabel}>{!collapsed && 'Production'}</span>
            {productionLinks.map(({ to, icon: Icon, label }) => (
              <NavLink
                key={to}
                to={to}
                className={({ isActive }) =>
                  `${styles.link} ${isActive ? styles.active : ''}`
                }
                title={label}
              >
                <Icon size={20} />
                {!collapsed && <span>{label}</span>}
              </NavLink>
            ))}
          </div>
        )}
      </div>

      {/* Collapse toggle */}
      <button
        className={styles.collapseBtn}
        onClick={() => setCollapsed(!collapsed)}
        aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
      >
        {collapsed ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}
      </button>
    </aside>
  );
};

export default Sidebar;
