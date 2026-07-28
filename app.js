const transactions = [
  { type: "in", title: "Entrada Pix", description: "Pix recebido de Associado 0148", value: "R$ 1.250,00" },
  { type: "out", title: "Saída Pix", description: "Pix enviado para Prestador de Serviços", value: "R$ 600,00" },
  { type: "out", title: "Débito de cartão", description: "Mercado Central • Cartão final 4528", value: "R$ 74,03" },
  { type: "in", title: "Pagamento recebido", description: "Parcela do grupo Consórcio Premium", value: "R$ 980,00" }
];

const transactionList = document.getElementById("transactionList");
const searchInput = document.getElementById("transactionSearch");
const balanceValue = document.getElementById("balanceValue");
const toggleBalance = document.getElementById("toggleBalance");
const pixModal = document.getElementById("pixModal");
const closePix = document.getElementById("closePix");
const demoPanel = document.getElementById("pixDemoPanel");

function renderTransactions(filter = "") {
  const normalized = filter.trim().toLowerCase();
  const filtered = transactions.filter(item =>
    `${item.title} ${item.description} ${item.value}`.toLowerCase().includes(normalized)
  );

  transactionList.innerHTML = filtered.map(item => `
    <article class="transaction">
      <div class="transaction-icon ${item.type === "in" ? "in" : ""}">
        ${item.type === "in" ? "↓" : "↗"}
      </div>
      <div>
        <div class="transaction-title">${item.title}</div>
        <div class="transaction-description">${item.description}</div>
      </div>
      <div class="transaction-value ${item.type === "in" ? "in" : ""}">
        ${item.type === "in" ? "+ " : "- "}${item.value}
      </div>
    </article>
  `).join("") || `<p style="color:#9da4ad;padding:24px 0">Nenhuma movimentação encontrada.</p>`;
}

renderTransactions();

searchInput.addEventListener("input", event => renderTransactions(event.target.value));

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

document.querySelectorAll('[data-action="pix"]').forEach(button => {
  button.addEventListener("click", openPix);
});

closePix.addEventListener("click", closePixModal);
pixModal.addEventListener("click", event => {
  if (event.target === pixModal) closePixModal();
});

document.querySelectorAll("[data-pix]").forEach(button => {
  button.addEventListener("click", () => {
    const type = button.dataset.pix;
    const messages = {
      transferir: "<strong>Transferência Pix simulada</strong><br>Próxima etapa: escolher contato, informar valor e revisar. Nenhum dinheiro real será movimentado.",
      receber: "<strong>Receber por Pix</strong><br>Aqui entrará o gerador de QR Code e o campo de valor opcional.",
      copia: "<strong>Pix copia e cola</strong><br>Aqui o usuário poderá inserir um código Pix para validação antes do pagamento.",
      chaves: "<strong>Minhas chaves</strong><br>Tela para cadastrar e visualizar telefone, e-mail, CPF ou chave aleatória."
    };
    demoPanel.innerHTML = messages[type];
  });
});
