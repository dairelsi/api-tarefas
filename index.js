const express = require('express');
const { Pool } = require('pg');
const cors = require('cors');
require('dotenv').config();

const app = express();
app.use(express.json());
app.use(cors());

// Conexão segura com o banco usando a variável de ambiente
const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: { rejectUnauthorized: false }
});

// Rota: Pegar todas as tarefas
app.get('/', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM tarefas ORDER BY criado_em DESC');
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).send('Erro no servidor: ' + err.message);
  }
});

// Rota: Criar nova tarefa
app.post('/tarefa', async (req, res) => {
  try {
    const { texto } = req.body;
    if (!texto) return res.status(400).send('Falta o texto');
    
    const result = await pool.query(
      'INSERT INTO tarefas (texto) VALUES ($1) RETURNING *',
      [texto]
    );
    res.json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).send('Erro ao salvar');
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Servidor rodando na porta ${PORT}`);
});