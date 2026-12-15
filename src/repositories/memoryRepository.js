// Armazena os pedidos na memória. Usado nos testes e quando não há MONGODB_URI.
class PedidoDuplicadoError extends Error {}

function criarRepositorioMemoria() {
  const pedidos = new Map();
  const copiar = (p) => (p ? structuredClone(p) : null);

  return {
    async criar(pedido) {
      if (pedidos.has(pedido.orderId)) throw new PedidoDuplicadoError();
      const agora = new Date().toISOString();
      const salvo = { ...pedido, createdAt: agora, updatedAt: agora };
      pedidos.set(pedido.orderId, salvo);
      return copiar(salvo);
    },
    async buscar(orderId) {
      return copiar(pedidos.get(orderId));
    },
    async listar() {
      return [...pedidos.values()].map(copiar);
    },
    async atualizar(orderId, mudancas) {
      const atual = pedidos.get(orderId);
      if (!atual) return null;
      const salvo = { ...atual, ...mudancas, updatedAt: new Date().toISOString() };
      pedidos.set(orderId, salvo);
      return copiar(salvo);
    },
    async remover(orderId) {
      return pedidos.delete(orderId);
    },
  };
}

module.exports = { criarRepositorioMemoria, PedidoDuplicadoError };
