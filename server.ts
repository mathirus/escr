import express from "express";
import { createServer as createViteServer } from "vite";
import Database from "better-sqlite3";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const db = new Database("notary.db");

// Initialize DB
db.exec(`
  CREATE TABLE IF NOT EXISTS cases (
    id TEXT PRIMARY KEY,
    title TEXT,
    jurisdiction TEXT,
    status TEXT,
    data TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
  )
`);

async function startServer() {
  const app = express();
  app.use(express.json());
  const PORT = 3000;

  // API Routes
  app.get("/api/cases", (req, res) => {
    const rows = db.prepare("SELECT * FROM cases ORDER BY updated_at DESC").all();
    res.json(rows.map((row: any) => ({
      ...row,
      data: JSON.parse(row.data)
    })));
  });

  app.get("/api/cases/:id", (req, res) => {
    const row: any = db.prepare("SELECT * FROM cases WHERE id = ?").get(req.params.id);
    if (row) {
      res.json({ ...row, data: JSON.parse(row.data) });
    } else {
      res.status(404).json({ error: "Case not found" });
    }
  });

  app.post("/api/cases", (req, res) => {
    const { id, title, jurisdiction, status, data } = req.body;
    const stmt = db.prepare(`
      INSERT INTO cases (id, title, jurisdiction, status, data)
      VALUES (?, ?, ?, ?, ?)
    `);
    stmt.run(id, title, jurisdiction, status, JSON.stringify(data));
    res.status(201).json({ id });
  });

  app.put("/api/cases/:id", (req, res) => {
    const { title, jurisdiction, status, data } = req.body;
    const stmt = db.prepare(`
      UPDATE cases 
      SET title = ?, jurisdiction = ?, status = ?, data = ?, updated_at = CURRENT_TIMESTAMP
      WHERE id = ?
    `);
    stmt.run(title, jurisdiction, status, JSON.stringify(data), req.params.id);
    res.json({ success: true });
  });

  app.delete("/api/cases/:id", (req, res) => {
    const { id } = req.params;
    console.log(`Attempting to delete case: ${id}`);
    try {
      const result = db.prepare("DELETE FROM cases WHERE id = ?").run(id);
      console.log(`Delete result for ${id}:`, result);
      
      if (result.changes > 0) {
        res.json({ success: true, message: "Case deleted successfully" });
      } else {
        console.warn(`No case found with ID: ${id}`);
        res.status(404).json({ error: "Case not found" });
      }
    } catch (error) {
      console.error(`Database error deleting case ${id}:`, error);
      res.status(500).json({ error: "Internal server error during deletion" });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.join(__dirname, "dist")));
    app.get("*", (req, res) => {
      res.sendFile(path.join(__dirname, "dist", "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
