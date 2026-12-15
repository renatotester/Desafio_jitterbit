const express = require('express');
const { criarOrderController } = require('../controllers/orderController');

function criarOrderRoutes(repo) {
  const c = criarOrderController(repo);
  const router = express.Router();

  router.post('/', c.criar);
  router.get('/list', c.listar); // antes de /:orderId, senão "list" seria lido como um id
  router.get('/:orderId', c.buscar);
  router.put('/:orderId', c.atualizar);
  router.delete('/:orderId', c.remover);

  return router;
}

module.exports = { criarOrderRoutes };
