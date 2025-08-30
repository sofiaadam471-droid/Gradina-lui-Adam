const express = require('express');
const session = require('express-session');
const bodyParser = require('body-parser');
const bcrypt = require('bcrypt');
const methodOverride = require('method-override');
const expressLayouts = require('express-ejs-layouts');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

// Configure view engine and static files
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));
app.use(expressLayouts);
app.set('layout', 'layout');
app.use(express.static(path.join(__dirname, 'public')));

app.use(bodyParser.urlencoded({ extended: false }));
app.use(methodOverride('_method'));

// Configure session
app.use(
  session({
    secret: 'gradina-lui-adam-secret',
    resave: false,
    saveUninitialized: false,
  })
);

// Helper functions to load and save JSON data
function loadData(file) {
  const filePath = path.join(__dirname, 'data', file);
  if (!fs.existsSync(filePath)) {
    return [];
  }
  const content = fs.readFileSync(filePath);
  try {
    return JSON.parse(content);
  } catch (err) {
    return [];
  }
}

function saveData(file, data) {
  const filePath = path.join(__dirname, 'data', file);
  const dir = path.dirname(filePath);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
  fs.writeFileSync(filePath, JSON.stringify(data, null, 2));
}

// Middleware to expose user and cart to all templates
app.use((req, res, next) => {
  res.locals.currentUser = req.session.user;
  res.locals.cart = req.session.cart || [];
  res.locals.cartCount = res.locals.cart.reduce((sum, item) => sum + item.quantity, 0);
  next();
});

// Initialize data on first run if missing
function ensureDataFiles() {
  const dataDir = path.join(__dirname, 'data');
  if (!fs.existsSync(dataDir)) fs.mkdirSync(dataDir);
  // Users file
  const usersPath = path.join(dataDir, 'users.json');
  if (!fs.existsSync(usersPath)) {
    const defaultPassword = bcrypt.hashSync('admin123', 10);
    const users = [
      {
        id: 1,
        username: 'admin',
        password: defaultPassword,
        isAdmin: true,
      },
    ];
    saveData('users.json', users);
  }
  // Products file
  const productsPath = path.join(dataDir, 'products.json');
  if (!fs.existsSync(productsPath)) {
    const products = [
      {
        id: 1,
        name: 'Morcovi bio',
        description: 'Morcovi proaspeți din grădină, crescuți organic.',
        price: 3.5,
      },
      {
        id: 2,
        name: 'Suc de roșii',
        description: 'Conservă artizanală de suc de roșii, fără conservanți.',
        price: 8.0,
      },
      {
        id: 3,
        name: 'Gem de prune',
        description: 'Gem de prune făcut acasă, fără zahăr adăugat.',
        price: 12.0,
      },
    ];
    saveData('products.json', products);
  }
  // Orders file
  const ordersPath = path.join(dataDir, 'orders.json');
  if (!fs.existsSync(ordersPath)) {
    saveData('orders.json', []);
  }
}

ensureDataFiles();

// Routes

// Home page
app.get('/', (req, res) => {
  res.render('index', { title: 'Acasă' });
});

// About page
app.get('/about', (req, res) => {
  res.render('about', { title: 'Despre noi' });
});

// Contact page
app.get('/contact', (req, res) => {
  res.render('contact', { title: 'Contact' });
});

// Products listing
app.get('/produse', (req, res) => {
  const products = loadData('products.json');
  res.render('products', { title: 'Produse', products });
});

// Add to cart
app.post('/cart/add/:id', (req, res) => {
  const productId = parseInt(req.params.id, 10);
  const products = loadData('products.json');
  const product = products.find((p) => p.id === productId);
  if (!product) {
    return res.redirect('/produse');
  }
  if (!req.session.cart) req.session.cart = [];
  const existing = req.session.cart.find((item) => item.id === productId);
  if (existing) {
    existing.quantity += 1;
  } else {
    req.session.cart.push({ id: productId, name: product.name, price: product.price, quantity: 1 });
  }
  res.redirect('/cart');
});

