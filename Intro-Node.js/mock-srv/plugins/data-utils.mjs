"use strict";

import fastify from 'fastify'
import fp from "fastify-plugin";
import { PassThrough } from "node:stream";

// Promisify setTimeout
//const timeout = promisify(setTimeout);

const orders = {
  A1: { total: 3 },
  A2: { total: 7 },
  B1: { total: 101 },
};

const catToPrefix = {
  electronics: "A",
  confectionery: "B",
};

const calculateID = (idPrefix, data) => {
  const sorted = [...new Set(data.map(({ id }) => id))];
  const next = Number(sorted.pop().slice(1)) + 1;

  return `${idPrefix}${next}`;
}

const orderStream = new PassThrough({ objectMode: true });

async function* realtimeOrdersSimulator() {
  for await (const { id, total } of orderStream) {
    yield JSON.stringify({ id, total });
  }
}

function* currentOrders(category) {
  const idPrefix = catToPrefix[category];
  if (!idPrefix) return;
  const ids = Object.keys(orders).filter((id) => id[0] === idPrefix);
  for (const id of ids) {
    yield JSON.stringify({ id, ...orders[id] });
  }
}

function addOrder(id, amount) {
  if (orders.hasOwnProperty(id) === false) {
    const err = new Error(`Order ${id} not found`);
    err.status = 404;
    throw err;
  }
  if (Number.isInteger(amount) === false) {
    const err = new Error("Supplied amount must be an integer");
    err.status = 400;
    throw err;
  }
  orders[id].total += amount;
  const { total } = orders[id];
  console.log("Adding order: %o", { id, total });
  orderStream.write({ id, total });
}

export default fp(async function (fastify, opts) {
  fastify.decorate(currentOrders.name, currentOrders);
  fastify.decorate("realtimeOrders", realtimeOrdersSimulator);
  fastify.decorate(addOrder.name, addOrder);
  fastify.decorate(mockDataInsert.name, function (request, category, data) {
    const idPrefix = catToPrefix[category];
    const id = calculateID(idPrefix, data);
    data.push({ id, ...request.body });
    return data;
  });
});

