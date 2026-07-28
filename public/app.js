
const transactionList = document.getElementById("transactionList");
const searchInput = document.getElementById("transactionSearch");
const balanceValue = document.getElementById("balanceValue");
const toggleBalance = document.getElementById("toggleBalance");
const pixModal = document.getElementById("pixModal");
const closePix = document.getElementById("closePix");
const demoPanel = document.getElementById("pixDemoPanel");

const money = value => new Intl.NumberFormat("pt-BR", {
  style: "currency",
  currency: "BRL"
}).format(value);

async function loadTransactions(query = "") {
  const response = await fetch(`/api/transactions?q=${encodeURIComponent(query)}`);
  const transactions = await response.json();

  transactionList.innerHTML = transactions.map(item => `
    <article class="transaction">
      <div class="transaction-icon ${item.type === "in" ? "in" : ""}">
        ${item.type === "in" ? "↓" : "↗"}
      </div>
      <div>
        <div class="transaction-title">${item.title}</div>
        <div class="transaction-description">${item.description}</div>
      </div>
      <div class="transaction-value ${item.type === "in" ? "in" : ""}">
        ${item.type === "in" ? "+ " : "- "}${money(item.value)}
      </div>
    </article>
  `).join("") || `<p style="color:#9da4ad;padding:24px 0">Nenhuma movimentação encontrada.</p>`;
}

loadTransactions();

searchInput.addEventListener("input", e => loadTransactions(e.target.value));

let hidden = false;
toggleBalance.addEventListener("click", () => {
  hidden = !hidden;
  balanceValue.textContent = hidden ? "R$ ••••••" : "R$ 26.000,00";
  toggleBalance.textContent = hidden ? "◎" : "◉";
});

function openPix() {
  pixModal.classList.add("open");
  pixModal.setAttribute("aria-hidden", "false");
}

function closePixModal() {
  pixModal.classList.remove("open");
  pixModal.setAttribute("aria-hidden", "true");
}

document.querySelectorAll('[data-action="pix"]').forEach(btn => btn.addEventListener("click", openPix));
closePix.addEventListener("click", closePixModal);
pixModal.addEventListener("click", e => { if (e.target === pixModal) closePixModal(); });

document.querySelectorAll("[data-pix]").forEach(button => {
  button.addEventListener("click", async () => {
    const type = button.dataset.pix;

    if (type === "transferir") {
      demoPanel.innerHTML = `
        <form id="pixForm">
          <label>Destinatário</label>
          <input name="recipient" required placeholder="Nome ou chave Pix" style="width:100%;margin:8px 0 12px;padding:12px;border-radius:12px;border:1px solid #2d3239;background:#0f1216;color:white">
          <label>Valor</label>
          <input name="amount" required type="number" min="0.01" step="0.01" placeholder="0,00" style="width:100%;margin:8px 0 12px;padding:12px;border-radius:12px;border:1px solid #2d3239;background:#0f1216;color:white">
          <button style="width:100%;padding:14px;border:0;border-radius:14px;background:#5ba6ff;color:#06101a;font-weight:700">Simular Pix</button>
        </form>
      `;

      document.getElementById("pixForm").addEventListener("submit", async e => {
        e.preventDefault();
        const data = new FormData(e.target);

        const response = await fetch("/api/pix/simulate", {
          method: "POST",
          headers: {"Content-Type": "application/json"},
          body: JSON.stringify({
            recipient: data.get("recipient"),
            amount: data.get("amount")
          })
        });

        const result = await response.json();
        demoPanel.innerHTML = result.ok
          ? `<strong>Pix simulado com sucesso</strong><br>${money(result.amount)} para ${result.recipient}<br><small>ID: ${result.id}</small>`
          : `<strong>Não foi possível simular</strong><br>${result.message}`;
      });

      return;
    }

    const messages = {
      receber: "<strong>Receber por Pix</strong><br>Aqui entrará o gerador de QR Code e o campo de valor.",
      copia: "<strong>Pix copia e cola</strong><br>Aqui o usuário poderá inserir um código Pix.",
      chaves: "<strong>Minhas chaves</strong><br>Tela para cadastrar telefone, e-mail, CPF ou chave aleatória."
    };

    demoPanel.innerHTML = messages[type];
  });
});
