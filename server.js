
const express = require("express");
const db = require("./database");

const app = express();

app.use(express.json());
app.use(express.static("public"));

app.get("/api/deliverables", (req, res) => {
    db.all("SELECT * FROM deliverables ORDER BY id DESC", [], (err, rows) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(rows);
    });
});

app.post("/api/deliverables", (req, res) => {
    const { client, project, title, due_date } = req.body;

    if (!client || !project || !title) {
        return res.status(400).json({ error: "Fill all required fields" });
    }

    db.run(
        "INSERT INTO deliverables (client, project, title, due_date) VALUES (?, ?, ?, ?)",
        [client, project, title, due_date],
        function(err) {
            if (err) return res.status(500).json({ error: err.message });
            res.status(201).json({ id: this.lastID, message: "Added successfully" });
        }
    );
});

app.put("/api/deliverables/:id", (req, res) => {
    const { status, feedback } = req.body;

    const allowed = ["Pending", "In Review", "Approved", "Rejected"];

    if (!allowed.includes(status)) {
        return res.status(400).json({ error: "Invalid status" });
    }

    db.run(
        "UPDATE deliverables SET status = ?, feedback = ? WHERE id = ?",
        [status, feedback || "", req.params.id],
        function(err) {
            if (err) return res.status(500).json({ error: err.message });
            if (!this.changes) return res.status(404).json({ error: "Not found" });
            res.json({ message: "Updated successfully" });
        }
    );
});

app.delete("/api/deliverables/:id", (req, res) => {
    db.run(
        "DELETE FROM deliverables WHERE id = ?",
        [req.params.id],
        function(err) {
            if (err) return res.status(500).json({ error: err.message });
            if (!this.changes) return res.status(404).json({ error: "Not found" });
            res.json({ message: "Deleted successfully" });
        }
    );
});

app.listen(3000, () => {
    console.log("Server running at http://localhost:3000");
});
