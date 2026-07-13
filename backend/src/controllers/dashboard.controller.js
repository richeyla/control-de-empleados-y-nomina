const pool = require('../config/db');

const resumen = async (req, res) => {
  try {
    const [[empleados]] = await pool.query(
      "SELECT COUNT(*) AS total FROM empleados WHERE estado = 'activo'"
    );

    const [[costoMensual]] = await pool.query(
      "SELECT COALESCE(SUM(salario_base), 0) AS total FROM empleados WHERE estado = 'activo'"
    );

    const [[ultimaNomina]] = await pool.query(
      `SELECT n.id, n.periodo_inicio, n.periodo_fin, n.estado, SUM(d.salario_neto) AS total_neto
       FROM nominas n
       LEFT JOIN nomina_detalles d ON d.nomina_id = n.id
       GROUP BY n.id
       ORDER BY n.periodo_inicio DESC
       LIMIT 1`
    );

    const [[nominasPendientes]] = await pool.query(
      "SELECT COUNT(*) AS total FROM nominas WHERE estado = 'borrador'"
    );

    const [costoPorMes] = await pool.query(
      `SELECT DATE_FORMAT(n.periodo_inicio, '%Y-%m') AS mes, COALESCE(SUM(d.salario_neto), 0) AS total
       FROM nominas n
       LEFT JOIN nomina_detalles d ON d.nomina_id = n.id
       WHERE n.periodo_inicio >= DATE_SUB(CURDATE(), INTERVAL 6 MONTH)
       GROUP BY mes
       ORDER BY mes ASC`
    );

    const [porDepartamento] = await pool.query(
      `SELECT departamento, COUNT(*) AS cantidad
       FROM empleados
       WHERE estado = 'activo'
       GROUP BY departamento
       ORDER BY cantidad DESC`
    );

    res.json({
      empleados_activos: empleados.total,
      costo_mensual: costoMensual.total,
      ultima_nomina: ultimaNomina || null,
      nominas_pendientes: nominasPendientes.total,
      costo_por_mes: costoPorMes,
      por_departamento: porDepartamento,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { resumen };
