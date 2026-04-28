import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import './Layout.css';

export default function Layout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const navItems = [];

  if (user?.role === 'employee') {
    navItems.push(
      { to: '/', label: 'My Dashboard' },
      { to: '/apply-leave', label: 'Apply Leave' },
      { to: '/my-requests', label: 'My Requests' },
    );
  }

  if (user?.role === 'manager') {
    navItems.push(
      { to: '/', label: 'Team Dashboard' },
      { to: '/pending-requests', label: 'Pending Requests' },
      { to: '/team-requests', label: 'All Team Requests' },
      { to: '/apply-leave', label: 'Apply Leave' },
      { to: '/my-requests', label: 'My Requests' },
    );
  }

  if (user?.role === 'hr') {
    navItems.push(
      { to: '/', label: 'HR Dashboard' },
      { to: '/manage-quotas', label: 'Manage Quotas' },
      { to: '/all-requests', label: 'All Requests' },
      { to: '/apply-leave', label: 'Apply Leave' },
      { to: '/my-requests', label: 'My Requests' },
    );
  }

  return (
    <div className="layout">
      <aside className="sidebar">
        <div className="sidebar-header">
          <h2>Leave Portal</h2>
          <span className="role-badge">{user?.role}</span>
        </div>
        <nav className="sidebar-nav">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
              end={item.to === '/'}
            >
              {item.label}
            </NavLink>
          ))}
        </nav>
        <div className="sidebar-footer">
          <div className="user-info">
            <span className="user-name">{user?.name}</span>
            <span className="user-email">{user?.email}</span>
          </div>
          <button className="logout-btn" onClick={handleLogout}>Logout</button>
        </div>
      </aside>
      <main className="main-content">
        <Outlet />
      </main>
    </div>
  );
}
