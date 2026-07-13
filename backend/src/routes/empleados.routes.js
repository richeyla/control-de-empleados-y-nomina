const express = require('express');
const router = express.Router();
const { verificarToken } = require('../middleware/auth.middleware');
const { listarEmpleados, crearEmpleado, actualizarEmpleado, cambiarEstado } = require('../controllers/empleados.controller');

router.use(verificarToken);

router.get('/', listarEmpleados);
router.post('/', crearEmpleado);
router.put('/:id', actualizarEmpleado);
router.patch('/:id/estado', cambiarEstado);

module.exports = router;