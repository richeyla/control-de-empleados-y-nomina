import { useEffect, useState } from 'react';
import { Plus, Eye, CheckCircle2, Wallet } from 'lucide-react';
import { api } from '../services/api';
import { useAuth } from '../hooks/useAuth';
import Badge from '../components/Badge';
import Modal from '../components/Modal';
import { label, input, inputFocused, primaryButton, secondaryButton } from '../components/formStyles';

interface Nomina {
  id: number;
  periodo_inicio: string;
  periodo_fin: string;
  tipo: string;
  estado: 'borrador' | 'pagada';
  total_empleados: number;
  total_neto: number;
}

interface DetalleEmpleado {
  id: number;
  empleado_id: number;
  nombre: string;
  apellido: string;
  cedula: string;
  puesto: string;
  salario_bruto: number;
  afp: number;
  sfs: number;
  isr: number;
  salario_neto: number;
}

interface NominaDetalle extends Nomina {
  detalles: DetalleEmpleado[];
}

const formatoRD = (valor: number) =>
  new Intl.NumberFormat('es-DO', { style: 'currency', currency: 'DOP' }).format(Number(valor) || 0);

const formatoFecha = (fecha: string) =>
  new Date(fecha).toLocaleDateString('es-DO', { day: '2-digit', month: 'short', year: 'numeric' });

