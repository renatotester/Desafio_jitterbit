const { mapearNovoPedido, mapearAtualizacao } = require('../orderMapper');
const { PedidoDuplicadoError } = require('../repositories/memoryRepository');

function criarOrderController(repo) {
  return {
    // POST /order
    async criar(req, res, next) {
      try {
        const { erros, pedido } = mapearNovoPedido(req.body);
        if (erros) return res.status(400).json({ erros });
        const salvo = await repo.criar(pedido);
        res.status(201).location(`/order/${encodeURIComponent(salvo.orderId)}`).json(salvo);
      } catch (erro) {
        if (erro instanceof PedidoDuplicadoError) return res.status(409).json({ erro: 'Já existe um pedido com esse número.' });
        next(erro);
      }
    },

    // GET /order/list
    async listar(req, res, next) {
      try {
        res.json(await repo.listar());
      } catch (erro) {
        next(erro);
      }
    },

    // GET /order/:orderId
    async buscar(req, res, next) {
      try {
        const pedido = await repo.buscar(req.params.orderId);
        if (!pedido) return res.status(404).json({ erro: 'Pedido não encontrado.' });
        res.json(pedido);
      } catch (erro) {
        next(erro);
      }
    },

    // PUT /order/:orderId
    async atualizar(req, res, next) {
      try {
        const { erros, mudancas } = mapearAtualizacao(req.body);
        if (erros) return res.status(400).json({ erros });
        const pedido = await repo.atualizar(req.params.orderId, mudancas);
        if (!pedido) return res.status(404).json({ erro: 'Pedido não encontrado.' });
        res.json(pedido);
      } catch (erro) {
        next(erro);
      }
    },

    // DELETE /order/:orderId
    async remover(req, res, next) {
      try {
        const removido = await repo.remover(req.params.orderId);
        if (!removido) return res.status(404).json({ erro: 'Pedido não encontrado.' });
        res.status(204).end();
      } catch (erro) {
        next(erro);
      }
    },
  };
}

module.exports = { criarOrderController };
