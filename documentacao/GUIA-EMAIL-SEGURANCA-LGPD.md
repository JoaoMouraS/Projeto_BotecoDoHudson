# Guia: e-mails (Brevo), segurança do Supabase e LGPD

Guia prático do Boteco do Hudson. Cada seção explica **o que fazer** e **por quê**.

---

## Parte 1 — E-mails com o Brevo

O site já monta os e-mails (visual da marca, botão, banner do evento ou da capa do
aniversário, rodapé com privacidade). O Brevo só **entrega**. Tipos de e-mail que o site envia:

| Etiqueta (tag) | Quando sai | Para quem |
|---|---|---|
| `verificacao` | Cadastro / "reenviar link" | Quem criou a conta |
| `senha` | "Trocar senha" no perfil ou "Esqueci a senha" | Dono da conta |
| `reserva` | Reserva criada, com o link para mandar no grupo do WhatsApp | Anfitrião |
| `convite` | Amigo retirou convite: link para confirmar presença | Convidado |
| `ingresso` | Presença confirmada: ingresso com QR code | Convidado |
| `mesa-liberada` | Meta de confirmados atingida | Anfitrião |

Cada e-mail sai com o cabeçalho `X-Mailin-Tag`. No Brevo dá para filtrar relatórios e logs
por essa etiqueta: é isso que deixa tudo **organizado**.

### Passo 1 — Domínio próprio (recomendado)

Por quê: e-mail enviado "em nome de" `@gmail.com` por outro serviço costuma cair no spam
ou ser recusado. Com um domínio seu (ex.: `botecodohudson.com.br`, cerca de R$ 40/ano no
Registro.br) os e-mails chegam na caixa de entrada e parecem profissionais.

### Passo 2 — Criar a conta

1. Crie a conta em **brevo.com** (o plano grátis envia até 300 e-mails por dia).
2. Ative a **verificação em duas etapas** (menu do seu perfil → Segurança).

### Passo 3 — Autenticar o domínio (SPF, DKIM, DMARC)

1. Menu do perfil → **Senders, Domains & Dedicated IPs** → aba **Domains** → **Add a domain**.
2. O Brevo mostra registros DNS: um código do Brevo (TXT), DKIM e DMARC.
3. No painel onde você comprou o domínio (Registro.br, Cloudflare...), crie esses registros
   **exatamente** como o Brevo mostrar.
4. Volte ao Brevo e clique em **Authenticate**. Pode levar de minutos a algumas horas.

O que cada um faz:
- **DKIM**: assina o e-mail, provando que saiu mesmo do seu domínio.
- **SPF**: lista quem pode enviar em nome do domínio.
- **DMARC**: diz ao Gmail e ao Outlook o que fazer com e-mails falsificados. Comece com
  `p=none` e, depois de uns dias sem problemas, troque para `p=quarantine`.

### Passo 4 — Remetente

Aba **Senders** → **Add a sender**:
- Nome: `Boteco do Hudson`
- E-mail: `nao-responda@seu-dominio.com.br` (ou `contato@`, se quiser receber respostas)

### Passo 5 — Chave SMTP

1. Menu do perfil → **SMTP & API** → aba **SMTP** → **Generate a new SMTP key**.
2. Copie a chave **na hora**: ela só aparece uma vez. Trate como senha.
3. Anote o **login SMTP** que aparece na tela (algo como `xxxxxx@smtp-brevo.com`).

### Passo 6 — Configurar no projeto

No `backend/api/.env` (e, em produção, nas variáveis da hospedagem):

```
MAIL_HOST=smtp-relay.brevo.com
MAIL_PORT=587
MAIL_USERNAME=<login SMTP do passo 5>
MAIL_PASSWORD=<chave SMTP do passo 5>
MAIL_FROM=Boteco do Hudson <nao-responda@seu-dominio.com.br>
APP_URL=https://seu-dominio.com.br     # em dev: http://localhost:5173
```

> O `MAIL_FROM` precisa ser o mesmo remetente cadastrado no passo 4.
> O `APP_URL` define para onde os botões dos e-mails apontam.

### Passo 7 — Testar e acompanhar

