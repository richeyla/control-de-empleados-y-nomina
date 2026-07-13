const express = require('express');
const router = express.Router();
const { verificarToken, soloAdmin } = require('../middleware/auth.middleware');
const { generarNomina, listarNominas, verDetalleNomina, marcarPagada } = require('../controllers/nominas.controller');

router.use(verificarToken);

router.get('/', listarNominas);
router.get('/:id', verDetalleNomina);
router.post('/', generarNomina);
router.patch('/:id/pagar', soloAdmin, marcarPagada);

module.exports = router;