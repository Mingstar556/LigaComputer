import assert from "node:assert/strict";
import test from "node:test";
import { createRequire } from "node:module";
const require = createRequire(import.meta.url);
const { CAMBODIA_CITIES, isPhnomPenh } = require("../.tmp-test/cambodia.js");
const {
  allowedPaymentMethods,
  computeAnalytics,
  effectivePrice,
  resolvePaymentMethod,
  toKhr,
} = require("../.tmp-test/store-rules.js");

test("Phnom Penh allows COD and KHQR, other Cambodia cities allow KHQR only", () => {
  assert.equal(isPhnomPenh("Phnom Penh"), true);
  assert.equal(isPhnomPenh("Siem Reap"), false);
  assert.deepEqual(allowedPaymentMethods("Phnom Penh"), ["COD", "KHQR"]);
  assert.deepEqual(allowedPaymentMethods("Siem Reap"), ["KHQR"]);
  assert.equal(resolvePaymentMethod("Phnom Penh", "COD"), "COD");
  assert.equal(resolvePaymentMethod("Battambang", "COD"), "KHQR");
  assert.ok(CAMBODIA_CITIES.includes("Phnom Penh"));
  assert.ok(CAMBODIA_CITIES.length >= 20);
});

test("toKhr rounds cleanly to nearest 100 KHR", () => {
  assert.equal(toKhr(100, 4050), 405000);
  assert.equal(toKhr(35, 4050), 141800);
});

test("computeAnalytics excludes cancelled orders and calculates profit & low stock", () => {
  const products = [
    {
      id: "p1",
      sku: "S1",
      title: "GPU",
      category: "Computer part",
      costPrice: 400,
      sellPrice: 500,
      stock: 2,
      image: "/products/gpu-card.svg",
      featured: true,
      active: true,
      specs: "",
      description: "",
      createdAt: "",
    },
    {
      id: "p2",
      sku: "S2",
      title: "Mouse",
      category: "Accessories",
      costPrice: 50,
      sellPrice: 80,
      stock: 10,
      image: "/products/pro-mouse.svg",
      featured: false,
      active: true,
      specs: "",
      description: "",
      createdAt: "",
    },
  ];
  const orders = [
    {
      id: "o1",
      orderCode: "L1",
      customerName: "A",
      telegramOrPhone: "010610010",
      city: "Phnom Penh",
      address: "PP",
      paymentMethod: "COD",
      status: "Confirmed",
      items: [],
      totalUsd: 500,
      totalKhr: 2025000,
      totalCost: 400,
      createdAt: "",
    },
    {
      id: "o2",
      orderCode: "L2",
      customerName: "B",
      telegramOrPhone: "010",
      city: "Siem Reap",
      address: "SR",
      paymentMethod: "KHQR",
      status: "Cancelled",
      items: [],
      totalUsd: 80,
      totalKhr: 324000,
      totalCost: 50,
      createdAt: "",
    },
  ];
  const stats = computeAnalytics(products, orders);
  assert.equal(stats.totalRevenue, 500);
  assert.equal(stats.totalCost, 400);
  assert.equal(stats.totalProfit, 100);
  assert.equal(stats.marginPct, 20);
  assert.equal(stats.lowStockCount, 1);
  assert.equal(stats.inventoryCostValue, 400 * 2 + 50 * 10);
});

test("effectivePrice and topSellingCategory calculate discounts and top category", () => {
  assert.equal(effectivePrice({ sellPrice: 100, discountPct: 15 }), 85);
  assert.equal(effectivePrice({ sellPrice: 100, discountPct: 0 }), 100);
  const products = [
    {
      id: "p1",
      sku: "S1",
      title: "GPU",
      category: "Computer part",
      costPrice: 400,
      sellPrice: 500,
      stock: 2,
      image: "/products/gpu-card.svg",
      featured: true,
      active: true,
      specs: "",
      description: "",
      createdAt: "",
    },
    {
      id: "p2",
      sku: "S2",
      title: "Mouse",
      category: "Accessories",
      costPrice: 20,
      sellPrice: 50,
      stock: 10,
      image: "/products/pro-mouse.svg",
      featured: false,
      active: true,
      specs: "",
      description: "",
      createdAt: "",
    },
  ];
  const orders = [
    {
      id: "o1",
      orderCode: "L1",
      customerName: "A",
      telegramOrPhone: "010",
      city: "Phnom Penh",
      address: "PP",
      paymentMethod: "COD",
      status: "Confirmed",
      items: [
        { productId: "p2", title: "Mouse", sku: "S2", quantity: 4, costPrice: 20, sellPrice: 50, image: "" },
        { productId: "p1", title: "GPU", sku: "S1", quantity: 1, costPrice: 400, sellPrice: 500, image: "" },
      ],
      totalUsd: 700,
      totalKhr: 2835000,
      totalCost: 480,
      createdAt: "",
    },
  ];
  const stats = computeAnalytics(products, orders);
  assert.equal(stats.topSellingCategory?.category, "Accessories");
  assert.equal(stats.topSellingCategory?.units, 4);
});
