import express from 'express';
import axios from 'axios';
import path, { dirname } from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';

// Load specific env file based on NODE_ENV
const envFile = process.env.NODE_ENV === 'production'
  ? '.env.production'
  : '.env';

// Load environment variables
dotenv.config({ path: envFile });

// Get __dirname equivalent in ES modules
const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));  // Serve static files

// reCAPTCHA Secret Key
const SECRET_KEY = process.env.RECAPTCHA_SECRET_KEY;

// Validate Secret Key
if (!SECRET_KEY) {
  console.error('ERROR: RECAPTCHA_SECRET_KEY not found in environment variables');
  process.exit(1);
}

// Route to serve homepage
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// API endpoint to get site key (safe to expose)
app.get('/api/config', (req, res) => {
  res.json({
    siteKey: process.env.RECAPTCHA_SITE_KEY,
  })
});

// API endpoint for reCAPTCHA verification
app.post('/api/verify', async (req, res) => {
  const { name, email, message, recaptcha } = req.body;

  try {
    const response = await axios.post(
      `https://www.google.com/recaptcha/api/siteverify`,
      null,
      {
        params: {
          secret: SECRET_KEY,
          response: recaptcha,
        }
      }
    );

    if (response.data.success) {
      console.log('Form Data:', { name, email, message });

      res.json({
        success: true,
        message: 'Form submitted successfully'
      });
    } else {
      res.json({
        success: false,
        message: 'reCAPTCHA verification failed'
      });
    }
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});