import express from 'express';
import path from 'path';

// Instance of Express application
const app = express();

// Middleware for parsing JSON
app.use(express.json());
app.set('json spaces', 2);

// Serve the static files of the game (dist/)
app.use(express.static(path.join(import.meta.dirname, '..', '..', 'dist')));

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

app.listen(8080, () => {
  console.log('Server running on http://localhost:8080');
});
