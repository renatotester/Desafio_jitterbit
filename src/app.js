const express = require('express');
const cors = require('cors');
const { criarOrderRoutes } = require('./routes/orderRoutes');

function criarApp(repo) {
  const app = express();
  app.use(cors());
  app.use(express.json({ limit: '100kb' }));

  app.get('/', (req, res) => res.json({ mensagem: 'API de pedidos funcionando!', documentacao: 'https://renatotester.github.io/Desafio_jitterbit/' }));
  app.use('/order', criarOrderRoutes(repo));

  app.use((req, res) => res.status(404).json({ erro: 'Rota não encontrada.' }));
  // eslint-disable-next-line no-unused-vars
  app.use((erro, req, res, next) => {
    if (erro.type === 'entity.parse.failed') return res.status(400).json({ erro: 'JSON inválido no corpo da requisição.' });
    console.error(erro);
    res.status(500).json({ erro: 'Erro interno do servidor.' });
  });

  return app;
}

module.exports = { criarApp };
