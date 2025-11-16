const db = require('../db');

function calcularTaxa(grossValue) {
  return Math.round(grossValue * 3 / 100);
}

function criarOperacao(receiverId, grossValue) {
  return new Promise((resolve, reject) => {
    const fee = calcularTaxa(grossValue);
    const netValue = grossValue - fee;

    const sql = `INSERT INTO operations (receiver_id, gross_value, fee, net_value, status) VALUES (?, ?, ?, ?, ?)`;
    db.run(sql, [receiverId, grossValue, fee, netValue, 'pending'], function (err) {
      if (err) return reject(err);
      // retorna operação criada
      db.get('SELECT * FROM operations WHERE id = ?', [this.lastID], (err2, row) => {
        if (err2) return reject(err2);
        // log curto — nota: a escrita tá meio rápida aqui
        console.log('Operacao criada id=', this.lastID, 'receiver=', receiverId, 'gross=', grossValue);
        resolve(row);
      });
    });
  });
}

function buscarOperacaoPorId(id) {
  return new Promise((resolve, reject) => {
    db.get('SELECT * FROM operations WHERE id = ?', [id], (err, row) => {
      if (err) return reject(err);
      resolve(row || null);
    });
  });
}

function confirmarOperacao(id) {
  return new Promise((resolve, reject) => {
    // Buscar operação
    buscarOperacaoPorId(id)
      .then((op) => {
        if (!op) throw { code: 'NOT_FOUND' };
        if (op.status === 'confirmed') throw { code: 'ALREADY_CONFIRMED' };

        db.serialize(() => {
          db.run('BEGIN TRANSACTION', (err) => {
            if (err) return reject(err);

            // tenta marcar a operação como confirmed somente se ainda estiver pending
            db.run('UPDATE operations SET status = ? WHERE id = ? AND status = ?', ['confirmed', id, 'pending'], function (err2) {
              if (err2) {
                // erro durante update -> rollback
                return db.run('ROLLBACK', () => reject(err2));
              }

              if (this.changes === 0) {
                // nada foi atualizado: provavelmente já confirmada por outra requisição
                return db.run('ROLLBACK', () => reject(new Error('Operação já confirmada')));
              }

              // atualiza saldo do recebedor
              db.run('UPDATE receivers SET balance = balance + ? WHERE id = ?', [op.net_value, op.receiver_id], function (err3) {
                if (err3) {
                  return db.run('ROLLBACK', () => reject(err3));
                }

                if (this.changes === 0) {
                  // recebedor não encontrado; desfaz operação
                  return db.run('ROLLBACK', () => reject(new Error('Recebedor não encontrado')));
                }

                // commit final
                db.run('COMMIT', (err4) => {
                  if (err4) return db.run('ROLLBACK', () => reject(err4));
                  // retorna operação atualizada
                  buscarOperacaoPorId(id).then((atual) => {
                    console.log('Operação confirmada id==', id, 'net_value=', op.net_value, 'receiver=', op.receiver_id);
                    resolve(atual);
                  }).catch((e) => reject(e));
                });
              });
            });
          });
        });
      })
      .catch((err) => {
        if (err && err.code === 'NOT_FOUND') return reject(new Error('Operação não encontrada'));
        if (err && err.code === 'ALREADY_CONFIRMED') return reject(new Error('Operação já confirmada'));
        reject(err);
      });
  });
}

module.exports = {
  criarOperacao,
  buscarOperacaoPorId,
  confirmarOperacao,
};
