const pool = require('../config/db');

const listarEmpleados = async (req, res) => {
  try {
    const [empleados] = await pool.query('SELECT * FROM empleados ORDER BY nombre');
    res.json(empleados);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const crearEmpleado = async (req, res) => {
  try {
    const { cedula, nombre, apellido, email, telefono, puesto, departamento, salario_base, fecha_ingreso } = req.body;

    if (!cedula || !nombre || !apellido || !puesto || !departamento || !salario_base || !fecha_ingreso) {
      return res.status(400).json({ message: 'Faltan campos requeridos' });
    }

    const [existe] = await pool.query('SELECT id FROM empleados WHERE cedula = ?', [cedula]);
    if (existe.length > 0) {
      return res.status(400).json({ message: 'Ya existe un empleado con esa cédula' });
    }

    const [result] = await pool.query(
      `INSERT INTO empleados (cedula, nombre, apellido, email, telefono, puesto, departamento, salario_base, fecha_ingreso)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [cedula, nombre, apellido, email || null, telefono || null, puesto, departamento, salario_base, fecha_ingreso]
    );

    res.status(201).json({ message: 'Empleado creado', id: result.insertId });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const actualizarEmpleado = async (req, res) => {
  try {
    const { id } = req.params;
    const { cedula, nombre, apellido, email, telefono, puesto, departamento, salario_base, fecha_ingreso } = req.body;

    const [existe] = await pool.query('SELECT id FROM empleados WHERE id = ?', [id]);
    if (existe.length === 0) {
      return res.status(404).json({ message: 'Empleado no encontrado' });
    }

    await pool.query(
      `UPDATE empleados SET cedula = ?, nombre = ?, apellido = ?, email = ?, telefono = ?,
       puesto = ?, departamento = ?, salario_base = ?, fecha_ingreso = ? WHERE id = ?`,
      [cedula, nombre, apellido, email || null, telefono || null, puesto, departamento, salario_base, fecha_ingreso, id]
    );

    res.json({ message: 'Empleado actualizado' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const cambiarEstado = async (req, res) => {
  try {
    const { id } = req.params;
    const { estado } = req.body;

    if (!['activo', 'inactivo'].includes(estado)) {
      return res.status(400).json({ message: 'Estado inválido' });
    }

    const [result] = await pool.query('UPDATE empleados SET estado = ? WHERE id = ?', [estado, id]);
    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'Empleado no encontrado' });
    }

    res.json({ message: `Empleado marcado como ${estado}` });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { listarEmpleados, crearEmpleado, actualizarEmpleado, cambiarEstado };