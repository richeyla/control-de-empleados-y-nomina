import { useEffect, useState } from 'react';
import type { ReactNode } from 'react';
import { Users, Wallet, FileText, Clock, ArrowUpRight } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from 'recharts';
import { api } from '../services/api';
import { useTheme } from '../hooks/useTheme';
import Badge from '../components/Badge';

interface Resumen {
  empleados_activos: number;
  costo_mensual: number;
  ultima_nomina: {
    id: number;
    periodo_inicio: string;
    periodo_fin: string;
    estado: string;
    total_neto: number;
  } | null;
  nominas_pendientes: number;
  costo_por_mes: { mes: string; total: number }[];
  por_departamento: { departamento: string; cantidad: number }[];
}

const formatoRD = (valor: number) =>
  new Intl.NumberFormat('es-DO', { style: 'currency', currency: 'DOP', maximumFractionDigits: 0 }).format(valor);

const formatoFecha = (fecha: string) =>
  new Date(fecha).toLocaleDateString('es-DO', { day: '2-digit', month: 'short' });

const formatoMes = (mes: string) => {
  const [anio, m] = mes.split('-');
  return new Date(Number(anio), Number(m) - 1, 1).toLocaleDateString('es-DO', { month: 'short' });
};

function StatCard({
  icon: Icon,
  label,
  value,
  extra,
  delay,
}: {
  icon: typeof Users;
  label: string;
  value: string;
  extra?: ReactNode;
  delay: number;
}) {
  return (
    <div
      style={{
        background: 'var(--surface)',
        border: '1px solid var(--border)',
        borderRadius: '14px',
        padding: '20px',
        animation: `fadeInUp var(--dur-slow) var(--ease-out-expo) both`,
        animationDelay: `${delay}ms`,
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '12px' }}>
        <div
          style={{
            width: '30px',
            height: '30px',
            borderRadius: '9px',
            background: 'var(--accent-soft)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: 'var(--accent)',
          }}
        >
          <Icon size={15} />
        </div>
        <span style={{ color: 'var(--text-secondary)', fontSize: '12px', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.03em' }}>
          {label}
        </span>
      </div>
      <p style={{ fontFamily: 'var(--font-display)', fontSize: '26px', fontWeight: 600, color: 'var(--text-primary)', margin: 0 }}>
        {value}
      </p>
      {extra && <div style={{ marginTop: '8px' }}>{extra}</div>}
    </div>
  );
}

function SkeletonBlock({ delay, height = '128px' }: { delay: number; height?: string }) {
  return (
    <div
      style={{
        background: 'var(--surface)',
        border: '1px solid var(--border)',
        borderRadius: '14px',
        height,
        animation: `fadeInUp var(--dur-slow) var(--ease-out-expo) both`,
        animationDelay: `${delay}ms`,
      }}
    >
      <div
        style={{
          width: '100%',
          height: '100%',
          borderRadius: '14px',
          background: 'linear-gradient(90deg, var(--surface-hover) 25%, var(--border) 50%, var(--surface-hover) 75%)',
          backgroundSize: '200% 100%',
          animation: 'shimmer 1.4s ease-in-out infinite',
        }}
      />
    </div>
  );
}

export default function Dashboard() {
  const [resumen, setResumen] = useState<Resumen | null>(null);
  const [error, setError] = useState('');
  const { theme } = useTheme();

  useEffect(() => {
    api('/dashboard')
      .then(setResumen)
      .catch((err) => setError(err.message));
  }, []);

  const colorTexto = theme === 'dark' ? '#B3A688' : '#635846';
  const colorGrid = theme === 'dark' ? '#33291A' : '#E4D9C4';
  const colorAccent = theme === 'dark' ? '#E08749' : '#A34F25';
  const colorSuperficie = theme === 'dark' ? '#221D14' : '#FFFFFF';
  const paletaDepto =
    theme === 'dark'
      ? ['#E08749', '#8FC97C', '#E3B356', '#E68F6B', '#B3A688', '#5C4620']
      : ['#A34F25', '#3D6B2C', '#8A5A11', '#A23F20', '#635846', '#D3C4A6'];

  const tooltipStyle = {
    background: colorSuperficie,
    border: `1px solid ${colorGrid}`,
    borderRadius: '10px',
    fontSize: '12.5px',
    fontFamily: 'var(--font-body)',
    boxShadow: 'var(--shadow-md)',
  };

  return (
    <div>
      <div style={{ marginBottom: '24px' }}>
        <h2 style={{ fontSize: '24px', color: 'var(--text-primary)', marginBottom: '4px' }}>Resumen</h2>
        <p style={{ color: 'var(--text-secondary)', fontSize: '13.5px' }}>Vista general de tu equipo y nómina</p>
      </div>

      {error && (
        <div role="alert" style={{ background: 'var(--danger-bg)', border: '1px solid var(--danger-border)', color: 'var(--danger-text)', padding: '12px 16px', borderRadius: '10px', fontSize: '13.5px' }}>
          {error}
        </div>
      )}

      {!error && !resumen && (
        <>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '14px', marginBottom: '20px' }}>
            {[0, 60, 120, 180].map((d) => (
              <SkeletonBlock key={d} delay={d} height="108px" />
            ))}
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1.4fr 1fr', gap: '16px' }}>
            <SkeletonBlock delay={0} height="320px" />
            <SkeletonBlock delay={80} height="320px" />
          </div>
        </>
      )}

      {resumen && (
        <>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '14px', marginBottom: '20px' }}>
            <StatCard icon={Users} label="Empleados activos" value={String(resumen.empleados_activos)} delay={0} />
            <StatCard
              icon={Wallet}
              label="Costo mensual"
              value={formatoRD(Number(resumen.costo_mensual))}
              extra={
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', color: 'var(--text-muted)', fontSize: '11.5px' }}>
                  <ArrowUpRight size={11} /> salarios base activos
                </span>
              }
              delay={60}
            />
            <StatCard
              icon={FileText}
              label="Última nómina"
              value={resumen.ultima_nomina ? formatoRD(Number(resumen.ultima_nomina.total_neto)) : '—'}
              extra={
                resumen.ultima_nomina ? (
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <Badge tone={resumen.ultima_nomina.estado === 'pagada' ? 'success' : 'warning'}>{resumen.ultima_nomina.estado}</Badge>
                    <span style={{ color: 'var(--text-muted)', fontSize: '11.5px' }}>
                      {formatoFecha(resumen.ultima_nomina.periodo_inicio)} – {formatoFecha(resumen.ultima_nomina.periodo_fin)}
                    </span>
                  </div>
                ) : (
                  <span style={{ color: 'var(--text-muted)', fontSize: '12px' }}>Sin nóminas generadas</span>
                )
              }
              delay={120}
            />
            <StatCard icon={Clock} label="Nóminas pendientes" value={String(resumen.nominas_pendientes)} delay={180} />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1.4fr 1fr', gap: '16px' }}>
            <div style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: '14px', padding: '20px' }}>
              <h3 style={{ fontSize: '14px', color: 'var(--text-primary)', marginBottom: '16px' }}>Costo de nómina — últimos 6 meses</h3>
              {resumen.costo_por_mes.length === 0 ? (
                <p style={{ color: 'var(--text-muted)', fontSize: '13px', textAlign: 'center', padding: '48px 0' }}>Aún no hay nóminas generadas</p>
              ) : (
                <ResponsiveContainer width="100%" height={240}>
                  <BarChart data={resumen.costo_por_mes} margin={{ left: -10 }}>
                    <CartesianGrid vertical={false} stroke={colorGrid} />
                    <XAxis dataKey="mes" tickFormatter={formatoMes} tick={{ fill: colorTexto, fontSize: 12 }} axisLine={{ stroke: colorGrid }} tickLine={false} />
                    <YAxis tick={{ fill: colorTexto, fontSize: 11 }} axisLine={false} tickLine={false} tickFormatter={(v) => `${(v / 1000).toFixed(0)}k`} />
                    <Tooltip
                      contentStyle={tooltipStyle}
                      labelFormatter={(v) => formatoMes(String(v))}
                      formatter={(value) => [formatoRD(Number(value)), 'Costo']}
                      cursor={{ fill: colorGrid, opacity: 0.4 }}
                    />
                    <Bar dataKey="total" fill={colorAccent} radius={[6, 6, 0, 0]} maxBarSize={40} />
                  </BarChart>
                </ResponsiveContainer>
              )}
            </div>

            <div style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: '14px', padding: '20px' }}>
              <h3 style={{ fontSize: '14px', color: 'var(--text-primary)', marginBottom: '4px' }}>Empleados por departamento</h3>
              {resumen.por_departamento.length === 0 ? (
                <p style={{ color: 'var(--text-muted)', fontSize: '13px', textAlign: 'center', padding: '48px 0' }}>Sin empleados activos</p>
              ) : (
                <ResponsiveContainer width="100%" height={260}>
                  <PieChart>
                    <Pie
                      data={resumen.por_departamento}
                      dataKey="cantidad"
                      nameKey="departamento"
                      innerRadius={55}
                      outerRadius={80}
                      paddingAngle={2}
                    >
                      {resumen.por_departamento.map((_, i) => (
                        <Cell key={i} fill={paletaDepto[i % paletaDepto.length]} stroke="none" />
                      ))}
                    </Pie>
                    <Tooltip contentStyle={tooltipStyle} formatter={(value, name) => [`${value} empleados`, name]} />
                    <Legend
                      verticalAlign="bottom"
                      height={48}
                      formatter={(value) => <span style={{ color: colorTexto, fontSize: '11.5px' }}>{value}</span>}
                    />
                  </PieChart>
                </ResponsiveContainer>
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
