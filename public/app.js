
const AUTH_USERS_KEY = "consorpay_users";
const AUTH_SESSION_KEY = "consorpay_session";
const authScreen = document.getElementById("authScreen");
const loginCard = document.getElementById("loginCard");
const registerCard = document.getElementById("registerCard");
const loginForm = document.getElementById("loginForm");
const registerForm = document.getElementById("registerForm");
const loginMessage = document.getElementById("loginMessage");
const registerMessage = document.getElementById("registerMessage");
const profileModal = document.getElementById("profileModal");
const profileButton = document.getElementById("profileButton");
const closeProfile = document.getElementById("closeProfile");
const logoutButton = document.getElementById("logoutButton");

function getUsers(){ try{return JSON.parse(localStorage.getItem(AUTH_USERS_KEY)||"[]")}catch{return []} }
function saveUsers(users){ localStorage.setItem(AUTH_USERS_KEY,JSON.stringify(users)); }
function getSession(){ try{return JSON.parse(localStorage.getItem(AUTH_SESSION_KEY)||"null")}catch{return null} }
function cleanDigits(v){ return String(v||"").replace(/\D/g,""); }
function accountFromCpf(cpf){ const d=cleanDigits(cpf).padEnd(6,"0"); return `${d.slice(-6,-1)}-${d.slice(-1)}`; }
function currentUser(){ const session=getSession(); return session ? getUsers().find(u=>u.id===session.userId) : null; }
function applyUser(user){
  if(!user){ authScreen.classList.remove("hidden"); return; }
  authScreen.classList.add("hidden");
  document.getElementById("welcomeName").textContent=`Olá, ${user.name.split(" ")[0]}`;
  document.getElementById("accountInfo").textContent=`Conta ConsorPay • 0001 • ${user.account}`;
  document.getElementById("profileName").textContent=user.name;
  document.getElementById("profileEmail").textContent=user.email;
  document.getElementById("profileAvatar").textContent=user.name.trim().charAt(0).toUpperCase();
  document.getElementById("profileData").innerHTML=`
    <div class="receipt-row"><span>CPF</span><strong>${user.cpf}</strong></div>
    <div class="receipt-row"><span>Celular</span><strong>${user.phone}</strong></div>
    <div class="receipt-row"><span>Agência</span><strong>0001</strong></div>
    <div class="receipt-row"><span>Conta</span><strong>${user.account}</strong></div>`;
}

document.getElementById("openRegister").addEventListener("click",()=>{loginCard.classList.add("hidden");registerCard.classList.remove("hidden");loginMessage.textContent=""});
document.getElementById("backLogin").addEventListener("click",()=>{registerCard.classList.add("hidden");loginCard.classList.remove("hidden");registerMessage.textContent=""});

registerForm.addEventListener("submit",e=>{
  e.preventDefault(); const data=new FormData(e.target); const users=getUsers();
  const name=String(data.get("name")||"").trim(), cpf=cleanDigits(data.get("cpf")), email=String(data.get("email")||"").trim().toLowerCase(), phone=String(data.get("phone")||"").trim();
  const password=String(data.get("password")||""), confirm=String(data.get("confirmPassword")||"");
  if(cpf.length!==11){registerMessage.textContent="Digite um CPF com 11 números.";return}
  if(password!==confirm){registerMessage.textContent="As senhas não coincidem.";return}
  if(users.some(u=>u.cpfDigits===cpf||u.email===email)){registerMessage.textContent="Já existe uma conta com este CPF ou e-mail.";return}
  const user={id:`USR-${Date.now()}`,name,cpf:String(data.get("cpf")),cpfDigits:cpf,email,phone,password,account:accountFromCpf(cpf),createdAt:new Date().toISOString()};
  users.push(user);saveUsers(users);localStorage.setItem(AUTH_SESSION_KEY,JSON.stringify({userId:user.id}));applyUser(user);e.target.reset();
});

