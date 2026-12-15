const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { criarApp } = require('../src/app');
const { criarRepositorioMemoria } = require('../src/repositories/memoryRepository');

let servidor;
let base;

const exemplo = {
  numeroPedido: 'v10089015vdb-01',
  valorTotal: 10000,
  dataCriacao: '2023-07-19T12:24:11.5299601+00:00',
  items: [{ idItem: '2434', quantidadeItem: 1, valorItem: 1000 }],
};

const chamar = (metodo, rota, corpo) =>
  fetch(base + rota, {
    method: metodo,
    headers: { 'Content-Type': 'application/json' },
    body: corpo === undefined ? undefined : typeof corpo === 'string' ? corpo : JSON.stringify(corpo),
  });

before(async () => {
  servidor = criarApp(criarRepositorioMemoria()).listen(0);
  await new Promise((r) => servidor.once('listening', r));
  base = `http://127.0.0.1:${servidor.address().port}`;
});

after(() => servidor.close());

test('POST /order cria o pedido já no formato mapeado', async () => {
  const r = await chamar('POST', '/order', exemplo);
  assert.equal(r.status, 201);
  const p = await r.json();
  assert.equal(p.orderId, 'v10089015vdb-01');
  assert.equal(p.value, 10000);
  assert.equal(p.creationDate, '2023-07-19T12:24:11.529Z');
  assert.deepEqual(p.items, [{ productId: 2434, quantity: 1, price: 1000 }]);
});

test('POST /order recusa número de pedido repetido (409)', async () => {
  assert.equal((await chamar('POST', '/order', exemplo)).status, 409);
});

test('POST /order valida os campos (400)', async () => {
  const r = await chamar('POST', '/order', { numeroPedido: '', valorTotal: -1, items: [] });
  assert.equal(r.status, 400);
  const { erros } = await r.json();
  assert.equal(erros.length, 4);
});

test('JSON inválido responde 400', async () => {
  assert.equal((await chamar('POST', '/order', '{ruim')).status, 400);
});

test('GET /order/:orderId busca o pedido', async () => {
  const r = await chamar('GET', '/order/v10089015vdb-01');
  assert.equal(r.status, 200);
  assert.equal((await r.json()).value, 10000);
  assert.equal((await chamar('GET', '/order/nao-existe')).status, 404);
});

test('GET /order/list lista os pedidos (e não é confundido com um id)', async () => {
  const r = await chamar('GET', '/order/list');
  assert.equal(r.status, 200);
  const lista = await r.json();
  assert.equal(lista.length, 1);
});

test('PUT /order/:orderId atualiza valor e itens', async () => {
  const r = await chamar('PUT', '/order/v10089015vdb-01', { valorTotal: 2500, items: [{ idItem: '99', quantidadeItem: 2, valorItem: 1250 }] });
  assert.equal(r.status, 200);
  const p = await r.json();
  assert.equal(p.value, 2500);
  assert.deepEqual(p.items, [{ productId: 99, quantity: 2, price: 1250 }]);
  assert.equal((await chamar('PUT', '/order/v10089015vdb-01', {})).status, 400);
  assert.equal((await chamar('PUT', '/order/nao-existe', { valorTotal: 1 })).status, 404);
});

test('DELETE /order/:orderId remove o pedido', async () => {
  assert.equal((await chamar('DELETE', '/order/v10089015vdb-01')).status, 204);
  assert.equal((await chamar('GET', '/order/v10089015vdb-01')).status, 404);
  assert.equal((await chamar('DELETE', '/order/v10089015vdb-01')).status, 404);
});

test('a página de demonstração usa o mesmo mapeamento da API', () => {
  const api = fs.readFileSync(path.join(__dirname, '../src/orderMapper.js'), 'utf8');
  const demo = fs.readFileSync(path.join(__dirname, '../docs/orderMapper.js'), 'utf8');
  assert.equal(demo, api, 'rode "npm run docs:sync" para copiar src/orderMapper.js para docs/');
});
