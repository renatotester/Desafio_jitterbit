require('dotenv').config();
const mongoose = require('mongoose');
const { criarApp } = require('./app');
const { criarRepositorioMongo } = require('./repositories/mongoRepository');
const { criarRepositorioMemoria } = require('./repositories/memoryRepository');

const PORT = process.env.PORT || 3000;
const { MONGODB_URI } = process.env;

async function iniciar() {
  let repo;
  if (MONGODB_URI) {
    await mongoose.connect(MONGODB_URI);
    console.log('Conectado ao MongoDB.');
    repo = criarRepositorioMongo();
  } else {
    console.warn('MONGODB_URI não definida: usando armazenamento em memória (os dados somem ao reiniciar).');
    repo = criarRepositorioMemoria();
  }
  criarApp(repo).listen(PORT, () => console.log(`API rodando em http://localhost:${PORT}`));
}

iniciar().catch((erro) => {
  console.error('Não foi possível iniciar a API:', erro.message);
  process.exit(1);
});
