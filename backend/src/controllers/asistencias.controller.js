const pool = require('../config/db');

const listarAsistencias = async (req, res) => {
  try {
    const { empleado_id, desde, hasta } = req.query;

    let sql = `SELECT a.*, e.nombre, e.apellido FROM asistencias a
               JOIN empleados e ON a.empleado_id = e.id WHERE 1=1`;
    const params = [];

    if (empleado_id) {
      sql += ' AND a.empleado_id = ?';
      params.push(empleado_id);
    }
    if (desde) {
      sql += ' AND a.fecha >= ?';
      params.push(desde);
    }
    if (hasta) {
      sql += ' AND a.fecha <= ?';
      params.push(hasta);
    }

    sql += ' ORDER BY a.fecha DESC';

    const [asistencias] = await pool.query(sql, params);
    res.json(asistencias);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const TIPOS_VALIDOS = ['presente', 'ausente', 'licencia', 'vacaciones'];

const registrarAsistencia = async (req, res) => {
  try {
    const { empleado_id, fecha, tipo, horas_extras, nota } = req.body;

    if (!empleado_id || !fecha) {
      return res.status(400).json({ message: 'Faltan campos requeridos' });
    }

    if (tipo && !TIPOS_VALIDOS.includes(tipo)) {
      return res.status(400).json({ message: `Tipo inválido. Debe ser uno de: ${TIPOS_VALIDOS.join(', ')}` });
    }

    await pool.query(
      `INSERT INTO asistencias (empleado_id, fecha, tipo, horas_extras, nota)
       VALUES (?, ?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE tipo = VALUES(tipo), horas_extras = VALUES(horas_extras), nota = VALUES(nota)`,
      [empleado_id, fecha, tipo || 'presente', horas_extras || 0, nota || null]
    );

    res.status(201).json({ message: 'Asistencia registrada' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { listarAsistencias, registrarAsistencia };