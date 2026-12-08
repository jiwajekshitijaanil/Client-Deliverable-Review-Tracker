
const sqlite3 = require("sqlite3").verbose();

const db = new sqlite3.Database("./deliverables.db", (err) => {
    if (err) {
        console.log(err.message);
    } else {
        console.log("SQLite database connected!");
    }
});

db.run(`
    CREATE TABLE IF NOT EXISTS deliverables (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        client TEXT NOT NULL,
        project TEXT NOT NULL,
        title TEXT NOT NULL,
        due_date TEXT,
        status TEXT DEFAULT 'Pending',
        feedback TEXT DEFAULT ''
    )
`);

module.exports = db;
