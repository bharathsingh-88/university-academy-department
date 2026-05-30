const sqlite3 = require('sqlite3').verbose();
const db = new sqlite3.Database('bca_department.db');

db.serialize(() => {
    db.all("SELECT name FROM sqlite_master WHERE type='table'", (err, tables) => {
        if (err) console.error(err);
        else console.log('Tables:', tables.map(t => t.name));
    });

    db.all("PRAGMA table_info(educational_docs)", (err, columns) => {
        if (err) console.error(err);
        else console.log('educational_docs columns:', columns.map(c => c.name));
    });
});

db.close();
