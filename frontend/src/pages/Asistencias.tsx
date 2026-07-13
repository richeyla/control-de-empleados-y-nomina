import { useCallback, useEffect, useState } from 'react';
import { Plus, CalendarCheck } from 'lucide-react';
import { api } from '../services/api';
import Badge from '../components/Badge';
import Modal from '../components/Modal';
import { label, input, inputFocused, primaryButton, secondaryButton } from '../components/formStyles';

interface Empleado {
  id: number;
  nombre: string;
  apellido: string;
}

interface Asistencia {
  id: number;
  empleado_id: number;
  nombre: string;
  apellido: string;
  fecha: string;
  tipo: 'presente' | 'ausente' | 'licencia' | 'vacaciones';
  horas_extras: number;
  nota: string | null;
}

const tonos: Record<Asistencia['tipo'], 'success' | 'danger' | 'warning' | 'neutral'> = {
  presente: 'success',
  ausente: 'danger',
  licencia: 'warning',
  vacaciones: 'neutral',
};

const formatoFecha = (fecha: string) =>
  new Date(fecha).toLocaleDateString('es-DO', { day: '2-digit', month: 'short', year: 'numeric' });

export default function Asistencias() {
  const [asistencias, setAsistencias] = useState<Asistencia[]>([]);
  const [empleados, setEmpleados] = useState<Empleado[]>([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');
  const [filtroEmpleado, setFiltroEmpleado] = useState('');
  const [desde, setDesde] = useState('');
  const [hasta, setHasta] = useState('');
  const [modalAbierto, setModalAbierto] = useState(false);
  const [guardando, setGuardando] = useState(false);
  const [formError, setFormError] = useState('');
  const [focusedField, setFocusedField] = useState('');
  const [form, setForm] = useState({ empleado_id: '', fecha: '', tipo: 'presente', horas_extras: '0', nota: '' });

  const cargar = useCallback(() => {
    const params = new URLSearchParams();
    if (filtroEmpleado) params.set('empleado_id', filtroEmpleado);
    if (desde) params.set('desde', desde);
    if (hasta) params.set('hasta', hasta);
    api(`/asistencias${params.toString() ? `?${params}` : ''}`)
      .then(setAsistencias)
      .catch((err) => setError(err.message))
      .finally(() => setCargando(false));
  }, [filtroEmpleado, desde, hasta]);

  useEffect(() => {
    api('/empleados').then(setEmpleados).catch(() => {});
  }, []);

  useEffect(() => {
    cargar();
  }, [cargar]);

  const abrirModal = () => {
    setForm({ empleado_id: '', fecha: new Date().toISOString().slice(0, 10), tipo: 'presente', horas_extras: '0', nota: '' });
    setFormError('');
    setModalAbierto(true);
  };

  const guardar = async () => {
    if (!form.empleado_id || !form.fecha) {
      setFormError('Selecciona un empleado y una fecha');
      return;
    }
    setFormError('');
    setGuardando(true);
    try {
      await api('/asistencias', {
        method: 'POST',
        body: JSON.stringify({ ...form, empleado_id: Number(form.empleado_id), horas_extras: Number(form.horas_extras) }),
      });
      setModalAbierto(false);
      cargar();
    } catch (err) {
      setFormError((err as Error).message);
    } finally {
      setGuardando(false);
    }
  };

  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', marginBottom: '24px', gap: '16px', flexWrap: 'wrap' }}>
        <div>
          <h2 style={{ fontSize: '24px', color: 'var(--text-primary)', marginBottom: '4px' }}>Asistencias</h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: '13.5px' }}>Registro diario de entradas y novedades</p>
        </div>
        <button
          onClick={abrirModal}
          style={{ ...primaryButton, display: 'flex', alignItems: 'center', gap: '6px' }}
          onMouseEnter={(e) => (e.currentTarget.style.background = 'var(--accent-hover)')}
          onMouseLeave={(e) => (e.currentTarget.style.background = 'var(--accent)')}
        >
          <Plus size={15} />
          Registrar asistencia
        </button>
      </div>

      <div style={{ display: 'flex', gap: '10px', marginBottom: '18px', flexWrap: 'wrap' }}>
        <select
          value={filtroEmpleado}
          onChange={(e) => setFiltroEmpleado(e.target.value)}
          onFocus={() => setFocusedField('filtroEmpleado')}
          onBlur={() => setFocusedField('')}
          style={{ ...(focusedField === 'filtroEmpleado' ? inputFocused : input), width: '200px' }}
        >
          <option value="">Todos los empleados</option>
          {empleados.map((e) => (
            <option key={e.id} value={e.id}>
              {e.nombre} {e.apellido}
            </option>
          ))}
        </select>
        <input
          type="date"
          value={desde}
          onChange={(e) => setDesde(e.target.value)}
          onFocus={() => setFocusedField('desde')}
          onBlur={() => setFocusedField('')}
          style={{ ...(focusedField === 'desde' ? inputFocused : input), width: '150px' }}
          aria-label="Desde"
        />
        <input
          type="date"
          value={hasta}
          onChange={(e) => setHasta(e.target.value)}
          onFocus={() => setFocusedField('hasta')}
          onBlur={() => setFocusedField('')}
          style={{ ...(focusedField === 'hasta' ? inputFocused : input), width: '150px' }}
          aria-label="Hasta"
        />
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
                {['Empleado', 'Fecha', 'Tipo', 'Horas extra', 'Nota'].map((h) => (
                  <th key={h} style={{ textAlign: 'left', padding: '12px 18px', fontSize: '11px', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.04em', color: 'var(--text-muted)' }}>
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {cargando &&
                Array.from({ length: 4 }).map((_, i) => (
                  <tr key={i} style={{ borderBottom: '1px solid var(--border)' }}>
                    <td colSpan={5} style={{ padding: '16px 18px' }}>
                      <div style={{ height: '14px', borderRadius: '4px', background: 'linear-gradient(90deg, var(--surface-hover) 25%, var(--border) 50%, var(--surface-hover) 75%)', backgroundSize: '200% 100%', animation: 'shimmer 1.4s ease-in-out infinite' }} />
                    </td>
                  </tr>
                ))}

              {!cargando && asistencias.length === 0 && (
                <tr>
                  <td colSpan={5} style={{ padding: '48px', textAlign: 'center' }}>
                    <CalendarCheck size={26} style={{ color: 'var(--text-muted)', marginBottom: '8px' }} />
                    <p style={{ color: 'var(--text-muted)', fontSize: '13.5px', margin: 0 }}>No hay asistencias registradas en este rango</p>
                  </td>
                </tr>
              )}

              {!cargando &&
                asistencias.map((a) => (
                  <tr
                    key={a.id}
                    style={{ borderBottom: '1px solid var(--border)', transition: `background var(--dur-fast) var(--ease-out-expo)` }}
                    onMouseEnter={(e) => (e.currentTarget.style.background = 'var(--surface-hover)')}
                    onMouseLeave={(e) => (e.currentTarget.style.background = 'transparent')}
                  >
                    <td style={{ padding: '13px 18px', fontSize: '13.5px', fontWeight: 600, color: 'var(--text-primary)' }}>
                      {a.nombre} {a.apellido}
                    </td>
                    <td style={{ padding: '13px 18px', fontSize: '13px', color: 'var(--text-secondary)' }}>{formatoFecha(a.fecha)}</td>
                    <td style={{ padding: '13px 18px' }}>
                      <Badge tone={tonos[a.tipo]}>{a.tipo}</Badge>
                    </td>
                    <td style={{ padding: '13px 18px', fontSize: '13px', color: 'var(--text-secondary)', fontVariantNumeric: 'tabular-nums' }}>
                      {Number(a.horas_extras) > 0 ? `${a.horas_extras} h` : '—'}
                    </td>
                    <td style={{ padding: '13px 18px', fontSize: '13px', color: 'var(--text-muted)' }}>{a.nota || '—'}</td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>
      )}

      {modalAbierto && (
        <Modal title="Registrar asistencia" onClose={() => setModalAbierto(false)} width="440px">
          {formError && (
            <div style={{ background: 'var(--danger-bg)', border: '1px solid var(--danger-border)', color: 'var(--danger-text)', padding: '10px 13px', borderRadius: '9px', marginBottom: '16px', fontSize: '13px' }}>
              {formError}
            </div>
          )}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            <div>
              <label style={label}>Empleado</label>
              <select
                value={form.empleado_id}
                onChange={(e) => setForm({ ...form, empleado_id: e.target.value })}
                onFocus={() => setFocusedField('empleado_id')}
                onBlur={() => setFocusedField('')}
                style={focusedField === 'empleado_id' ? inputFocused : input}
              >
                <option value="">Selecciona un empleado</option>
                {empleados.map((e) => (
                  <option key={e.id} value={e.id}>
                    {e.nombre} {e.apellido}
                  </option>
                ))}
              </select>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
              <div>
                <label style={label}>Fecha</label>
                <input
                  type="date"
                  value={form.fecha}
                  onChange={(e) => setForm({ ...form, fecha: e.target.value })}
                  onFocus={() => setFocusedField('fecha')}
                  onBlur={() => setFocusedField('')}
                  style={focusedField === 'fecha' ? inputFocused : input}
                />
              </div>
              <div>
                <label style={label}>Tipo</label>
                <select
                  value={form.tipo}
                  onChange={(e) => setForm({ ...form, tipo: e.target.value })}
                  onFocus={() => setFocusedField('tipo')}
                  onBlur={() => setFocusedField('')}
                  style={focusedField === 'tipo' ? inputFocused : input}
                >
                  <option value="presente">Presente</option>
                  <option value="ausente">Ausente</option>
                  <option value="licencia">Licencia</option>
                  <option value="vacaciones">Vacaciones</option>
                </select>
              </div>
            </div>
            <div>
              <label style={label}>Horas extra</label>
              <input
                type="number"
                min="0"
                step="0.5"
                value={form.horas_extras}
                onChange={(e) => setForm({ ...form, horas_extras: e.target.value })}
                onFocus={() => setFocusedField('horas_extras')}
                onBlur={() => setFocusedField('')}
                style={focusedField === 'horas_extras' ? inputFocused : input}
              />
            </div>
            <div>
              <label style={label}>Nota (opcional)</label>
              <input
                type="text"
                placeholder="Motivo, observación..."
                value={form.nota}
                onChange={(e) => setForm({ ...form, nota: e.target.value })}
                onFocus={() => setFocusedField('nota')}
                onBlur={() => setFocusedField('')}
                style={focusedField === 'nota' ? inputFocused : input}
              />
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '22px' }}>
            <button onClick={() => setModalAbierto(false)} style={secondaryButton}>
              Cancelar
            </button>
            <button
              onClick={guardar}
              disabled={guardando}
              style={{ ...primaryButton, opacity: guardando ? 0.7 : 1 }}
              onMouseEnter={(e) => !guardando && (e.currentTarget.style.background = 'var(--accent-hover)')}
              onMouseLeave={(e) => (e.currentTarget.style.background = 'var(--accent)')}
            >
              {guardando ? 'Guardando...' : 'Registrar'}
            </button>
          </div>
        </Modal>
      )}
    </div>
  );
}
