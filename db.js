const path = require('path');
const sqlite3 = require('sqlite3');

const DB_PATH = path.join(__dirname, 'data.db');
const db = new sqlite3.Database(DB_PATH);

const init = () => {
  db.serialize(() => {
    db.run(`
      CREATE TABLE IF NOT EXISTS students (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        nom TEXT,
        post_nom TEXT,
        prenom TEXT,
        naissance_place TEXT,
        naissance_date TEXT,
        sexe TEXT,
        matricule TEXT,
        section TEXT,
        promotion TEXT,
        adresse TEXT,
        photo TEXT,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
      )
    `);
  });
};

const insertStudent = (data, cb) => {
  const stmt = db.prepare(`INSERT INTO students (nom, post_nom, prenom, naissance_place, naissance_date, sexe, matricule, section, promotion, adresse, photo) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`);
  stmt.run([
    data.nom,
    data.post_nom,
    data.prenom,
    data.naissance_place,
    data.naissance_date,
    data.sexe,
    data.matricule,
    data.section,
    data.promotion,
    data.adresse,
    data.photo
  ], function(err) {
    stmt.finalize();
    cb(err, this ? this.lastID : null);
  });
};

const allStudents = (cb) => {
  db.all('SELECT * FROM students ORDER BY created_at DESC', cb);
};

module.exports = { init, insertStudent, allStudents };
