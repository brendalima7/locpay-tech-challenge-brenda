const express = require('express');
const router = express.Router();
const receiversModel = require('../models/receivers');

// GET /receivers/:id -> retorna recebedor com histórico
router.get('/:id', async (req, res) => {
  try {
    const id = req.params.id;
    const rec = await receiversModel.buscarRecebedorComHistorico(id);
    if (!rec) return res.status(404).json({ error: 'Recebedor não encontrado' });
    res.json(rec);
  } catch (err) {
    res.status(500).json({ error: err.message || 'Erro ao buscar recebedor' });
  }
});

module.exports = router;
