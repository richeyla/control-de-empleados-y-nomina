import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Plus, Search, Pencil, UserCheck, UserX, Users } from 'lucide-react';
import { api } from '../services/api';
import Badge from '../components/Badge';
import Modal from '../components/Modal';
import Pagination from '../components/Pagination';
import { label, input, inputFocused, primaryButton, secondaryButton, skeletonRow } from '../components/formStyles';
import { usePaginacion } from '../hooks/usePaginacion';
import { getAvatarTile, getIniciales } from '../utils/avatarTile';

interface Empleado {
  id: number;
  cedula: string;
  nombre: string;
  apellido: string;
  email: string | null;
  telefono: string | null;
  puesto: string;
  departamento: string;
  salario_base: number;
  fecha_ingreso: string;
  estado: 'activo' | 'inactivo';
}

const vacio = {
  cedula: '',
  nombre: '',
  apellido: '',
  email: '',
  telefono: '',
  puesto: '',
  departamento: '',
  salario_base: '',
  fecha_ingreso: '',
};

const formatoRD = (valor: number) =>
  new Intl.NumberFormat('es-DO', { style: 'currency', currency: 'DOP' }).format(valor);

export default function Empleados() {
  const [searchParams] = useSearchParams();
  const [empleados, setEmpleados] = useState<Empleado[]>([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');
  const [busqueda, setBusqueda] = useState(searchParams.get('q') || '');
  const [modal, setModal] = useState<'crear' | 'editar' | null>(null);
  const [editando, setEditando] = useState<Empleado | null>(null);
  const [form, setForm] = useState(vacio);
  const [guardando, setGuardando] = useState(false);
  const [formError, setFormError] = useState('');
  const [focusedField, setFocusedField] = useState('');

  const cargar = () => {
    api('/empleados')
      .then(setEmpleados)
      .catch((err) => setError(err.message))
      .finally(() => setCargando(false));
  };

  useEffect(() => {
    cargar();
  }, []);

  const abrirCrear = () => {
    setForm(vacio);
    setEditando(null);
    setFormError('');
    setModal('crear');
  };

  const abrirEditar = (emp: Empleado) => {
    setForm({
      cedula: emp.cedula,
      nombre: emp.nombre,
      apellido: emp.apellido,
      email: emp.email || '',
      telefono: emp.telefono || '',
      puesto: emp.puesto,
      departamento: emp.departamento,
      salario_base: String(emp.salario_base),
      fecha_ingreso: emp.fecha_ingreso?.slice(0, 10) || '',
    });
    setEditando(emp);
    setFormError('');
    setModal('editar');
  };

  const guardar = async () => {
    setFormError('');
    setGuardando(true);
    try {
      const payload = { ...form, salario_base: Number(form.salario_base) };
      if (modal === 'editar' && editando) {
        await api(`/empleados/${editando.id}`, { method: 'PUT', body: JSON.stringify(payload) });
      } else {
        await api('/empleados', { method: 'POST', body: JSON.stringify(payload) });
      }
      setModal(null);
      cargar();
    } catch (err) {
      setFormError((err as Error).message);
    } finally {
      setGuardando(false);
    }
  };

  const toggleEstado = async (emp: Empleado) => {
    const nuevoEstado = emp.estado === 'activo' ? 'inactivo' : 'activo';
    setEmpleados((prev) => prev.map((e) => (e.id === emp.id ? { ...e, estado: nuevoEstado } : e)));
    try {
      await api(`/empleados/${emp.id}/estado`, { method: 'PATCH', body: JSON.stringify({ estado: nuevoEstado }) });
    } catch {
      cargar();
    }
  };

  const filtrados = empleados.filter((e) => {
    const q = busqueda.toLowerCase();
    return (
      e.nombre.toLowerCase().includes(q) ||
      e.apellido.toLowerCase().includes(q) ||
      e.cedula.includes(q) ||
      e.puesto.toLowerCase().includes(q) ||
      e.departamento.toLowerCase().includes(q)
    );
  });

  const { pagina, setPagina, totalPaginas, paginados, total, porPagina } = usePaginacion(filtrados, 8);

  const campo = (key: keyof typeof vacio, placeholder: string, type = 'text') => (
    <input
      type={type}
      value={form[key]}
      placeholder={placeholder}
      onChange={(e) => setForm({ ...form, [key]: e.target.value })}
      onFocus={() => setFocusedField(key)}
      onBlur={() => setFocusedField('')}
      style={focusedField === key ? inputFocused : input}
    />
  );

  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', marginBottom: '24px', gap: '16px', flexWrap: 'wrap' }}>
        <div>
          <h2 style={{ fontSize: '24px', color: 'var(--text-primary)', marginBottom: '4px' }}>Empleados</h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: '13.5px' }}>{empleados.length} registrados</p>
        </div>
        <div style={{ display: 'flex', gap: '10px' }}>
          <div style={{ position: 'relative' }}>
            <Search size={15} style={{ position: 'absolute', left: '11px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
            <input
              placeholder="Buscar..."
              value={busqueda}
              onChange={(e) => setBusqueda(e.target.value)}
              onFocus={() => setFocusedField('busqueda')}
              onBlur={() => setFocusedField('')}
              style={{ ...(focusedField === 'busqueda' ? inputFocused : input), paddingLeft: '32px', width: '200px' }}
            />
          </div>
          <button
            onClick={abrirCrear}
            style={{ ...primaryButton, display: 'flex', alignItems: 'center', gap: '6px' }}
            onMouseEnter={(e) => (e.currentTarget.style.background = 'var(--accent-hover)')}
            onMouseLeave={(e) => (e.currentTarget.style.background = 'var(--accent)')}
            onMouseDown={(e) => (e.currentTarget.style.transform = 'scale(0.97)')}
            onMouseUp={(e) => (e.currentTarget.style.transform = 'scale(1)')}
          >
            <Plus size={15} />
            Nuevo empleado
          </button>
        </div>
      </div>

      {error && (
        <div style={{ background: 'var(--danger-bg)', border: '1px solid var(--danger-border)', color: 'var(--danger-text)', padding: '12px 16px', borderRadius: '10px', fontSize: '13.5px' }}>
          {error}
        </div>
      )}

      {!error && (
        <div style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: '14px', overflow: 'hidden' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid var(--border)' }}>
                {['Empleado', 'Cédula', 'Puesto', 'Departamento', 'Salario', 'Estado', ''].map((h) => (
                  <th
                    key={h}
                    style={{
                      textAlign: 'left',
                      padding: '12px 18px',
                      fontSize: '11px',
                      fontWeight: 600,
                      textTransform: 'uppercase',
                      letterSpacing: '0.04em',
                      color: 'var(--text-muted)',
                    }}
                  >
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {cargando &&
                Array.from({ length: 4 }).map((_, i) => (
                  <tr key={i} style={{ borderBottom: '1px solid var(--border)' }}>
                    <td colSpan={7} style={{ padding: '16px 18px' }}>
                      <div style={skeletonRow} />
                    </td>
                  </tr>
                ))}

              {!cargando && total === 0 && (
                <tr>
                  <td colSpan={7} style={{ padding: '40px', textAlign: 'center' }}>
                    <Users size={24} style={{ color: 'var(--text-muted)', marginBottom: '8px' }} />
                    <p style={{ color: 'var(--text-muted)', fontSize: '13.5px', margin: 0 }}>No se encontraron empleados</p>
                  </td>
                </tr>
              )}

              {!cargando &&
                paginados.map((emp) => {
                  const tile = getAvatarTile(emp.departamento);
                  return (
                  <tr
                    key={emp.id}
                    style={{ borderBottom: '1px solid var(--border)', transition: `background var(--dur-fast) var(--ease-out-expo)` }}
                    onMouseEnter={(e) => (e.currentTarget.style.background = 'var(--surface-hover)')}
                    onMouseLeave={(e) => (e.currentTarget.style.background = 'transparent')}
                  >
                    <td style={{ padding: '13px 18px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <div
                          style={{
                            width: '32px',
                            height: '32px',
                            borderRadius: '99px',
                            background: tile.bg,
                            color: tile.color,
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            fontSize: '12px',
                            fontWeight: 700,
                            flexShrink: 0,
                          }}
                        >
                          {getIniciales(emp.nombre, emp.apellido)}
                        </div>
                        <div>
                          <p style={{ margin: 0, fontSize: '13.5px', fontWeight: 600, color: 'var(--text-primary)' }}>
                            {emp.nombre} {emp.apellido}
                          </p>
                          <p style={{ margin: 0, fontSize: '12px', color: 'var(--text-muted)' }}>{emp.email || 'sin correo'}</p>
                        </div>
                      </div>
                    </td>
                    <td style={{ padding: '13px 18px', fontSize: '13px', color: 'var(--text-secondary)' }}>{emp.cedula}</td>
                    <td style={{ padding: '13px 18px', fontSize: '13px', color: 'var(--text-secondary)' }}>{emp.puesto}</td>
                    <td style={{ padding: '13px 18px', fontSize: '13px', color: 'var(--text-secondary)' }}>{emp.departamento}</td>
                    <td style={{ padding: '13px 18px', fontSize: '13px', color: 'var(--text-primary)', fontVariantNumeric: 'tabular-nums' }}>
                      {formatoRD(Number(emp.salario_base))}
                    </td>
                    <td style={{ padding: '13px 18px' }}>
                      <Badge tone={emp.estado === 'activo' ? 'success' : 'neutral'}>{emp.estado}</Badge>
                    </td>
                    <td style={{ padding: '13px 18px' }}>
                      <div style={{ display: 'flex', gap: '4px', justifyContent: 'flex-end' }}>
                        <button
                          onClick={() => abrirEditar(emp)}
                          aria-label={`Editar a ${emp.nombre}`}
                          style={iconBtn}
                          onMouseEnter={(e) => (e.currentTarget.style.background = 'var(--surface-hover)')}
                          onMouseLeave={(e) => (e.currentTarget.style.background = 'transparent')}
                        >
                          <Pencil size={14} />
                        </button>
                        <button
                          onClick={() => toggleEstado(emp)}
                          aria-label={emp.estado === 'activo' ? `Desactivar a ${emp.nombre}` : `Activar a ${emp.nombre}`}
                          style={iconBtn}
                          onMouseEnter={(e) => (e.currentTarget.style.background = 'var(--surface-hover)')}
                          onMouseLeave={(e) => (e.currentTarget.style.background = 'transparent')}
                        >
                          {emp.estado === 'activo' ? <UserX size={14} /> : <UserCheck size={14} />}
                        </button>
                      </div>
                    </td>
                  </tr>
                  );
                })}
            </tbody>
          </table>

          <Pagination pagina={pagina} totalPaginas={totalPaginas} total={total} porPagina={porPagina} onCambiarPagina={setPagina} />
        </div>
      )}

      {modal && (
        <Modal title={modal === 'crear' ? 'Nuevo empleado' : 'Editar empleado'} onClose={() => setModal(null)} width="560px">
          {formError && (
            <div style={{ background: 'var(--danger-bg)', border: '1px solid var(--danger-border)', color: 'var(--danger-text)', padding: '10px 13px', borderRadius: '9px', marginBottom: '16px', fontSize: '13px' }}>
              {formError}
            </div>
          )}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
            <div>
              <label style={label}>Nombre</label>
              {campo('nombre', 'Nombre')}
            </div>
            <div>
              <label style={label}>Apellido</label>
              {campo('apellido', 'Apellido')}
            </div>
            <div>
              <label style={label}>Cédula</label>
              {campo('cedula', '000-0000000-0')}
            </div>
            <div>
              <label style={label}>Teléfono</label>
              {campo('telefono', '809-000-0000')}
            </div>
            <div style={{ gridColumn: '1 / -1' }}>
              <label style={label}>Correo electrónico</label>
              {campo('email', 'correo@empresa.com', 'email')}
            </div>
            <div>
              <label style={label}>Puesto</label>
              {campo('puesto', 'Desarrolladora')}
            </div>
            <div>
              <label style={label}>Departamento</label>
              {campo('departamento', 'Tecnología')}
            </div>
            <div>
              <label style={label}>Salario base (RD$)</label>
              {campo('salario_base', '0.00', 'number')}
            </div>
            <div>
              <label style={label}>Fecha de ingreso</label>
              {campo('fecha_ingreso', '', 'date')}
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '22px' }}>
            <button onClick={() => setModal(null)} style={secondaryButton}>
              Cancelar
            </button>
            <button
              onClick={guardar}
              disabled={guardando}
              style={{ ...primaryButton, opacity: guardando ? 0.7 : 1 }}
              onMouseEnter={(e) => !guardando && (e.currentTarget.style.background = 'var(--accent-hover)')}
              onMouseLeave={(e) => (e.currentTarget.style.background = 'var(--accent)')}
            >
              {guardando ? 'Guardando...' : 'Guardar'}
            </button>
          </div>
        </Modal>
      )}
    </div>
  );
}

const iconBtn = {
  width: '30px',
  height: '30px',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  borderRadius: '8px',
  border: 'none',
  background: 'transparent',
  color: 'var(--text-secondary)',
  transition: `background var(--dur-fast) var(--ease-out-expo)`,
} as const;
