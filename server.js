import express from 'express'
import fs from 'fs'
import path from 'path'
import { fileURLToPath } from 'url';
const app = express();
const port = 3000;
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const DATA_FILE = path.join(__dirname, 'confessions.json');
// Middleware
app.use(express.json());
app.use(express.static('public')); // vai servir os arquivos da pasta public

// Carrega ou cria o arquivo json
function loadData() {
  if (fs.existsSync(DATA_FILE)) {
    try {
      const content = fs.readFileSync(DATA_FILE, 'utf-8');
      return JSON.parse(content);
    } catch (err) {
      console.error('Erro ao ler confessions.json:', err);
    }
  }
  return { confessions: [] };
}

let data = loadData();

// Salva no disco
function saveData() {
  try {
    fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2), 'utf-8');
    console.log('Salvou');
  } catch (err) {
    console.error('Erro ao salvar:', err);
  }
}

// GET todas confissões
app.get('/api/confessions', (req, res) => {
  res.json(data.confessions);
});

// POST nova confissão
app.post('/api/confessions', (req, res) => {
  const { text } = req.body;
  if (!text || typeof text !== 'string' || text.trim() === '') {
    return res.status(400).json({ error: 'Texto inválido' });
  }

  const confession = {
    id: Date.now(),
    text: text.trim(),
    created_at: new Date().toISOString(),
    comments: []
  };

  data.confessions.unshift(confession);
  saveData();
  res.status(201).json(confession);
});

// POST comentário
app.post('/api/comments', (req, res) => {
  const { confessionId, text } = req.body;
  if (!confessionId || !text || typeof text !== 'string' || text.trim() === '') {
    return res.status(400).json({ error: 'Dados inválidos' });
  }

  const conf = data.confessions.find(c => c.id === Number(confessionId));
  if (!conf) {
    return res.status(404).json({ error: 'Confissão não encontrada' });
  }

  conf.comments.push({
    text: text.trim(),
    created_at: new Date().toISOString()
  });

  saveData();
  res.status(201).json({ success: true });
});

app.listen(port, () => {
  console.log(`Servidor rodando → http://localhost:${port}`);
  console.log(`Ok`);
});