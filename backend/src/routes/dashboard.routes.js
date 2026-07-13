const express = require('express');
const router = express.Router();
const { verificarToken } = require('../middleware/auth.middleware');
const { resumen } = require('../controllers/dashboard.controller');

router.get('/', verificarToken, resumen);

module.exports = router;