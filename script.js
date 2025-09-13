import express from "express";
import mysql from "mysql2";
import cors from "cors";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
app.use(cors());
app.use(express.json());

// تقديم ملفات الواجهة من مجلد public
app.use(express.static(path.join(__dirname, "public")));

// اتصال بقاعدة البيانات
const db = mysql.createConnection({
  host: "localhost",
  user: "root",
  password: "",
  database: "pm",
  port: 3306
});

db.connect(err => {
  if (err) {
    console.error("Database connection error:", err);
    return;
  }
  console.log("Connected to MySQL");
});

// API لجلب المنتجات
app.get("/api/products", (req, res) => {
  db.query("SELECT * FROM product", (err, results) => {
    if (err) return res.status(500).json({ error: err });
    res.json(results);
  });
});

// تعديل منتج
app.put("/products/:id", (req, res) => {
  const id = req.params.id;
  const { name, price, description, image } = req.body;
  db.query(
    "UPDATE product SET name=?, price=?, description=?, image=? WHERE id=?",
    [name, price, description, image, id],
    (err) => {
      if (err) return res.status(500).json({ error: err });
      res.json({ message: "تم التعديل بنجاح" });
    }
  );
});

// حذف منتج
app.delete("/products/:id", (req, res) => {
  const id = req.params.id;
  db.query("DELETE FROM product WHERE id=?", [id], (err) => {
    if (err) return res.status(500).json({ error: err });
    res.json({ message: "تم الحذف بنجاح" });
  });
});

app.listen(3000, () =>
  console.log("Server running on http://localhost:3000")
);
