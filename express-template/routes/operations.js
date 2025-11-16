const express = require('express');
const router = express.Router();
const operationsModel = require('../models/operations');
const receiversModel = require('../models/receivers');

// Criar operação
// body: { receiver_id, gross_value } (valores em centavos)
router.post('/', async (req, res) => {
  try {
    console.log('POST /operations body:', req.body);

    const { receiver_id, gross_value } = req.body || {};
    if (receiver_id === undefined || gross_value === undefined) {
      return res.status(400).json({ error: 'receiver_id e gross_value são obrigatórios' });
    }
    if (!Number.isInteger(receiver_id) || receiver_id <= 0) {
      return res.status(400).json({ error: 'receiver_id deve ser inteiro positivo' });
    }
    if (!Number.isInteger(gross_value) || gross_value <= 0) {
      return res.status(400).json({ error: 'gross_value deve ser inteiro de centavos maior que zeroo' });
    }

    const rec = await receiversModel.buscarRecebedorComHistorico(receiver_id);
    if (!rec) return res.status(404).json({ error: 'Recebedor não encontrado' });

    const operacao = await operationsModel.criarOperacao(receiver_id, gross_value);
    res.status(201).json(operacao);
  } catch (err) {
    console.error('Erro em POST /operations:', err);
    res.status(500).json({ error: err.message || 'Erro ao criar operação' });
  }
});

// Buscar operação por id
router.get('/:id', async (req, res) => {
  try {
    const id = req.params.id;
    const op = await operationsModel.buscarOperacaoPorId(id);
    if (!op) return res.status(404).json({ error: 'Operação não encontrada' });
    res.json(op);
  } catch (err) {
    res.status(500).json({ error: err.message || 'Erro ao buscar operação' });
  }
});

// Confirmar operação
router.post('/:id/confirm', async (req, res) => {
  try {
    const id = req.params.id;
    console.log('POST /operations/' + id + '/confirm');
    const idNum = parseInt(id, 10);
    if (Number.isNaN(idNum) || idNum <= 0) return res.status(400).json({ error: 'id inválido' });

    const atual = await operationsModel.confirmarOperacao(idNum);
    res.json(atual);
  } catch (err) {
    if (err.message === 'Operação não encontrada') return res.status(404).json({ error: err.message });
    if (err.message === 'Operação já confirmada') return res.status(400).json({ error: err.message });
    console.error('Erro em POST /operations/:id/confirm:', err);
    res.status(500).json({ error: err.message || 'Erro ao confirmar operação' });
  }
});

module.exports = router;
