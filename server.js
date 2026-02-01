const express = require('express');
const path = require('path');
const fs = require('fs');
const multer = require('multer');
const db = require('./db');

// Load environment variables from .env
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;

db.init();

// Twilio integration removed: submissions are stored locally without WhatsApp forwarding.

// Create uploads directory if it doesn't exist
const uploadsDir = path.join(__dirname, 'public', 'uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

// Configure multer for file uploads
const upload = multer({
  storage: multer.diskStorage({
    destination: (req, file, cb) => cb(null, uploadsDir),
    filename: (req, file, cb) => {
      const ext = path.extname(file.originalname);
      const name = Date.now() + '-' + Math.round(Math.random() * 1E9) + ext;
      cb(null, name);
    }
  }),
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith('image/')) {
      cb(null, true);
    } else {
      cb(new Error('Only image files allowed'), false);
    }
  }
});

// Middleware
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ limit: '50mb', extended: true }));
app.use(express.static(path.join(__dirname, 'public')));

// Basic auth middleware for /admin
const checkBasicAuth = (req, res, next) => {
  const auth = req.headers['authorization'];
  if (!auth) return res.status(401).set('WWW-Authenticate', 'Basic realm="Admin"').send('Authentication required');
  const parts = auth.split(' ');
  if (parts.length !== 2 || parts[0] !== 'Basic') return res.status(400).send('Bad auth');
  const creds = Buffer.from(parts[1], 'base64').toString();
  const [user, pass] = creds.split(':');
  const ADMIN_USER = process.env.ADMIN_USER || 'admin';
  const ADMIN_PASS = process.env.ADMIN_PASS || 'password';
  if (user === ADMIN_USER && pass === ADMIN_PASS) return next();
  return res.status(403).send('Forbidden');
};

// API endpoint to check Twilio configuration
app.get('/api/config', (req, res) => {
  res.json({ twilioConfigured: false });
});

app.post('/submit', upload.single('photo'), async (req, res) => {
  if (!req.file) {
    return res.status(400).json({ ok: false, error: 'Photo is required' });
  }

  const photoUrl = `/uploads/${req.file.filename}`;
  const photoPath = req.file.path;

  const payload = {
    nom: req.body.nom || '',
    post_nom: req.body.post_nom || '',
    prenom: req.body.prenom || '',
    naissance_place: req.body.naissance_place || '',
    naissance_date: req.body.naissance_date || '',
    sexe: req.body.sexe || '',
    matricule: req.body.matricule || '',
    section: req.body.section || '',
    promotion: req.body.promotion || '',
    adresse: req.body.adresse || '',
    photo: photoUrl
  };

  db.insertStudent(payload, async (err, id) => {
    if (err) {
      fs.unlink(photoPath, () => {});
      return res.status(500).json({ ok: false, error: err.message });
    }

    const hostUrl = `${req.protocol}://${req.get('host')}`;

    const messageText = [
      `📋 FORMULAIRE ÉTUDIANT 📋`,
      ``,
      `NOM: ${payload.nom}`,
      `POST NOM: ${payload.post_nom}`,
      `PRENOM: ${payload.prenom}`,
      `NAISSANCE (lieu): ${payload.naissance_place}`,
      `NAISSANCE (date): ${payload.naissance_date}`,
      `SEXE: ${payload.sexe}`,
      `MATRICULE: ${payload.matricule}`,
      `SECTION: ${payload.section}`,
      `PROMOTION: ${payload.promotion}`,
      `ADRESSE: ${payload.adresse}`
    ].join('\n');
    const photoFullUrl = `${hostUrl}${photoUrl}`;

    // Build WhatsApp pre-filled message using wa.me (opens WhatsApp Web or app)
    const recipient = process.env.WHATSAPP_TO_NUMBER || '243812615526'; // no + or spaces
    const whatsappText = messageText + '\n\n' + photoFullUrl;
    const whatsappUrl = `https://wa.me/${recipient}?text=` + encodeURIComponent(whatsappText);

    // Successfully stored locally — return WhatsApp URL so client can open it.
    return res.json({ 
      ok: true, 
      id, 
      message: '✅ Données et photo enregistrées localement.',
      photoUrl: photoFullUrl,
      whatsappUrl
    });
  });
});

app.get('/admin', checkBasicAuth, (req, res) => {
  db.allStudents((err, rows) => {
    if (err) return res.status(500).send('DB error');

    let html = `<!doctype html><html><head><meta charset="utf-8"><title>Admin - Entrées</title><style>body{font-family:Arial,Helvetica,sans-serif;padding:20px;background:#f5f5f5}h1{color:#333}table{border-collapse:collapse;width:100%;background:white;box-shadow:0 2px 4px rgba(0,0,0,0.1)}th,td{border:1px solid #ddd;padding:10px;text-align:left}th{background:#2c3e50;color:white}tr:hover{background:#f9f9f9}img{width:60px;height:60px;border-radius:4px}</style></head><body><h1>📋 Enregistrements des Étudiants</h1><table><thead><tr><th>ID</th><th>Photo</th><th>NOM</th><th>POST NOM</th><th>PRENOM</th><th>NAISSANCE</th><th>SEXE</th><th>MATRICULE</th><th>SECTION</th><th>PROMOTION</th><th>ADRESSE</th><th>DATE</th></tr></thead><tbody>`;

    for (const r of rows) {
      const photoHtml = r.photo ? `<img src="${r.photo}" alt="photo">` : '−';
      html += `<tr><td>${r.id}</td><td>${photoHtml}</td><td>${r.nom}</td><td>${r.post_nom}</td><td>${r.prenom}</td><td>${r.naissance_place} / ${r.naissance_date}</td><td>${r.sexe}</td><td>${r.matricule}</td><td>${r.section}</td><td>${r.promotion}</td><td>${r.adresse}</td><td>${r.created_at}</td></tr>`;
    }

    html += '</tbody></table></body></html>';
    res.send(html);
  });
});

app.listen(PORT, () => {
  console.log(`Server listening on http://localhost:${PORT}`);
});
