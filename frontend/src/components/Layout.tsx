import { useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { LayoutDashboard, Users, CalendarCheck, Wallet, LogOut, Sun, Moon } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { useTheme } from '../hooks/useTheme';
import TopBar from './TopBar';

const enlaces = [
  { to: '/', texto: 'Resumen', icono: LayoutDashboard },
  { to: '/empleados', texto: 'Empleados', icono: Users },
  { to: '/asistencias', texto: 'Asistencias', icono: CalendarCheck },
  { to: '/nominas', texto: 'Nóminas', icono: Wallet },
];

export default function Layout() {
  const { usuario, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const [logoutHover, setLogoutHover] = useState(false);

  const cerrarSesion = () => {
    logout();
    navigate('/login');
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', background: 'var(--bg)' }}>
      <aside
        style={{
          width: '232px',
          minHeight: '100vh',
          background: 'var(--surface)',
          borderRight: '1px solid var(--border)',
          display: 'flex',
          flexDirection: 'column',
          position: 'fixed',
          left: 0,
          top: 0,
          bottom: 0,
          zIndex: 100,
          transition: `background var(--dur-base) var(--ease-out-expo), border-color var(--dur-base) var(--ease-out-expo)`,
        }}
      >
        <div style={{ padding: '26px 22px 22px', borderBottom: '1px solid var(--border)' }}>
          <h1
            style={{
              fontFamily: 'var(--font-display)',
              fontSize: '19px',
              fontWeight: 600,
              color: 'var(--text-primary)',
              margin: 0,
              letterSpacing: '-0.01em',
            }}
          >
            Nómina<span style={{ color: 'var(--accent)', fontStyle: 'italic' }}>RD</span>
          </h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '12px', margin: '4px 0 0' }}>
            Control de empleados
          </p>
        </div>

        <nav style={{ flex: 1, padding: '14px 12px' }}>
          {enlaces.map(({ to, texto, icono: Icono }) => (
            <NavLink
              key={to}
              to={to}
              end={to === '/'}
              style={({ isActive }) => ({
                display: 'flex',
                alignItems: 'center',
                gap: '11px',
                padding: '10px 13px',
                borderRadius: '9px',
                marginBottom: '3px',
                textDecoration: 'none',
                fontSize: '13.5px',
                fontWeight: isActive ? 600 : 500,
                color: isActive ? 'var(--accent)' : 'var(--text-secondary)',
                background: isActive ? 'var(--accent-soft)' : 'transparent',
                transition: `background var(--dur-fast) var(--ease-out-expo), color var(--dur-fast) var(--ease-out-expo)`,
              })}
              onMouseEnter={(e) => {
                if (e.currentTarget.getAttribute('aria-current') !== 'page') {
                  e.currentTarget.style.background = 'var(--surface-hover)';
                  e.currentTarget.style.color = 'var(--text-primary)';
                }
              }}
              onMouseLeave={(e) => {
                if (e.currentTarget.getAttribute('aria-current') !== 'page') {
                  e.currentTarget.style.background = 'transparent';
                  e.currentTarget.style.color = 'var(--text-secondary)';
                }
              }}
            >
              <Icono size={16} strokeWidth={2} />
              {texto}
            </NavLink>
          ))}
        </nav>

        <div style={{ padding: '12px', borderTop: '1px solid var(--border)' }}>
          <button
            onClick={toggleTheme}
            aria-label={theme === 'dark' ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro'}
            style={{
              width: '100%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: '9px 13px',
              borderRadius: '9px',
              border: '1px solid var(--border)',
              background: 'transparent',
              color: 'var(--text-secondary)',
              fontSize: '13px',
              marginBottom: '8px',
              transition: `background var(--dur-fast) var(--ease-out-expo), border-color var(--dur-fast) var(--ease-out-expo)`,
            }}
          >
            <span style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              {theme === 'dark' ? <Sun size={14} /> : <Moon size={14} />}
              {theme === 'dark' ? 'Modo claro' : 'Modo oscuro'}
            </span>
            <div
              style={{
                width: '30px',
                height: '17px',
                background: theme === 'dark' ? 'var(--border-strong)' : 'var(--accent)',
                borderRadius: '99px',
                position: 'relative',
                transition: `background var(--dur-base) var(--ease-out-expo)`,
              }}
            >
              <div
                style={{
                  width: '11px',
                  height: '11px',
                  background: 'var(--surface)',
                  borderRadius: '99px',
                  position: 'absolute',
                  top: '3px',
                  left: theme === 'dark' ? '3px' : '16px',
                  transition: `left var(--dur-base) var(--ease-spring)`,
                }}
              />
            </div>
          </button>

          <div style={{ padding: '9px 13px', marginBottom: '4px' }}>
            <p style={{ color: 'var(--text-primary)', fontSize: '13px', fontWeight: 600, margin: 0 }}>
              {usuario?.nombre}
            </p>
            <p style={{ color: 'var(--text-muted)', fontSize: '11px', margin: '2px 0 0', textTransform: 'capitalize' }}>
              {usuario?.rol}
            </p>
          </div>

          <button
            onClick={cerrarSesion}
            onMouseEnter={() => setLogoutHover(true)}
            onMouseLeave={() => setLogoutHover(false)}
            style={{
              width: '100%',
              display: 'flex',
              alignItems: 'center',
              gap: '11px',
              padding: '9px 13px',
              borderRadius: '9px',
              border: 'none',
              background: logoutHover ? 'var(--danger-bg)' : 'transparent',
              color: logoutHover ? 'var(--danger-text)' : 'var(--text-secondary)',
              fontSize: '13.5px',
              fontWeight: 500,
              transition: `background var(--dur-fast) var(--ease-out-expo), color var(--dur-fast) var(--ease-out-expo)`,
            }}
          >
            <LogOut size={16} />
            Cerrar sesión
          </button>
        </div>
      </aside>

      <div style={{ flex: 1, marginLeft: '232px', display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
        <TopBar />
        <main style={{ flex: 1, padding: '32px 44px' }}>
          <Outlet />
        </main>
      </div>
    </div>
  );
}
