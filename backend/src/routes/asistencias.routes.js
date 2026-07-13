const express = require('express');
const router = express.Router();
const { verificarToken } = require('../middleware/auth.middleware');
const { listarAsistencias, registrarAsistencia } = require('../controllers/asistencias.controller');

router.use(verificarToken);

router.get('/', listarAsistencias);
router.post('/', registrarAsistencia);

module.exports = router;