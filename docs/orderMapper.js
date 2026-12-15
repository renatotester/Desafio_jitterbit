// Validação e mapeamento do pedido: formato de entrada (português) -> formato salvo (inglês).
// Usado pela API (Node) e pela página de demonstração (navegador). Mantenha docs/orderMapper.js igual.
(function (raiz, fabrica) {
  if (typeof module === 'object' && module.exports) module.exports = fabrica();
  else raiz.OrderMapper = fabrica();
})(typeof self !== 'undefined' ? self : this, function () {
  function ehNumero(v) {
    return typeof v === 'number' ? Number.isFinite(v) : typeof v === 'string' && v.trim() !== '' && Number.isFinite(Number(v));
  }

  function validarItens(items, erros) {
    if (!Array.isArray(items) || items.length === 0) {
      erros.push('items deve ser uma lista com pelo menos um item.');
      return;
    }
    items.forEach((item, i) => {
      if (!item || item.idItem === undefined || String(item.idItem).trim() === '') erros.push(`items[${i}].idItem é obrigatório.`);
      if (!ehNumero(item && item.quantidadeItem) || !Number.isInteger(Number(item.quantidadeItem)) || Number(item.quantidadeItem) < 1) erros.push(`items[${i}].quantidadeItem deve ser um número inteiro maior que zero.`);
      if (!ehNumero(item && item.valorItem) || Number(item.valorItem) < 0) erros.push(`items[${i}].valorItem deve ser um número maior ou igual a zero.`);
    });
  }

  function mapearItens(items) {
    return items.map((item) => {
      const id = String(item.idItem).trim();
      return {
        productId: /^\d+$/.test(id) ? Number(id) : id,
        quantity: Number(item.quantidadeItem),
        price: Number(item.valorItem),
      };
    });
  }

  // Pedido completo (POST /order). Retorna { erros: [...] } ou { pedido }.
  function mapearNovoPedido(corpo) {
    const erros = [];
    const c = corpo || {};
    if (typeof c.numeroPedido !== 'string' || c.numeroPedido.trim() === '') erros.push('numeroPedido é obrigatório.');
    if (!ehNumero(c.valorTotal) || Number(c.valorTotal) < 0) erros.push('valorTotal deve ser um número maior ou igual a zero.');
    if (!c.dataCriacao || Number.isNaN(new Date(c.dataCriacao).getTime())) erros.push('dataCriacao deve ser uma data válida (ex.: 2023-07-19T12:24:11.529Z).');
    validarItens(c.items, erros);
    if (erros.length) return { erros };
    return {
      pedido: {
        orderId: c.numeroPedido.trim(),
        value: Number(c.valorTotal),
        creationDate: new Date(c.dataCriacao).toISOString(),
        items: mapearItens(c.items),
      },
    };
  }

  // Atualização parcial (PUT /order/:orderId): valorTotal e/ou items.
  function mapearAtualizacao(corpo) {
    const erros = [];
    const c = corpo || {};
    const mudancas = {};
    if (c.valorTotal !== undefined) {
      if (!ehNumero(c.valorTotal) || Number(c.valorTotal) < 0) erros.push('valorTotal deve ser um número maior ou igual a zero.');
      else mudancas.value = Number(c.valorTotal);
    }
    if (c.items !== undefined) {
      validarItens(c.items, erros);
      if (!erros.length) mudancas.items = mapearItens(c.items);
    }
    if (!erros.length && Object.keys(mudancas).length === 0) erros.push('Envie valorTotal e/ou items para atualizar.');
    return erros.length ? { erros } : { mudancas };
  }

  return { mapearNovoPedido, mapearAtualizacao };
});