// View cart
app.get('/cart', (req, res) => {
  res.render('cart', { title: 'Coș' });
});

// Remove item from cart
app.post('/cart/remove/:id', (req, res) => {
  const productId = parseInt(req.params.id, 10);
  if (!req.session.cart) req.session.cart = [];
  req.session.cart = req.session.cart.filter((item) => item.id !== productId);
  res.redirect('/cart');
});

// Register
app.get('/register', (req, res) => {
  res.render('register', { title: 'Înregistrare', error: null });
});

app.post('/register', async (req, res) => {
  const { username, password } = req.body;
  const users = loadData('users.json');
  if (users.find((u) => u.username === username)) {
    return res.render('register', { title: 'Înregistrare', error: 'Utilizatorul există deja.' });
  }
  const hashed = await bcrypt.hash(password, 10);
  const newUser = { id: users.length + 1, username, password: hashed, isAdmin: false };
  users.push(newUser);
  saveData('users.json', users);
  req.session.user = { id: newUser.id, username: newUser.username, isAdmin: false };
  res.redirect('/');
});

// Login
app.get('/login', (req, res) => {
  res.render('login', { title: 'Autentificare', error: null });
});

app.post('/login', async (req, res) => {
  const { username, password } = req.body;
  const users = loadData('users.json');
  const user = users.find((u) => u.username === username);
  if (!user) {
    return res.render('login', { title: 'Autentificare', error: 'Utilizatorul nu există.' });
  }
  const match = await bcrypt.compare(password, user.password);
  if (!match) {
    return res.render('login', { title: 'Autentificare', error: 'Parolă incorectă.' });
  }
  req.session.user = { id: user.id, username: user.username, isAdmin: user.isAdmin };
  res.redirect('/');
});

// Logout
app.post('/logout', (req, res) => {
  req.session.destroy(() => {
    res.redirect('/');
  });
});

// Middleware to restrict admin routes
function requireAdmin(req, res, next) {
  if (!req.session.user || !req.session.user.isAdmin) {
    return res.redirect('/login');
  }
  next();
}

// Admin dashboard
app.get('/admin', requireAdmin, (req, res) => {
  const products = loadData('products.json');
  const orders = loadData('orders.json');
  res.render('admin', { title: 'Panou admin', products, orders });
});

// Add product (admin)
app.post('/admin/products/add', requireAdmin, (req, res) => {
  const { name, description, price } = req.body;
  const products = loadData('products.json');
  const newProduct = {
    id: products.length > 0 ? products[products.length - 1].id + 1 : 1,
    name,
    description,
    price: parseFloat(price),
  };
  products.push(newProduct);
  saveData('products.json', products);
  res.redirect('/admin');
});

// Delete product (admin)
app.post('/admin/products/delete/:id', requireAdmin, (req, res) => {
  const id = parseInt(req.params.id, 10);
  let products = loadData('products.json');
  products = products.filter((p) => p.id !== id);
  saveData('products.json', products);
  res.redirect('/admin');
});

// Checkout page
app.get('/checkout', (req, res) => {
  if (!req.session.user) return res.redirect('/login');
  res.render('checkout', { title: 'Plată' });
});

// Handle checkout
app.post('/checkout', (req, res) => {
  if (!req.session.user) return res.redirect('/login');
  const cart = req.session.cart || [];
  const orders = loadData('orders.json');
  const newOrder = {
    id: orders.length > 0 ? orders[orders.length - 1].id + 1 : 1,
    userId: req.session.user.id,
    items: cart,
    total: cart.reduce((sum, item) => sum + item.price * item.quantity, 0),
    date: new Date().toISOString(),
  };
  orders.push(newOrder);
  saveData('orders.json', orders);
  req.session.cart = [];
  res.render('checkout_success', { title: 'Comandă plasată', order: newOrder });
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});