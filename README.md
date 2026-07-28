# ConsorPay para Coolify

Projeto de demonstração com:

- painel estilo aplicativo financeiro;
- saldo e extrato;
- busca de transações;
- área Pix simulada;
- comprovante integrado após cada envio;
- histórico local de comprovantes clicáveis;
- compartilhar comprovante e salvar em PDF pelo navegador;
- API Express;
- endpoint de webhook do Asaas;
- Dockerfile e docker-compose;
- PWA básica.

## Deploy no Coolify

### Opção 1: GitHub

1. Extraia o ZIP.
2. Crie um repositório no GitHub.
3. Envie todos os arquivos.
4. No Coolify, clique em **New Resource**.
5. Escolha **Public Repository** ou **Private Repository**.
6. Selecione o repositório.
7. Em Build Pack, escolha **Dockerfile**.
8. Porta: `3000`.
9. Adicione o domínio.
10. Clique em **Deploy**.

### Opção 2: Docker Compose

No Coolify, crie um recurso do tipo **Docker Compose** e use o arquivo `docker-compose.yml`.

## Variáveis

Cadastre no Coolify:

```env
NODE_ENV=production
PORT=3000
ASAAS_ENVIRONMENT=sandbox
ASAAS_API_KEY=sua_chave
ASAAS_WEBHOOK_TOKEN=um_token_forte
```

## Webhook Asaas

Depois do deploy, a URL será:

```text
https://seu-dominio.com/api/asaas/webhook
```

Use o mesmo valor de `ASAAS_WEBHOOK_TOKEN` no Asaas e no Coolify.

## Teste

Abra:

```text
https://seu-dominio.com/api/health
```

Deve retornar `"ok": true`.

## Aviso

As operações Pix deste projeto são apenas simuladas. A integração real com pagamentos deve validar autenticação, permissões, idempotência, assinatura de webhook e regras de segurança antes de entrar em produção.
