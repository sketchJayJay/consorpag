
require("dotenv").config();

const express = require("express");
const helmet = require("helmet");
const cors = require("cors");
const morgan = require("morgan");
const path = require("path");

const app = express();
const PORT = process.env.PORT || 3000;

app.use(helmet({
  contentSecurityPolicy: false
}));
app.use(cors());
app.use(morgan("combined"));
app.use(express.json({ limit: "2mb" }));
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, "public")));

const transactions = [
  {
    id: 1,
    type: "in",
    title: "Entrada Pix",
    description: "Pix recebido de Associado 0148",
    value: 1250.00,
    date: new Date().toISOString()
  },
  {
    id: 2,
    type: "out",
    title: "Saída Pix",
    description: "Pix enviado para Prestador de Serviços",
    value: 600.00,
    date: new Date(Date.now() - 86400000).toISOString()
  },
  {
    id: 3,
    type: "out",
    title: "Débito de cartão",
    description: "Mercado Central • Cartão final 4528",
    value: 74.03,
    date: new Date(Date.now() - 86400000).toISOString()
  },
  {
    id: 4,
    type: "in",
    title: "Pagamento recebido",
    description: "Parcela do grupo Consórcio Premium",
    value: 980.00,
    date: new Date(Date.now() - 172800000).toISOString()
  }
];

app.get("/api/health", (req, res) => {
  res.json({
    ok: true,
    service: "consorpay",
    environment: process.env.NODE_ENV || "production",
    timestamp: new Date().toISOString()
  });
});

app.get("/api/account", (req, res) => {
  res.json({
    holder: "Jater Ventura Soares Junior",
    bankName: "ConsorPay",
    agency: "0001",
    account: "845921-3",
    balance: 26000.00,
    currency: "BRL",
    simulation: true
  });
});

app.get("/api/transactions", (req, res) => {
  const query = String(req.query.q || "").trim().toLowerCase();

  const filtered = query
    ? transactions.filter(item =>
        `${item.title} ${item.description}`.toLowerCase().includes(query)
      )
    : transactions;

  res.json(filtered);
});

app.post("/api/pix/simulate", (req, res) => {
  const { amount, recipient, description } = req.body || {};

  const parsedAmount = Number(amount);

  if (!recipient || !Number.isFinite(parsedAmount) || parsedAmount <= 0) {
    return res.status(400).json({
      ok: false,
      message: "Informe destinatário e valor válido."
    });
  }

  return res.status(201).json({
    ok: true,
    simulation: true,
    id: `PIX-${Date.now()}`,
    recipient,
    amount: parsedAmount,
    description: description || "Transferência Pix simulada",
    status: "SIMULATED",
    createdAt: new Date().toISOString()
  });
});

app.post("/api/asaas/webhook", (req, res) => {
  const token = req.headers["asaas-access-token"];
  const expectedToken = process.env.ASAAS_WEBHOOK_TOKEN;

  if (expectedToken && token !== expectedToken) {
    return res.status(401).json({ ok: false, message: "Token inválido." });
  }

  const event = req.body || {};
  console.log("Webhook Asaas recebido:", JSON.stringify(event));

  return res.status(200).json({
    ok: true,
    received: true
  });
});

app.get("*", (req, res) => {
  res.sendFile(path.join(__dirname, "public", "index.html"));
});

app.listen(PORT, "0.0.0.0", () => {
  console.log(`ConsorPay rodando na porta ${PORT}`);
});
