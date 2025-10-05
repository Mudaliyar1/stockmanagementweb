const express = require('express');
const mongoose = require('mongoose');
const path = require('path');
const dotenv = require('dotenv');
const session = require('express-session');
const flash = require('connect-flash');
const methodOverride = require('method-override');
const cookieParser = require('cookie-parser');
const { loadStyleSettings } = require('./middleware/style');
const expressLayouts = require('express-ejs-layouts');

// Load environment variables
dotenv.config({ path: './config/.env' });

// Initialize Express app
const app = express();

// Connect to MongoDB
mongoose.connect(process.env.MONGO_URI, {
  useNewUrlParser: true,
  useUnifiedTopology: true,
})
  .then(() => console.log('MongoDB Connected'))
  .catch(err => console.log('MongoDB Connection Error:', err));

// Set view engine
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// Set up express-ejs-layouts
app.use(expressLayouts);
app.set('layout', 'layouts/main');
app.set('layout extractScripts', true);
app.set('layout extractStyles', true);

// Middleware
app.use(express.urlencoded({ extended: false }));
app.use(express.json());
// Ensure method-override is properly configured for PUT and DELETE requests
app.use(methodOverride('_method'));

app.use(cookieParser());

// Session configuration
app.use(session({
  secret: process.env.SESSION_SECRET || 'secret',
  resave: false,
  saveUninitialized: false,
}));

// Flash messages
app.use(flash());

// Load style settings for all authenticated routes
app.use(loadStyleSettings);

// Global variables
app.use((req, res, next) => {
  res.locals.success_msg = req.flash('success_msg');
  res.locals.error_msg = req.flash('error_msg');
  res.locals.error = req.flash('error');
  res.locals.user = req.user || null;
  next();
});

// Static files
app.use(express.static(path.join(__dirname, 'public')));

// Routes
app.use('/', require('./routes/index'));
app.use('/auth', require('./routes/auth'));
app.use('/admin', require('./routes/admin'));
app.use('/category', require('./routes/category'));
app.use('/product', require('./routes/product'));
app.use('/stockout', require('./routes/stockout'));
app.use('/stockin', require('./routes/stockin'));
app.use('/history', require('./routes/history'));
app.use('/inventory', require('./routes/inventory'));
app.use('/style', require('./routes/style'));

// 404 Route
app.use((req, res) => {
  res.status(404).render('partials/404', {
    title: 'Page Not Found'
  });
});

// Start server
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));