loginForm.addEventListener("submit",e=>{
  e.preventDefault(); const data=new FormData(e.target); const identifier=String(data.get("identifier")||"").trim().toLowerCase(); const digits=cleanDigits(identifier); const password=String(data.get("password")||"");
  const user=getUsers().find(u=>(u.email===identifier||u.cpfDigits===digits)&&u.password===password);
  if(!user){loginMessage.textContent="CPF/e-mail ou senha incorretos.";return}
  localStorage.setItem(AUTH_SESSION_KEY,JSON.stringify({userId:user.id})); loginMessage.textContent=""; applyUser(user);
});

profileButton.addEventListener("click",()=>{profileModal.classList.add("open");profileModal.setAttribute("aria-hidden","false")});
closeProfile.addEventListener("click",()=>{profileModal.classList.remove("open");profileModal.setAttribute("aria-hidden","true")});
profileModal.addEventListener("click",e=>{if(e.target===profileModal)closeProfile.click()});
logoutButton.addEventListener("click",()=>{localStorage.removeItem(AUTH_SESSION_KEY);profileModal.classList.remove("open");loginCard.classList.remove("hidden");registerCard.classList.add("hidden");loginForm.reset();applyUser(null)});

applyUser(currentUser());


const transactionList = document.getElementById("transactionList");
const searchInput = document.getElementById("transactionSearch");
const balanceValue = document.getElementById("balanceValue");
const toggleBalance = document.getElementById("toggleBalance");
const pixModal = document.getElementById("pixModal");
const closePix = document.getElementById("closePix");
const demoPanel = document.getElementById("pixDemoPanel");
const receiptModal = document.getElementById("receiptModal");
const receiptContent = document.getElementById("receiptContent");
const closeReceipt = document.getElementById("closeReceipt");
const shareReceipt = document.getElementById("shareReceipt");
const saveReceipt = document.getElementById("saveReceipt");
const receiptHome = document.getElementById("receiptHome");
const RECEIPTS_KEY = "consorpay_receipts";
let activeReceipt = null;

const money = value => new Intl.NumberFormat("pt-BR", {
  style: "currency",
  currency: "BRL"
}).format(value);

const LIMIT_KEY = "consorpay_pix_daily_limit";
const USED_KEY = `consorpay_pix_used_${new Date().toISOString().slice(0, 10)}`;

function getDailyLimit() {
  return Number(localStorage.getItem(LIMIT_KEY) || 5000);
}

function getUsedToday() {
  return Number(localStorage.getItem(USED_KEY) || 0);
}

function getDailyAvailable() {
  return Math.max(0, getDailyLimit() - getUsedToday());
}


function getReceipts() {
  try { return JSON.parse(localStorage.getItem(RECEIPTS_KEY) || "[]"); }
  catch { return []; }
}

function saveStoredReceipt(receipt) {
  const receipts = getReceipts();
  receipts.unshift(receipt);
  localStorage.setItem(RECEIPTS_KEY, JSON.stringify(receipts.slice(0, 50)));
}

