# API de Pedidos · Desafio Jitterbit

API REST de pedidos em **Node.js, Express e MongoDB**. Recebe o pedido em português, valida, mapeia os campos e salva no banco.

**[▶ Documentação e demonstração interativa](https://renatotester.github.io/Desafio_jitterbit/)**: dá para testar todos os endpoints direto no navegador.

## Endpoints

| Método | Rota | O que faz | Respostas |
|---|---|---|---|
| POST | `/order` | Cria um pedido | 201 · 400 · 409 |
| GET | `/order/:orderId` | Busca um pedido | 200 · 404 |
| GET | `/order/list` | Lista os pedidos | 200 |
| PUT | `/order/:orderId` | Atualiza `valorTotal` e/ou `items` | 200 · 400 · 404 |
| DELETE | `/order/:orderId` | Remove um pedido | 204 · 404 |

## Mapeamento

Entrada:

```json
{
  "numeroPedido": "v10089015vdb-01",
  "valorTotal": 10000,
  "dataCriacao": "2023-07-19T12:24:11.5299601+00:00",
  "items": [{ "idItem": "2434", "quantidadeItem": 1, "valorItem": 1000 }]
}
```

Salvo e devolvido:

```json
{
  "orderId": "v10089015vdb-01",
  "value": 10000,
  "creationDate": "2023-07-19T12:24:11.529Z",
  "items": [{ "productId": 2434, "quantity": 1, "price": 1000 }]
}
```

## Como rodar

Requer Node.js 18 ou mais novo.

```bash
npm install
cp .env.example .env   # opcional: MONGODB_URI do MongoDB local ou Atlas
npm start              # http://localhost:3000
npm test               # 9 testes automáticos dos endpoints
```

Sem `MONGODB_URI`, a API usa armazenamento em memória: ótimo para testar sem instalar o MongoDB.

## Estrutura

```
src/
  server.js                 inicia a API (MongoDB ou memória)
  app.js                    Express, rotas e tratamento de erros
  orderMapper.js            validação e mapeamento (também usado pela demonstração)
  routes/orderRoutes.js
  controllers/orderController.js
  models/Order.js           schema do Mongoose
  repositories/             MongoDB e memória, com a mesma interface
tests/api.test.js           testes com node:test
docs/                       página de documentação (GitHub Pages)
```
