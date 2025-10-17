const express = require("express");
const fs = require("fs");
const path = require("path");

const app = express();
app.use(express.json());

const DATA_FILE = path.join(__dirname, "products.json");

function readProducts() {
  try {
    if (!fs.existsSync(DATA_FILE)) {
      fs.writeFileSync(DATA_FILE, "[]");
    }
    const data = fs.readFileSync(DATA_FILE, "utf8");
    return JSON.parse(data || "[]");
  } catch (err) {
    console.error("Error reading products.json:", err);
    return [];
  }
}


function writeProducts(products) {
  try {
    fs.writeFileSync(DATA_FILE, JSON.stringify(products, null, 2));
  } catch (err) {
    console.error("Error writing products.json:", err);
  }
}



app.get("/products", (req, res) => {
  const products = readProducts();
  res.json(products);
});



app.get("/products/instock", (req, res) => {
  const products = readProducts().filter(p => p.inStock === true);
  res.json(products);
});



app.post("/products", (req, res) => {
  const { name, price, inStock } = req.body;

  if (!name || typeof price !== "number" || typeof inStock !== "boolean") {
    return res.status(400).json({ error: "Invalid product data." });
  }

  const products = readProducts();
  const newId = products.length ? Math.max(...products.map(p => p.id)) + 1 : 1;
  const newProduct = { id: newId, name, price, inStock };

  products.push(newProduct);
  writeProducts(products);

  res.status(201).json(newProduct);
});



app.put("/products/:id", (req, res) => {
  const productId = parseInt(req.params.id);
  const { name, price, inStock } = req.body;

  const products = readProducts();
  const index = products.findIndex(p => p.id === productId);

  if (index === -1) {
    return res.status(404).json({ error: "Product not found." });
  }

  const existing = products[index];
  products[index] = {
    ...existing,
    name: name !== undefined ? name : existing.name,
    price: price !== undefined ? price : existing.price,
    inStock: inStock !== undefined ? inStock : existing.inStock
  };

  writeProducts(products);
  res.json(products[index]);
});



app.delete("/products/:id", (req, res) => {
  const productId = parseInt(req.params.id);
  const products = readProducts();
  const filtered = products.filter(p => p.id !== productId);

  if (filtered.length === products.length) {
    return res.status(404).json({ error: "Product not found." });
  }

  writeProducts(filtered);
  res.json({ message: "Product deleted successfully." });
});


const PORT = 3000;
app.listen(PORT, () => console.log(`🚀 Server running on http://localhost:${PORT}`));
