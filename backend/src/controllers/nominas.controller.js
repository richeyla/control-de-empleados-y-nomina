const pool = require('../config/db');
const { calcularNominaEmpleado } = require('../utils/calculos');

const generarNomina = async (req, res) => {
  const conn = await pool.getConnection();
  try {
    const { periodo_inicio, periodo_fin, tipo } = req.body;

    if (!periodo_inicio || !periodo_fin || !tipo) {
      return res.status(400).json({ message: 'Faltan campos requeridos' });
    }

    const [empleados] = await conn.query("SELECT * FROM empleados WHERE estado = 'activo'");
    if (empleados.length === 0) {
      return res.status(400).json({ message: 'No hay empleados activos' });
    }

    await conn.beginTransaction();

    const [nomina] = await conn.query(
      'INSERT INTO nominas (periodo_inicio, periodo_fin, tipo) VALUES (?, ?, ?)',
      [periodo_inicio, periodo_fin, tipo]
    );
    const nominaId = nomina.insertId;

    for (const emp of empleados) {
      // Si es quincenal, el bruto es la mitad del salario mensual
      const salarioBruto = tipo === 'quincenal' ? emp.salario_base / 2 : Number(emp.salario_base);

      const { afp, sfs, isr, salarioNeto } = calcularNominaEmpleado(salarioBruto);

      await conn.query(
        `INSERT INTO nomina_detalles
         (nomina_id, empleado_id, salario_bruto, afp, sfs, isr, salario_neto)
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [nominaId, emp.id, salarioBruto.toFixed(2), afp, sfs, isr, salarioNeto]
      );
    }

    await conn.commit();
    res.status(201).json({ message: 'Nómina generada', id: nominaId });
  } catch (error) {
    await conn.rollback();
    res.status(500).json({ message: error.message });
  } finally {
    conn.release();
  }
};

const listarNominas = async (req, res) => {
  try {
    const [nominas] = await pool.query(
      `SELECT n.*, COUNT(d.id) AS total_empleados, SUM(d.salario_neto) AS total_neto
       FROM nominas n
       LEFT JOIN nomina_detalles d ON d.nomina_id = n.id
       GROUP BY n.id
       ORDER BY n.periodo_inicio DESC`
    );
    res.json(nominas);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const verDetalleNomina = async (req, res) => {
  try {
    const { id } = req.params;

    const [nominas] = await pool.query('SELECT * FROM nominas WHERE id = ?', [id]);
    if (nominas.length === 0) {
      return res.status(404).json({ message: 'Nómina no encontrada' });
    }

    const [detalles] = await pool.query(
      `SELECT d.*, e.nombre, e.apellido, e.cedula, e.puesto, e.departamento
       FROM nomina_detalles d
       JOIN empleados e ON d.empleado_id = e.id
       WHERE d.nomina_id = ?
       ORDER BY e.nombre`,
      [id]
    );

    res.json({ ...nominas[0], detalles });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const marcarPagada = async (req, res) => {
  try {
    const { id } = req.params;

    const [result] = await pool.query(
      "UPDATE nominas SET estado = 'pagada' WHERE id = ? AND estado = 'borrador'",
      [id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'Nómina no encontrada o ya está pagada' });
    }

    res.json({ message: 'Nómina marcada como pagada' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { generarNomina, listarNominas, verDetalleNomina, marcarPagada };