1. Rode o backend e crie uma conta com seu e-mail: o e-mail de confirmação deve chegar.
2. No Brevo: **Transactional → Logs** mostra cada envio (entregue, aberto, rejeitado).
3. **Transactional → Statistics**: filtre por **tag** (`ingresso`, `convite`...) para ver,
   por exemplo, quantos ingressos foram enviados na semana.

**Dica de segurança:** se o Brevo oferecer "click tracking" (rastreamento de cliques), deixe
**desligado** para os e-mails transacionais. Com ele ligado, os links de confirmação e de
troca de senha passam pelos servidores do Brevo antes de chegar ao site.

---

## Parte 2 — Supabase sem vazamento

### Como o site já protege o banco

- O site **não usa** a API pública do Supabase (a "chave publishable"). Só o backend acessa
  o banco, com usuário e senha que ficam no `.env`.
- As tabelas do site ficam no schema **`boteco`**, que não é exposto pela API do Supabase.
- RLS (Row Level Security) está ligado em todas as tabelas, sem nenhuma regra de acesso
  liberado. Mesmo que alguém exponha o schema por engano, nada sai.
- As roles públicas do Supabase (`anon` e `authenticated`) não têm permissão nem para
  **entrar** no schema `boteco`.

Auditoria feita em 26/11/2026 (somente leitura):

| Verificação | Resultado |
|---|---|
| RLS ligado nas tabelas do site | ✅ todas |
| `anon`/`authenticated` acessam `boteco`? | ✅ não |
| Senhas guardadas em texto? | ✅ nenhuma (3 de 3 em hash BCrypt) |
| Tabela `public.gallery_photos` | ✅ só leitura de fotos publicadas |
| **Storage: upload sem login** | ❌ **qualquer pessoa pode enviar arquivos** |
| **Storage: listagem de `profile-images`** | ❌ **qualquer pessoa pode listar** |

### Passo 1 — Corrigir o Storage (importante)

Hoje existe uma regra que deixa **qualquer pessoa, sem login**, enviar arquivos sem limite
de tamanho ou de tipo para `event-images` e `profile-images`. Alguém pode usar isso para
hospedar arquivos maliciosos no seu projeto ou estourar sua cota. O site **não usa** o
Storage (as fotos ficam no banco, tratadas pelo backend).

No Supabase: **SQL Editor** → **New query** → cole e rode:

```sql
-- 1) Ninguém anônimo envia arquivo
drop policy if exists "Uploads de imagens do site" on storage.objects;

-- 2) Bucket público já serve o arquivo pela URL pública sem precisar de policy.
--    A policy de SELECT só servia para LISTAR tudo o que há no bucket. Remova:
drop policy if exists "Imagens publicas podem ser lidas" on storage.objects;

-- 3) Limite de tamanho (5 MB) e só imagens
update storage.buckets
   set file_size_limit = 5242880,
       allowed_mime_types = array['image/jpeg', 'image/png', 'image/webp']
 where id in ('gallery', 'event-images', 'profile-images');
```

Depois disso, as imagens da galeria continuam abrindo pela URL pública, mas ninguém lista,
envia ou apaga arquivos. Se no futuro algum sistema precisar enviar arquivos, ele deve usar
a chave secreta **no servidor**, nunca no navegador.

Os buckets `profile-images` e `event-images` estão vazios e o site não os usa: se nada mais
depender deles, apague em **Storage** → bucket → **Delete bucket**.

### Passo 2 — Desligar o que não é usado

- **Settings → API (Data API):** se nada usa a API REST do Supabase, desative-a. A tabela
  `gallery_photos` sugere que algum sistema lê a galeria por ela; confirme antes.
  Se precisar mantê-la, deixe em "Exposed schemas" **só** `public` (nunca `boteco`).
- **Chaves de API:** a chave **secret / service_role** dá acesso total ao banco. Ela nunca
  pode aparecer no frontend, no git ou em print.

### Passo 3 — Conexão e acesso

- **Database → Settings → SSL Configuration:** ative **Enforce SSL**. O backend já usa
  `sslmode=require`.
- **Network Restrictions** (opcional): libere só o IP do servidor do site e o seu. Ajuda
  muito, mas exige IP fixo na hospedagem.
