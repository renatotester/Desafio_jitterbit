const Order = require('../models/Order');
const { PedidoDuplicadoError } = require('./memoryRepository');

const SEM_ID = { _id: 0 };

function criarRepositorioMongo() {
  return {
    async criar(pedido) {
      try {
        const salvo = await Order.create(pedido);
        const { _id, ...resto } = salvo.toObject();
        return resto;
      } catch (erro) {
        if (erro.code === 11000) throw new PedidoDuplicadoError();
        throw erro;
      }
    },
    buscar: (orderId) => Order.findOne({ orderId }, SEM_ID).lean(),
    listar: () => Order.find({}, SEM_ID).sort({ creationDate: -1 }).lean(),
    atualizar: (orderId, mudancas) => Order.findOneAndUpdate({ orderId }, mudancas, { new: true, runValidators: true, projection: SEM_ID }).lean(),
    async remover(orderId) {
      const r = await Order.deleteOne({ orderId });
      return r.deletedCount > 0;
    },
  };
}

module.exports = { criarRepositorioMongo };
