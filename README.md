# Bot de Notícias de Futebol 🤖⚽

Bot em Node.js que monitora feeds RSS de futebol e envia notícias automaticamente para um grupo do WhatsApp via **Evolution API**.

---

## 1. Instalação

```bash
npm install
```

---

## 2. Configurar o `.env`

Copie o arquivo de exemplo e preencha com suas credenciais:

```bash
cp .env.example .env
```

Edite o `.env`:

| Variável | Descrição |
|---|---|
| `EVOLUTION_API_URL` | URL da sua instância da Evolution API (ex: `https://evolution.seudominio.com`) |
| `EVOLUTION_API_KEY` | Chave de API gerada no painel da Evolution |
| `EVOLUTION_INSTANCE` | Nome da instância que você criou na Evolution |
| `GRUPO_ID` | ID do grupo do WhatsApp no formato `120363XXXXXX@g.us` |
| `INTERVALO_MINUTOS` | De quantos em quantos minutos busca notícias (padrão: `15`) |
| `MAX_NOTICIAS_POR_CICLO` | Máximo de mensagens por ciclo (padrão: `5`) |

---

## 3. Descobrir o ID do grupo

Você tem 3 opções:

**Opção A — Via endpoint da Evolution:**
```
GET {EVOLUTION_API_URL}/group/fetchAllGroups/{EVOLUTION_INSTANCE}
Header: apikey: {EVOLUTION_API_KEY}
```
Procure pelo nome do grupo e copie o valor do campo `id` (termina em `@g.us`).

**Opção B — Via webhook:**  
Configure um webhook na Evolution e mande uma mensagem no grupo. O ID aparece no payload como `remoteJid`.

**Opção C — Script auxiliar:**  
Crie um arquivo `listarGrupos.js` na raiz com o conteúdo abaixo e rode com `node listarGrupos.js`:
```js
require('dotenv').config();
const axios = require('axios');
axios.get(
  `${process.env.EVOLUTION_API_URL}/group/fetchAllGroups/${process.env.EVOLUTION_INSTANCE}`,
  { headers: { apikey: process.env.EVOLUTION_API_KEY } }
).then(r => r.data.forEach(g => console.log(g.id, '-', g.subject)));
```

---

## 4. Rodar

```bash
npm start
```

Na primeira execução, o bot **marca todas as notícias atuais como vistas sem enviar** para evitar spam. A partir do segundo ciclo, apenas notícias novas são enviadas.

---

## 5. Rodar 24/7 em produção com PM2

```bash
npm install -g pm2
pm2 start src/index.js --name bot-futebol
pm2 save
pm2 startup
```

Úteis:
- `pm2 logs bot-futebol` — ver logs em tempo real
- `pm2 restart bot-futebol` — reiniciar
- `pm2 stop bot-futebol` — parar

---

## 6. Adicionar ou remover fontes RSS

Edite o array `fontes` em `src/config.js`:

```js
fontes: [
  { nome: 'Meu Site', url: 'https://meusite.com/feed.xml' },
  // ...
],
```

---

## 7. Ajustar palavras-chave da classificação

Edite `src/classifier.js` — cada categoria tem um array `palavras`. Adicione ou remova termos livremente. A classificação é case-insensitive.

---

## 8. Troubleshooting

| Problema | Solução |
|---|---|
| `❌ Variáveis de ambiente faltando` | Verifique se o `.env` existe e está preenchido corretamente |
| Mensagens não chegam no grupo | Confira o `GRUPO_ID` (deve terminar em `@g.us`) e se o WhatsApp está conectado na instância |
| Erro 401/403 da Evolution API | A `EVOLUTION_API_KEY` está errada ou expirada |
| Bot sendo banido / mensagens bloqueadas | Aumente o delay em `config.delayEntreMensagens` (atual: 3000ms) e reduza `MAX_NOTICIAS_POR_CICLO` |
| Feed RSS não carrega | A URL pode ter mudado. Teste a URL no navegador e atualize em `config.js` |
| Muitas mensagens de uma vez | Reduza `MAX_NOTICIAS_POR_CICLO` no `.env` |