- **Senha do banco:** só no `.env` e nas variáveis da hospedagem. Se ela aparecer em algum
  lugar, troque em **Database → Settings → Reset database password** e atualize o `.env`.

### Passo 4 — Conta e monitoramento

- Ative a **verificação em duas etapas** na conta do Supabase (e também no GitHub, no
  Brevo, no Sympla e no registro do domínio).
- Abra **Advisors → Security Advisor** de vez em quando e resolva os avisos.
- **Backups:** confira em **Database → Backups** a política do seu plano.

### Passo 5 — Região do servidor (LGPD)

O projeto atual está em **ca-central-1 (Canadá)**. A LGPD permite guardar dados fora do Brasil
(art. 33), mas guardar no Brasil é mais simples. Enquanto o banco só tem dados de teste, vale
criar um projeto novo na região **South America (São Paulo)** e trocar as variáveis
`SUPABASE_DB_*` no `.env`. O Flyway recria todas as tabelas sozinho na primeira execução.

---

## Parte 3 — LGPD no site

| Exigência | Como o site atende |
|---|---|
| Transparência (art. 6º, 9º) | Página **/privacidade** com dados, finalidades, bases legais, prazos e contato |
| Consentimento registrado | Cadastro exige "Li e aceito"; guarda **data e versão** do aceite |
| Minimização (art. 6º, III) | WhatsApp, aniversário e fotos são opcionais; o link público mostra só primeiros nomes |
| Acesso e portabilidade (art. 18) | Perfil → **Baixar meus dados** (arquivo JSON) |
| Correção (art. 18) | Perfil → Meus dados |
| Eliminação (art. 18) | Perfil → **Excluir minha conta** (apaga conta, fotos e reservas) |
| Retenção limitada (art. 15/16) | Rotina diária apaga ou anonimiza dados antigos (prazos abaixo) |
| Segurança (art. 46) | BCrypt, HTTPS, cookie HttpOnly, CSRF, limite de tentativas, banco fechado, fotos sem metadados |
| Cookies | Só essenciais (sessão e proteção CSRF): não precisa de banner |

Prazos (configuráveis em `application.properties`, prefixo `app.lgpd`):
- conta que nunca confirmou o e-mail: apagada em 30 dias;
- convite não confirmado: apagado quando o link vence;
- nome, e-mail e WhatsApp de convidados: anonimizados 180 dias após a reserva;
- reservas e fotos de capa: apagadas 2 anos após a data.

**O que só você pode fazer:**
1. Preencher os campos `[PREENCHER]` da Política de Privacidade
   (`frontend/src/pages/Privacidade/Privacidade.jsx`): razão social, CNPJ, e-mail do
   encarregado, região do banco e hospedagem.
2. Pedir para um advogado revisar o texto antes de publicar. Este guia não é parecer jurídico.
3. Ao mudar o texto da política, atualizar `VERSAO_PRIVACIDADE` no `UsuarioController`.
4. Ter um plano de incidente: se houver vazamento com risco aos titulares, comunicar a ANPD
   e as pessoas afetadas (art. 48).

---

## Parte 4 — GitHub

Em 24/12/2026 o histórico do repositório foi limpo com `git filter-repo`:
- o `backend/api/.env` foi removido de **todos** os commits;
- a senha antiga do admin, o segredo antigo do JWT e o e-mail pessoal viraram `***REMOVIDO***`.

Nenhum segredo **atual** (senha do banco, JWT, token do Sympla) chegou a ir para o git.

Cuidados que continuam valendo:
- se você usou a senha antiga do admin em **qualquer outro lugar** (e-mail, redes sociais), troque lá;
- ative em **Settings → Code security** o *Secret scanning* e o *Push protection*: o GitHub
  bloqueia o push se você tentar enviar uma senha ou chave;
- quem já tinha clonado o projeto precisa clonar de novo (os commits mudaram de código);
- o GitHub ainda pode guardar cópias antigas por algum tempo (cache de pull requests). Para
  apagar de vez, abra um chamado em **support.github.com** → "Remove sensitive data" e informe
  os commits antigos.
