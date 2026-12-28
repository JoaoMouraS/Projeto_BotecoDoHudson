# Projeto Boteco do Hudson

Projeto desenvolvido para criar um site moderno e acolhedor para o Boteco do Hudson, reunindo informações sobre eventos, reservas, galeria de fotos e interação com os clientes.

## Sobre o projeto

O objetivo deste projeto é transformar o boteco em uma experiência digital completa, permitindo que os clientes conheçam o ambiente, acompanhem os eventos, reservem espaços e tenham acesso a conteúdos especiais do estabelecimento.

## Ideias e funcionalidades planejadas

### 1. Sistema de reservas
- Permitir que o cliente marque uma reserva informando a quantidade de pessoas.
- A reserva pode ter um número mínimo de participantes para ser efetivada, garantindo mais organização para o evento.
- Uma ideia futura é criar links específicos de reserva para cada evento ou comemoração, com a possibilidade de compra de ingressos ou confirmação de presença.

### 2. Galeria de fotos e reconhecimento facial
- As fotos tiradas no bar pelos fotógrafos podem ser enviadas para o site.
- O cliente poderá buscar suas fotos com a marca d’água do boteco.
- Caso queira a imagem sem marca d’água, pode ser oferecido um serviço extra com um valor sugerido de R$ 2,00 por imagem.
- O sistema também pode permitir a busca por Face ID ou foto do rosto, para localizar todas as fotos em que a pessoa aparece.

### 3. História e identidade do boteco
- O site pode contar a história do Boteco do Hudson para que os clientes conheçam mais sobre o local.
- Também pode incluir uma seção com a história dos funcionários, trazendo um toque humano e acolhedor.

### 4. Cardápio, eventos e comemorações
- Exibição dos pratos típicos e eventos futuros.
- Espaço dedicado para reservas de aniversários e comemorações especiais no local.

### 5. Atendimento e comunicação
- Implementação de um chatbot para atendimento via WhatsApp.
- Envio de notificações para clientes sobre eventos, confirmações e lembretes.

## Wireframes e referências visuais

A pasta de wireframes do projeto contém as telas iniciais da interface:

![Home](documentação/Wireframes/Homepage.png)

![Cardápio](documentação/Wireframes/Cardapio.png)

![Eventos](documentação/Wireframes/CronogramaEventos.png)

![Galeria de Fotos](documentação/Wireframes/Galeria.png)

![Reservas](documentação/Wireframes/Reserva.png)

![Reservas com Mapa de Mesas](documentação/Wireframes/ReservaComMapa.png)

![Dashboard Admin](documentação/Wireframes/Dashboard.png)

![Login Admin](documentação/Wireframes/Login.png)

## Como rodar localmente

Arquitetura: **React (frontend) → API Spring Boot (backend) → PostgreSQL no Neon**.
O frontend nunca acessa o banco direto; só a API conhece as credenciais.

1. **Backend**: copie `backend/api/.env.example` para `backend/api/.env` e preencha.
   Esse é o **único** `.env` do projeto.
   ```bash
   cd backend/api && ./mvnw spring-boot:run
   ```
   O Flyway cria/atualiza as tabelas no schema `boteco`. Sem SMTP configurado, os links
   de e-mail (confirmação, senha, convite) aparecem no console.
2. **Frontend** (não precisa de `.env`; o Vite repassa `/api` e `/c/` para a porta 8080):
   ```bash
   cd frontend && npm install && npm run dev
   ```
   Para testar no celular na mesma rede Wi-Fi: abra `http://IP-DO-COMPUTADOR:5173`
   e use `APP_URL=http://IP-DO-COMPUTADOR:5173` no `.env`.
3. **Testes** (PostgreSQL embutido, não tocam no banco da nuvem):
   ```bash
   cd backend/api && ./mvnw test
   ```

Regras de reserva (mínimos de pessoas, horário limite de chegada, mesas por evento)
ficam em `backend/api/src/main/resources/application.properties`, prefixo `app.reservas`.

## Publicar (link de convite funcionando em qualquer celular)

Passo a passo completo: [GUIA-PUBLICAR-SITE.md](documentacao/GUIA-PUBLICAR-SITE.md).

O `Dockerfile` na raiz gera **um único serviço**: o site React fica embutido no Spring,
então site e API respondem no mesmo endereço (necessário para o login por cookie).

1. Crie o serviço numa hospedagem que rode Docker (Render, Railway, Fly.io...) apontando para este repositório.
2. Cadastre as variáveis do `.env.example` no painel do serviço, com `APP_URL=https://seu-dominio`.
3. Configure um domínio com HTTPS. Os links de convite (`https://seu-dominio/c/...`)
   passam a abrir em qualquer celular, com prévia (foto e título) no WhatsApp.

## Guias

- [Colocar o site no ar (Neon, Render, domínio, Brevo, LGPD)](documentacao/GUIA-PUBLICAR-SITE.md)
- [E-mails (Brevo), segurança do banco e LGPD](documentacao/GUIA-EMAIL-SEGURANCA-LGPD.md)

## Status do projeto

Este README reúne as principais ideias e direções do projeto, servindo como base para o desenvolvimento do site.
