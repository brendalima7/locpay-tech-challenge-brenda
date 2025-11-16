const path = require('path');
const sqlite3 = require('sqlite3').verbose();

const dbPath = path.join(__dirname, 'dev.sqlite3');
const db = new sqlite3.Database(dbPath);

// Cria tabelas e semente inicial (comentários curtos, informais)
function criarTabelas() {
  db.serialize(() => {
    db.run(`
      CREATE TABLE IF NOT EXISTS receivers (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        balance INTEGER NOT NULL DEFAULT 0,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
      );
    `);

    db.run(`
      CREATE TABLE IF NOT EXISTS operations (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        receiver_id INTEGER NOT NULL,
        gross_value INTEGER NOT NULL,
        fee INTEGER NOT NULL,
        net_value INTEGER NOT NULL,
        status TEXT NOT NULL DEFAULT 'pending',
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (receiver_id) REFERENCES receivers(id)
      );
    `);

    db.run(`CREATE INDEX IF NOT EXISTS idx_operations_receiver_id ON operations(receiver_id);`);

    // seed simples: cria 2 recebedores se não houver nenhum
    db.get('SELECT COUNT(*) as c FROM receivers', (err, row) => {
      if (err) return; // não bloqueia execução
      if (row && row.c === 0) {
        db.run("INSERT INTO receivers (name, balance) VALUES (?, ?)", ['João Silva', 0]);
        db.run("INSERT INTO receivers (name, balance) VALUES (?, ?)", ['Maria Souza', 0]);
      }
    });
  });
}

criarTabelas();

module.exports = db;