function escapeHtml(value = "") {
  return String(value).replace(/[&<>'"]/g, char => ({"&":"&amp;","<":"&lt;",">":"&gt;","'":"&#39;",'"':"&quot;"}[char]));
}

function maskPixKey(value = "") {
  const text = String(value);
  if (text.includes("@")) {
    const [name, domain] = text.split("@");
    return `${name.slice(0,2)}***@${domain}`;
  }
  if (text.length > 6) return `${text.slice(0,3)}***${text.slice(-3)}`;
  return text;
}

function openReceipt(receipt) {
  activeReceipt = receipt;
  receiptContent.innerHTML = `
    <div class="receipt-success">✓</div>
    <h2 class="receipt-title" id="receiptTitle">Transferência realizada</h2>
    <div class="receipt-amount">${money(receipt.amount)}</div>
    <div class="receipt-divider"></div>
    <div class="receipt-section-title">Dados da transferência</div>
    <div class="receipt-row"><span>Destinatário</span><strong>${escapeHtml(receipt.recipient)}</strong></div>
    <div class="receipt-row"><span>Instituição</span><strong>${escapeHtml(receipt.institution || "ConsorPay")}</strong></div>
    <div class="receipt-row"><span>Chave Pix</span><strong>${escapeHtml(maskPixKey(receipt.pixKey || receipt.recipient))}</strong></div>
    <div class="receipt-row"><span>Data e hora</span><strong>${escapeHtml(receipt.dateTime)}</strong></div>
    <div class="receipt-row"><span>Status</span><strong style="color:#159957">Concluído</strong></div>
    <div class="receipt-row"><span>Descrição</span><strong>${escapeHtml(receipt.description || "Transferência Pix")}</strong></div>
    <div class="receipt-id"><span>ID da transação</span><code>${escapeHtml(receipt.id)}</code></div>
    <p class="receipt-note">Comprovante emitido pelo ambiente de simulação ConsorPay. Nenhum valor real foi movimentado.</p>`;
  receiptModal.classList.add("open");
  receiptModal.setAttribute("aria-hidden", "false");
}

function closeReceiptModal() {
  receiptModal.classList.remove("open");
  receiptModal.setAttribute("aria-hidden", "true");
}

async function loadTransactions(query = "") {
  const response = await fetch(`/api/transactions?q=${encodeURIComponent(query)}`);
  const apiTransactions = await response.json();
  const localTransactions = getReceipts().map(receipt => ({
    id: receipt.id,
    type: "out",
    title: "Pix enviado",
    description: `Para ${receipt.recipient}`,
    value: receipt.amount,
    receipt
  }));
  const normalized = query.trim().toLowerCase();
  const transactions = [...localTransactions, ...apiTransactions].filter(item =>
    !normalized || `${item.title} ${item.description}`.toLowerCase().includes(normalized)
  );

  transactionList.innerHTML = transactions.map(item => `
    <article class="transaction ${item.receipt ? "clickable" : ""}" ${item.receipt ? `data-receipt-id="${item.id}"` : ""}>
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

  document.querySelectorAll("[data-receipt-id]").forEach(row => {
    row.addEventListener("click", () => {
      const receipt = getReceipts().find(item => item.id === row.dataset.receiptId);
      if (receipt) openReceipt(receipt);
    });
  });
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
          <div style="display:flex;justify-content:space-between;gap:12px;margin-bottom:14px;padding:12px;border-radius:14px;background:#11161d">
            <span style="color:#9da4ad">Limite diário disponível</span>
            <strong id="availableLimit">${money(getDailyAvailable())}</strong>
          </div>
          <label>Destinatário</label>
          <input name="recipient" required placeholder="Nome ou chave Pix" style="width:100%;margin:8px 0 12px;padding:12px;border-radius:12px;border:1px solid #2d3239;background:#0f1216;color:white">
          <label>Valor</label>
          <input name="amount" required type="number" min="0.01" step="0.01" placeholder="0,00" style="width:100%;margin:8px 0 12px;padding:12px;border-radius:12px;border:1px solid #2d3239;background:#0f1216;color:white">
          <button style="width:100%;padding:14px;border:0;border-radius:14px;background:#5ba6ff;color:#06101a;font-weight:700">Enviar</button>
        </form>
      `;

      document.getElementById("pixForm").addEventListener("submit", async e => {
        e.preventDefault();
        const data = new FormData(e.target);

        const amount = Number(data.get("amount"));
        const available = getDailyAvailable();

        if (!Number.isFinite(amount) || amount <= 0) {
          demoPanel.innerHTML = "<strong>Valor inválido</strong><br>Informe um valor maior que zero.";
          return;
        }

        // Cenário demonstrativo solicitado: limite mensal do Pix já utilizado.
        const monthlySpent = 20000;
        demoPanel.innerHTML = `
          <div class="pix-limit-error">
            <div class="pix-limit-error-icon">!</div>
            <h3>Limite mensal atingido</h3>
            <p>Não foi possível realizar este Pix porque o limite mensal da conta já foi utilizado.</p>
            <div class="pix-limit-summary">
              <span>Valor utilizado no mês</span>
              <strong>${money(monthlySpent)}</strong>
            </div>
            <div class="pix-limit-summary">
              <span>Disponível para enviar</span>
              <strong>${money(0)}</strong>
            </div>
            <small>O limite será renovado no próximo mês. Para mais informações, acesse a opção Limite Pix.</small>
            <button id="backToPixForm" class="pix-limit-error-button">Entendi</button>
          </div>`;
        document.getElementById("backToPixForm").addEventListener("click", () => {
          document.querySelector('[data-pix="transferir"]').click();
        });
        return;

        const response = await fetch("/api/pix/simulate", {
          method: "POST",
          headers: {"Content-Type": "application/json"},
          body: JSON.stringify({
            recipient: data.get("recipient"),
            amount
          })
        });

        const result = await response.json();
        if (result.ok) {
          localStorage.setItem(USED_KEY, String(getUsedToday() + result.amount));
          const now = new Date();
          const receipt = {
            id: result.id,
            recipient: result.recipient,
            pixKey: result.recipient,
            amount: result.amount,
            institution: "ConsorPay",
            description: "Transferência Pix",
            dateTime: now.toLocaleString("pt-BR"),
            createdAt: now.toISOString()
          };
          saveStoredReceipt(receipt);
          demoPanel.innerHTML = `<strong>Envio realizado</strong><br>${money(result.amount)} para ${escapeHtml(result.recipient)}<br><br><button id="openLatestReceipt" style="width:100%;padding:14px;border:0;border-radius:14px;background:#5ba6ff;color:#06101a;font-weight:700">Ver comprovante</button>`;
          document.getElementById("openLatestReceipt").addEventListener("click", () => openReceipt(receipt));
          loadTransactions(searchInput.value);
          setTimeout(() => openReceipt(receipt), 350);
        } else {
          demoPanel.innerHTML = `<strong>Não foi possível enviar</strong><br>${result.message}`;
        }
      });

      return;
    }

    if (type === "limite") {
      demoPanel.innerHTML = `
        <form id="limitForm">
          <label>Limite diário do Pix</label>
          <input name="limit" required type="number" min="0" step="0.01" value="${getDailyLimit()}" style="width:100%;margin:8px 0 12px;padding:12px;border-radius:12px;border:1px solid #2d3239;background:#0f1216;color:white">
          <div style="display:flex;justify-content:space-between;margin-bottom:14px;color:#9da4ad">
            <span>Usado hoje</span><strong>${money(getUsedToday())}</strong>
          </div>
          <button style="width:100%;padding:14px;border:0;border-radius:14px;background:#5ba6ff;color:#06101a;font-weight:700">Salvar limite</button>
        </form>
      `;

      document.getElementById("limitForm").addEventListener("submit", e => {
        e.preventDefault();
        const limit = Number(new FormData(e.target).get("limit"));
        if (!Number.isFinite(limit) || limit < 0) {
          demoPanel.innerHTML = "<strong>Limite inválido</strong><br>Informe um valor igual ou maior que zero.";
          return;
        }
        localStorage.setItem(LIMIT_KEY, String(limit));
        demoPanel.innerHTML = `<strong>Limite atualizado</strong><br>Seu limite diário do Pix agora é ${money(limit)}.<br><span style="color:#9da4ad">Disponível hoje: ${money(getDailyAvailable())}</span>`;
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


closeReceipt.addEventListener("click", closeReceiptModal);
receiptModal.addEventListener("click", event => { if (event.target === receiptModal) closeReceiptModal(); });
receiptHome.addEventListener("click", () => { closeReceiptModal(); closePixModal(); window.scrollTo({top:0, behavior:"smooth"}); });
saveReceipt.addEventListener("click", () => window.print());
shareReceipt.addEventListener("click", async () => {
  if (!activeReceipt) return;
  const text = `Comprovante Pix\nValor: ${money(activeReceipt.amount)}\nDestinatário: ${activeReceipt.recipient}\nData: ${activeReceipt.dateTime}\nID: ${activeReceipt.id}`;
  try {
    if (navigator.share) await navigator.share({ title: "Comprovante Pix", text });
    else {
      await navigator.clipboard.writeText(text);
      shareReceipt.textContent = "Copiado!";
      setTimeout(() => shareReceipt.textContent = "Compartilhar", 1600);
    }
  } catch (error) {
    if (error.name !== "AbortError") alert("Não foi possível compartilhar o comprovante.");
  }
});
