import { Router } from "express";
import db from "../db.ts";

const router = Router();

router.get("/", (req, res) => {
  const categories = db.prepare("SELECT * FROM categories ORDER BY order_index ASC").all();
  res.json(categories);
});

router.post("/", (req, res) => {
  const { name, type, color, icon, parent_id } = req.body;
  const maxOrder = db.prepare("SELECT MAX(order_index) as max_order FROM categories WHERE parent_id IS ?").get(parent_id || null) as { max_order: number | null };
  const nextOrder = (maxOrder?.max_order ?? -1) + 1;
  
  const result = db.prepare("INSERT INTO categories (name, type, color, icon, parent_id, order_index) VALUES (?, ?, ?, ?, ?, ?)")
    .run(name, type, color, icon, parent_id || null, nextOrder);
  res.json({ id: result.lastInsertRowid });
});

router.put("/:id", (req, res) => {
  const { name, type, color, icon, parent_id } = req.body;
  db.prepare("UPDATE categories SET name = ?, type = ?, color = ?, icon = ?, parent_id = ? WHERE id = ?")
    .run(name, type, color, icon, parent_id || null, req.params.id);
  res.json({ success: true });
});

router.post("/reorder", (req, res) => {
  const { categories } = req.body;
  const update = db.prepare("UPDATE categories SET order_index = ? WHERE id = ?");
  db.transaction(() => {
    categories.forEach((cat: any, index: number) => {
      update.run(index, cat.id);
    });
  })();
  res.json({ success: true });
});

router.post("/:id/move", (req, res) => {
  const { parentId } = req.body;
  db.prepare("UPDATE categories SET parent_id = ? WHERE id = ?").run(parentId || null, req.params.id);
  res.json({ success: true });
});

router.delete("/:id", (req, res) => {
  db.prepare("DELETE FROM categories WHERE id = ?").run(req.params.id);
  res.json({ success: true });
});

export default router;
