import express from 'express';
import mysql from 'mysql2';
import cors from 'cors';
import bodyParser from 'body-parser';

const app = express();
const port = 3000;

app.use(cors());
app.use(bodyParser.json());

const connection = mysql.createConnection({
  host: dpg-d329kq6mcj7s739dpubg-a,
  user: mohamad,
  password: NytLwpBlJReltyUikSC6geRFUxBo8eEJ,
  database: pm_3f5w
});

connection.connect(err => {
  if(err) {
    console.error('Database connection failed:', err.stack);
    return;
  }
  console.log('Connected to database.');
});

// GET all products
app.get('/products', (req, res) => {
    db.query('SELECT * FROM product', (err, results) => {
        if(err) return res.status(500).json({error: err});
        res.json(results);
    });
});

// PUT product
app.put('/products/:id', (req, res) => {
    const id = req.params.id;
    const { name, price, description, image, stock } = req.body;
    db.query('UPDATE product SET name=?, price=?, description=?, image=?, stock=? WHERE id=?',
        [name, price, description, image, stock, id],
        (err, results) => {
            if(err) return res.status(500).json({error: err});
            res.json({message: 'تم التعديل بنجاح'});
        });
});

// DELETE product
app.delete('/products/:id', (req, res) => {
    const id = req.params.id;
    db.query('DELETE FROM product WHERE id=?', [id], (err, results) => {
        if(err) return res.status(500).json({error: err});
        res.json({message: 'تم الحذف بنجاح'});
    });
});

// POST /api/orders — حفظ طلب جديد
app.post('/api/orders', (req, res) => {
  const { name, email, phone, area, total_price, items } = req.body;

  const sql = `INSERT INTO orders (name,email,phone,area,total_price,items,date,time)
               VALUES (?, ?, ?, ?, ?, ?, ?, ?)`;

  const itemsJson = JSON.stringify(items);

  const now = new Date();
  db.query(sql, [name, email, phone, area, total_price, itemsJson, now.toISOString().slice(0,10), now.toLocaleTimeString()],
    (err, result) => {
      if(err) return res.status(500).json({ error: err.message });
      res.json({ message: 'تم حفظ الطلب بنجاح', orderId: result.insertId });
  });
});

app.get('/api/orders', (req, res) => {
  db.query('SELECT * FROM orders', (err, results) => {
    if(err) return res.status(500).json({ error: err.message });
    res.json(results);
  });
});



// DELETE order
app.delete('/api/orders/:id', (req, res) => {  // <-- إضافة /
    const id = req.params.id;
    db.query('DELETE FROM orders WHERE id=?', [id], (err) => {
        if(err) return res.status(500).json({error: err.message});
        res.json({message: 'تم حذف الطلب'});
    });
});


app.get('/api/product/:id', (req, res) => {
  const id = req.params.id;
  db.query('SELECT * FROM product WHERE id = ?', [id], (err, results) => {
    if (err) return res.status(500).json({ error: err.message });
    if (results.length === 0) return res.status(404).json({ error: 'المنتج غير موجود' });
    res.json(results[0]);
  });
});


app.post('/products', (req, res) => {
  const { name, description, price, stock, image, img_1, img_2, video_link } = req.body;
  const sql = `INSERT INTO product (name, description, price, stock, image, img_1, img_2, video_link) 
               VALUES (?, ?, ?, ?, ?, ?, ?, ?)`;
  db.query(sql, [name, description, price, stock, image, img_1, img_2, video_link], (err, result) => {
    if(err) return res.status(500).json({ error: err.message });
    res.json({ message: 'تمت إضافة المنتج', id: result.insertId });
  });
});


// استقبال رسائل الاتصال
app.post('/api/contact', (req, res) => {
  const { name, email, message } = req.body;
  if (!name || !email || !message) {
    return res.status(400).json({ error: 'جميع الحقول مطلوبة' });
  }

  const sql = 'INSERT INTO contact_messages (name, email, message) VALUES (?, ?, ?)';
  db.query(sql, [name, email, message], (err, result) => {
    if (err) {
      console.error(err);
      return res.status(500).json({ error: 'خطأ في السيرفر' });
    }
    res.json({ success: true });
  });
});

// عرض جميع الرسائل
app.get('/api/contact-messages', (req, res) => {
  const sql = 'SELECT * FROM contact_messages ORDER BY created_at DESC';
  db.query(sql, (err, results) => {
    if (err) return res.status(500).json({ error: 'خطأ في السيرفر' });
    res.json(results);
  });
});


// DELETE رسالة محددة
app.delete('/api/contact-messages/:id', async (req, res) => {
  const id = req.params.id;

  // تأكد أن id رقم صحيح
  if (!id || isNaN(id)) return res.status(400).send('معرف غير صالح');

  const sql = 'DELETE FROM contact_messages WHERE id = ?';
  db.query(sql, [id], (err, result) => {
    if (err) {
      console.error('خطأ في قاعدة البيانات:', err);
      return res.status(500).send('خطأ في السيرفر');
    }
    if (result.affectedRows === 0) {
      return res.status(404).send('الرسالة غير موجودة');
    }
    res.json({ success: true });
  });
});





app.listen(port, () => console.log(`Server running on http://localhost:${port}`));



