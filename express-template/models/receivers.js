const db = require('../db');

function buscarRecebedorPorId(id) {
  return new Promise((resolve, reject) => {
    db.get('SELECT * FROM receivers WHERE id = ?', [id], (err, row) => {
      if (err) return reject(err);
      resolve(row || null);
    });
  });
}

function buscarRecebedorComHistorico(id) {
  return new Promise((resolve, reject) => {
    db.get('SELECT * FROM receivers WHERE id = ?', [id], (err, rec) => {
      if (err) return reject(err);
      if (!rec) return resolve(null);

      db.all('SELECT * FROM operations WHERE receiver_id = ? ORDER BY created_at DESC', [id], (err2, ops) => {
        if (err2) return reject(err2);
        // devolve recebedor com histórico de operations
        resolve(Object.assign({}, rec, { operations: ops || [] }));
      });
    });
  });
}

module.exports = {
  buscarRecebedorPorId,
  buscarRecebedorComHistorico,
};