export default function Nominas() {
  const { usuario } = useAuth();
  const [nominas, setNominas] = useState<Nomina[]>([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');
  const [modalGenerar, setModalGenerar] = useState(false);
  const [detalle, setDetalle] = useState<NominaDetalle | null>(null);
  const [cargandoDetalle, setCargandoDetalle] = useState(false);
  const [guardando, setGuardando] = useState(false);
  const [formError, setFormError] = useState('');
  const [focusedField, setFocusedField] = useState('');
  const [form, setForm] = useState({ periodo_inicio: '', periodo_fin: '', tipo: 'quincenal' });

  const cargar = () => {
    api('/nominas')
      .then(setNominas)
      .catch((err) => setError(err.message))
      .finally(() => setCargando(false));
  };

  useEffect(() => {
    cargar();
  }, []);

  const abrirGenerar = () => {
    setForm({ periodo_inicio: '', periodo_fin: '', tipo: 'quincenal' });
    setFormError('');
    setModalGenerar(true);
  };

  const generar = async () => {
    if (!form.periodo_inicio || !form.periodo_fin) {
      setFormError('Selecciona el periodo de la nómina');
      return;
    }
    setFormError('');
    setGuardando(true);
    try {
      await api('/nominas', { method: 'POST', body: JSON.stringify(form) });
      setModalGenerar(false);
      cargar();
    } catch (err) {
      setFormError((err as Error).message);
    } finally {
      setGuardando(false);
    }
  };

  const verDetalle = async (id: number) => {
    setCargandoDetalle(true);
    setDetalle(null);
    try {
      const data = await api(`/nominas/${id}`);
      setDetalle(data);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setCargandoDetalle(false);
    }
  };

  const marcarPagada = async () => {
    if (!detalle) return;
    try {
      await api(`/nominas/${detalle.id}/pagar`, { method: 'PATCH' });
      setDetalle({ ...detalle, estado: 'pagada' });
      cargar();
    } catch (err) {
      setFormError((err as Error).message);
    }
  };

  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', marginBottom: '24px', gap: '16px', flexWrap: 'wrap' }}>
        <div>
          <h2 style={{ fontSize: '24px', color: 'var(--text-primary)', marginBottom: '4px' }}>Nóminas</h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: '13.5px' }}>Periodos generados y su estado de pago</p>
        </div>
        <button
          onClick={abrirGenerar}
          style={{ ...primaryButton, display: 'flex', alignItems: 'center', gap: '6px' }}
          onMouseEnter={(e) => (e.currentTarget.style.background = 'var(--accent-hover)')}
          onMouseLeave={(e) => (e.currentTarget.style.background = 'var(--accent)')}
        >
          <Plus size={15} />
          Generar nómina
        </button>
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
                {['Periodo', 'Tipo', 'Empleados', 'Total neto', 'Estado', ''].map((h) => (
                  <th key={h} style={{ textAlign: 'left', padding: '12px 18px', fontSize: '11px', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.04em', color: 'var(--text-muted)' }}>
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {cargando &&
                Array.from({ length: 3 }).map((_, i) => (
                  <tr key={i} style={{ borderBottom: '1px solid var(--border)' }}>
                    <td colSpan={6} style={{ padding: '16px 18px' }}>
                      <div style={{ height: '14px', borderRadius: '4px', background: 'linear-gradient(90deg, var(--surface-hover) 25%, var(--border) 50%, var(--surface-hover) 75%)', backgroundSize: '200% 100%', animation: 'shimmer 1.4s ease-in-out infinite' }} />
                    </td>
                  </tr>
                ))}

              {!cargando && nominas.length === 0 && (
                <tr>
                  <td colSpan={6} style={{ padding: '48px', textAlign: 'center' }}>
                    <Wallet size={26} style={{ color: 'var(--text-muted)', marginBottom: '8px' }} />
                    <p style={{ color: 'var(--text-muted)', fontSize: '13.5px', margin: 0 }}>Aún no se ha generado ninguna nómina</p>
                  </td>
                </tr>
              )}

              {!cargando &&
                nominas.map((n) => (
                  <tr
                    key={n.id}
                    style={{ borderBottom: '1px solid var(--border)', transition: `background var(--dur-fast) var(--ease-out-expo)` }}
                    onMouseEnter={(e) => (e.currentTarget.style.background = 'var(--surface-hover)')}
                    onMouseLeave={(e) => (e.currentTarget.style.background = 'transparent')}
                  >
                    <td style={{ padding: '13px 18px', fontSize: '13.5px', fontWeight: 600, color: 'var(--text-primary)' }}>
                      {formatoFecha(n.periodo_inicio)} – {formatoFecha(n.periodo_fin)}
                    </td>
                    <td style={{ padding: '13px 18px', fontSize: '13px', color: 'var(--text-secondary)', textTransform: 'capitalize' }}>{n.tipo}</td>
                    <td style={{ padding: '13px 18px', fontSize: '13px', color: 'var(--text-secondary)' }}>{n.total_empleados}</td>
                    <td style={{ padding: '13px 18px', fontSize: '13px', color: 'var(--text-primary)', fontVariantNumeric: 'tabular-nums' }}>
                      {formatoRD(n.total_neto)}
                    </td>
                    <td style={{ padding: '13px 18px' }}>
                      <Badge tone={n.estado === 'pagada' ? 'success' : 'warning'}>{n.estado}</Badge>
                    </td>
                    <td style={{ padding: '13px 18px' }}>
                      <button
                        onClick={() => verDetalle(n.id)}
                        aria-label="Ver detalle de la nómina"
                        style={{ display: 'flex', alignItems: 'center', gap: '6px', marginLeft: 'auto', padding: '6px 12px', borderRadius: '8px', border: '1px solid var(--border)', background: 'transparent', color: 'var(--text-secondary)', fontSize: '12.5px', fontWeight: 600, transition: `background var(--dur-fast) var(--ease-out-expo), color var(--dur-fast) var(--ease-out-expo)` }}
                        onMouseEnter={(e) => {
                          e.currentTarget.style.background = 'var(--surface-hover)';
                          e.currentTarget.style.color = 'var(--text-primary)';
                        }}
                        onMouseLeave={(e) => {
                          e.currentTarget.style.background = 'transparent';
                          e.currentTarget.style.color = 'var(--text-secondary)';
                        }}
                      >
                        <Eye size={13} />
                        Ver
                      </button>
                    </td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>
      )}

      {modalGenerar && (
        <Modal title="Generar nómina" onClose={() => setModalGenerar(false)} width="420px">
          {formError && (
            <div style={{ background: 'var(--danger-bg)', border: '1px solid var(--danger-border)', color: 'var(--danger-text)', padding: '10px 13px', borderRadius: '9px', marginBottom: '16px', fontSize: '13px' }}>
              {formError}
            </div>
          )}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
              <div>
                <label style={label}>Inicio del periodo</label>
                <input
                  type="date"
                  value={form.periodo_inicio}
                  onChange={(e) => setForm({ ...form, periodo_inicio: e.target.value })}
                  onFocus={() => setFocusedField('periodo_inicio')}
                  onBlur={() => setFocusedField('')}
                  style={focusedField === 'periodo_inicio' ? inputFocused : input}
                />
              </div>
              <div>
                <label style={label}>Fin del periodo</label>
                <input
                  type="date"
                  value={form.periodo_fin}
                  onChange={(e) => setForm({ ...form, periodo_fin: e.target.value })}
                  onFocus={() => setFocusedField('periodo_fin')}
                  onBlur={() => setFocusedField('')}
                  style={focusedField === 'periodo_fin' ? inputFocused : input}
                />
              </div>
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
                <option value="quincenal">Quincenal</option>
                <option value="mensual">Mensual</option>
              </select>
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '22px' }}>
            <button onClick={() => setModalGenerar(false)} style={secondaryButton}>
              Cancelar
            </button>
            <button
              onClick={generar}
              disabled={guardando}
              style={{ ...primaryButton, opacity: guardando ? 0.7 : 1 }}
              onMouseEnter={(e) => !guardando && (e.currentTarget.style.background = 'var(--accent-hover)')}
              onMouseLeave={(e) => (e.currentTarget.style.background = 'var(--accent)')}
            >
              {guardando ? 'Generando...' : 'Generar'}
            </button>
          </div>
        </Modal>
      )}

      {(detalle || cargandoDetalle) && (
        <Modal title={detalle ? `Nómina ${formatoFecha(detalle.periodo_inicio)} – ${formatoFecha(detalle.periodo_fin)}` : 'Cargando…'} onClose={() => setDetalle(null)} width="680px">
          {cargandoDetalle && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {Array.from({ length: 3 }).map((_, i) => (
                <div key={i} style={{ height: '40px', borderRadius: '8px', background: 'linear-gradient(90deg, var(--surface-hover) 25%, var(--border) 50%, var(--surface-hover) 75%)', backgroundSize: '200% 100%', animation: 'shimmer 1.4s ease-in-out infinite' }} />
              ))}
            </div>
          )}

          {detalle && !cargandoDetalle && (
            <>
              {formError && (
                <div style={{ background: 'var(--danger-bg)', border: '1px solid var(--danger-border)', color: 'var(--danger-text)', padding: '10px 13px', borderRadius: '9px', marginBottom: '16px', fontSize: '13px' }}>
                  {formError}
                </div>
              )}
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '16px' }}>
                <Badge tone={detalle.estado === 'pagada' ? 'success' : 'warning'}>{detalle.estado}</Badge>
                <span style={{ fontSize: '12.5px', color: 'var(--text-muted)', textTransform: 'capitalize' }}>{detalle.tipo}</span>
              </div>

              <div style={{ overflowX: 'auto', border: '1px solid var(--border)', borderRadius: '10px' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '12.5px' }}>
                  <thead>
                    <tr style={{ borderBottom: '1px solid var(--border)' }}>
                      {['Empleado', 'Bruto', 'AFP', 'SFS', 'ISR', 'Neto'].map((h) => (
                        <th key={h} style={{ textAlign: 'left', padding: '9px 12px', fontSize: '10.5px', fontWeight: 600, textTransform: 'uppercase', color: 'var(--text-muted)' }}>
                          {h}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {detalle.detalles.map((d) => (
                      <tr key={d.id} style={{ borderBottom: '1px solid var(--border)' }}>
                        <td style={{ padding: '9px 12px', fontWeight: 600, color: 'var(--text-primary)' }}>
                          {d.nombre} {d.apellido}
                        </td>
                        <td style={{ padding: '9px 12px', color: 'var(--text-secondary)', fontVariantNumeric: 'tabular-nums' }}>{formatoRD(d.salario_bruto)}</td>
                        <td style={{ padding: '9px 12px', color: 'var(--text-secondary)', fontVariantNumeric: 'tabular-nums' }}>{formatoRD(d.afp)}</td>
                        <td style={{ padding: '9px 12px', color: 'var(--text-secondary)', fontVariantNumeric: 'tabular-nums' }}>{formatoRD(d.sfs)}</td>
                        <td style={{ padding: '9px 12px', color: 'var(--text-secondary)', fontVariantNumeric: 'tabular-nums' }}>{formatoRD(d.isr)}</td>
                        <td style={{ padding: '9px 12px', fontWeight: 600, color: 'var(--text-primary)', fontVariantNumeric: 'tabular-nums' }}>{formatoRD(d.salario_neto)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {detalle.estado === 'borrador' && usuario?.rol === 'admin' && (
                <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '18px' }}>
                  <button
                    onClick={marcarPagada}
                    style={{ ...primaryButton, display: 'flex', alignItems: 'center', gap: '6px' }}
                    onMouseEnter={(e) => (e.currentTarget.style.background = 'var(--accent-hover)')}
                    onMouseLeave={(e) => (e.currentTarget.style.background = 'var(--accent)')}
                  >
                    <CheckCircle2 size={15} />
                    Marcar como pagada
                  </button>
                </div>
              )}
            </>
          )}
        </Modal>
      )}
    </div>
  );
}
