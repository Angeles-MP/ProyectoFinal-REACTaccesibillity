const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');

/**
 * Local Shoe Store REST API
 * Base origin: https://github.com/Mercyaksss/shoe-store-api
 * Extended with persistent JSON storage and full CRUD for shoes, categories, and customers.
 */
const app = express();
const PORT = process.env.PORT || 3001;
const DB_PATH = path.join(__dirname, 'data', 'db.json');

app.use(cors());
app.use(express.json());

function readDb() {
  const raw = fs.readFileSync(DB_PATH, 'utf-8');
  return JSON.parse(raw);
}

function writeDb(data) {
  fs.writeFileSync(DB_PATH, JSON.stringify(data, null, 2), 'utf-8');
}

function slugify(text) {
  return String(text || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

// ==========================================
// SHOES / PRODUCTOS ENDPOINTS (/api/shoes)
// ==========================================

// GET all shoes (supports ?q=, ?brand=, ?category=, ?gender=, ?minPrice=, ?maxPrice=)
app.get('/api/shoes', (req, res) => {
  const { q, brand, category, gender, minPrice, maxPrice } = req.query;
  const db = readDb();
  let filteredShoes = [...(db.shoes || [])];

  if (q) {
    const term = String(q).trim().toLowerCase();
    filteredShoes = filteredShoes.filter(
      (shoe) =>
        (shoe.name || '').toLowerCase().includes(term) ||
        (shoe.brand || '').toLowerCase().includes(term) ||
        (shoe.description || '').toLowerCase().includes(term)
    );
  }

  if (brand) {
    filteredShoes = filteredShoes.filter(
      (shoe) => (shoe.brand || '').toLowerCase() === String(brand).toLowerCase()
    );
  }

  if (category) {
    filteredShoes = filteredShoes.filter(
      (shoe) => (shoe.category || '').toLowerCase() === String(category).toLowerCase()
    );
  }

  if (gender) {
    filteredShoes = filteredShoes.filter(
      (shoe) =>
        (shoe.gender || '').toLowerCase() === String(gender).toLowerCase() ||
        (shoe.gender || '').toLowerCase() === 'unisex'
    );
  }

  if (minPrice) {
    filteredShoes = filteredShoes.filter((shoe) => Number(shoe.price) >= parseFloat(minPrice));
  }

  if (maxPrice) {
    filteredShoes = filteredShoes.filter((shoe) => Number(shoe.price) <= parseFloat(maxPrice));
  }

  res.json(filteredShoes);
});

// GET single shoe by ID
app.get('/api/shoes/:id', (req, res) => {
  const db = readDb();
  const shoe = (db.shoes || []).find((s) => String(s.id) === String(req.params.id));

  if (!shoe) {
    return res.status(404).json({ message: 'Zapato no encontrado en la API.' });
  }

  res.json(shoe);
});

// POST create a new shoe
app.post('/api/shoes', (req, res) => {
  const db = readDb();
  const { name, brand, price, category, gender, stock, sizes, colors, image, alt, description, destacado } =
    req.body || {};

  if (!name || !brand || price === undefined || !category) {
    return res.status(400).json({ message: 'Faltan campos obligatorios: name, brand, price, category.' });
  }

  const maxId = (db.shoes || []).reduce((max, s) => {
    const num = Number(s.id);
    return !Number.isNaN(num) && num > max ? num : max;
  }, 0);

  const newShoe = {
    id: maxId + 1,
    name: String(name).trim(),
    brand: String(brand).trim(),
    price: Number(price),
    category: String(category).trim(),
    gender: gender ? String(gender).trim() : 'unisex',
    stock: stock !== undefined ? Number(stock) : 10,
    sizes: Array.isArray(sizes) ? sizes : [36, 37, 38, 39, 40],
    colors: Array.isArray(colors) ? colors : ['black'],
    image: image || 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=800',
    alt: alt || `${name} - ${brand}`,
    description: description || '',
    destacado: Boolean(destacado),
  };

  db.shoes.push(newShoe);
  writeDb(db);
  res.status(201).json(newShoe);
});

// PUT update a shoe by ID
app.put('/api/shoes/:id', (req, res) => {
  const db = readDb();
  const index = (db.shoes || []).findIndex((s) => String(s.id) === String(req.params.id));

  if (index === -1) {
    return res.status(404).json({ message: 'Zapato no encontrado para actualizar.' });
  }

  const existing = db.shoes[index];
  const body = req.body || {};

  const updatedShoe = {
    ...existing,
    ...body,
    id: existing.id,
    price: body.price !== undefined ? Number(body.price) : existing.price,
    stock: body.stock !== undefined ? Number(body.stock) : existing.stock,
  };

  db.shoes[index] = updatedShoe;
  writeDb(db);
  res.json(updatedShoe);
});

// DELETE a shoe by ID
app.delete('/api/shoes/:id', (req, res) => {
  const db = readDb();
  const index = (db.shoes || []).findIndex((s) => String(s.id) === String(req.params.id));

  if (index === -1) {
    return res.status(404).json({ message: 'Zapato no encontrado para eliminar.' });
  }

  const [deleted] = db.shoes.splice(index, 1);
  writeDb(db);
  res.json({ message: 'Zapato eliminado correctamente.', shoe: deleted });
});

// GET all brands
app.get('/api/brands', (req, res) => {
  const db = readDb();
  const brands = [...new Set((db.shoes || []).map((shoe) => shoe.brand))];
  res.json(brands);
});

// ==========================================
// CATEGORIES ENDPOINTS (/api/categories)
// ==========================================

app.get('/api/categories', (req, res) => {
  const db = readDb();
  res.json(db.categories || []);
});

app.get('/api/categories/:id', (req, res) => {
  const db = readDb();
  const category = (db.categories || []).find((c) => String(c.id) === String(req.params.id));
  if (!category) {
    return res.status(404).json({ message: 'Categoría no encontrada.' });
  }
  res.json(category);
});

app.post('/api/categories', (req, res) => {
  const db = readDb();
  const { name, description } = req.body || {};

  if (!name || String(name).trim().length < 2) {
    return res.status(400).json({ message: 'El nombre de la categoría es obligatorio.' });
  }

  let baseId = slugify(name) || `cat-${Date.now()}`;
  let uniqueId = baseId;
  let counter = 1;
  while ((db.categories || []).some((c) => String(c.id) === uniqueId)) {
    uniqueId = `${baseId}-${counter++}`;
  }

  const newCategory = {
    id: uniqueId,
    name: String(name).trim(),
    description: description ? String(description).trim() : '',
  };

  db.categories.push(newCategory);
  writeDb(db);
  res.status(201).json(newCategory);
});

app.put('/api/categories/:id', (req, res) => {
  const db = readDb();
  const index = (db.categories || []).findIndex((c) => String(c.id) === String(req.params.id));
  if (index === -1) {
    return res.status(404).json({ message: 'Categoría no encontrada para actualizar.' });
  }

  const existing = db.categories[index];
  const { name, description } = req.body || {};
  const updated = {
    ...existing,
    name: name !== undefined ? String(name).trim() : existing.name,
    description: description !== undefined ? String(description).trim() : existing.description,
  };

  db.categories[index] = updated;
  writeDb(db);
  res.json(updated);
});

app.delete('/api/categories/:id', (req, res) => {
  const db = readDb();
  const index = (db.categories || []).findIndex((c) => String(c.id) === String(req.params.id));
  if (index === -1) {
    return res.status(404).json({ message: 'Categoría no encontrada para eliminar.' });
  }

  const [deleted] = db.categories.splice(index, 1);
  writeDb(db);
  res.json({ message: 'Categoría eliminada correctamente.', category: deleted });
});

// ==========================================
// CUSTOMERS ENDPOINT (/api/clientes)
// ==========================================

app.get('/api/clientes', (req, res) => {
  const db = readDb();
  res.json(db.clientes || []);
});

app.post('/api/clientes', (req, res) => {
  const db = readDb();
  const cliente = {
    id: Date.now(),
    ...(req.body || {}),
    fechaRegistro: new Date().toISOString(),
  };
  db.clientes = db.clientes || [];
  db.clientes.push(cliente);
  writeDb(db);
  res.status(201).json(cliente);
});

app.listen(PORT, () => {
  console.log(`Shoe Store API (Mercyaksss/shoe-store-api + CRUD) running on http://localhost:${PORT}`);
});

