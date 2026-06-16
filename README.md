# Corrida dos Bares — Sistema de Inscrições

Sistema de cadastro de participantes, controle de pagamento (pago/pendente),
contagem de inscritos e mais — feito para a **Corrida dos Bares (Carolina - MA)**.

Funciona como um site, que pode ser instalado no celular como app (PWA),
com os dados salvos num banco de dados real (Supabase), acessível de
qualquer dispositivo.

---

## 1. Criar o banco de dados (Supabase) — gratuito

1. Acesse [supabase.com](https://supabase.com) e crie uma conta gratuita.
2. Clique em **New Project**. Escolha um nome (ex: `corrida-dos-bares`) e uma senha (guarde-a).
3. Aguarde o projeto ser criado (1-2 minutos).
4. No menu lateral, vá em **SQL Editor** > **New query**.
5. Abra o arquivo `supabase_setup.sql` deste projeto, copie todo o conteúdo,
   cole no editor e clique em **Run**. Isso cria a tabela `participants` com
   as colunas: nome, telefone, número de peito, tamanho de camisa e status.
6. Vá em **Project Settings** (ícone de engrenagem) > **API**.
   Você vai precisar de dois valores:
   - **Project URL** (algo como `https://xxxxx.supabase.co`)
   - **anon public key** (uma chave longa)

---

## 1.1 Criar usuários da equipe organizadora (login)

O sistema agora exige login para acessar e editar a lista de inscritos.

1. No painel do Supabase, vá em **Authentication** > **Users**.
2. Clique em **Add user** > **Create new user**.
3. Preencha **email** e **password** (defina uma senha forte) para cada
   pessoa da organização que terá acesso.
4. Marque a opção **Auto Confirm User** (se disponível), para que o login
   funcione imediatamente sem confirmação de e-mail.
5. Repita para cada membro da equipe.

Esses serão o e-mail e senha usados para entrar no sistema.

> Se o login der erro de "e-mail não confirmado", vá em
> **Authentication > Providers > Email** e desative **Confirm email**,
> ou confirme manualmente o usuário criado.

---

## 2. Configurar o projeto localmente

1. Instale o [Node.js](https://nodejs.org) (versão 18 ou superior), se ainda não tiver.
2. Extraia/baixe esta pasta do projeto.
3. Na raiz do projeto, crie um arquivo chamado **`.env`** (copie de `.env.example`)
   e cole os valores do Supabase:

   ```
   VITE_SUPABASE_URL=https://xxxxx.supabase.co
   VITE_SUPABASE_ANON_KEY=sua-chave-anon-aqui
   ```

4. Abra um terminal na pasta do projeto e execute:

   ```bash
   npm install
   npm run dev
   ```

5. Acesse o endereço mostrado no terminal (geralmente `http://localhost:5173`).
   O sistema já estará salvando os dados direto no Supabase.

---

## 3. Subir para o GitHub

1. Crie uma conta no [GitHub](https://github.com) (se ainda não tiver).
2. Crie um novo repositório (ex: `corrida-dos-bares`), **sem** marcar
   "Add a README" (já temos um).
3. Na pasta do projeto, execute:

   ```bash
   git init
   git add .
   git commit -m "Sistema de inscrições - Corrida dos Bares"
   git branch -M main
   git remote add origin https://github.com/SEU-USUARIO/corrida-dos-bares.git
   git push -u origin main
   ```

   > O arquivo `.env` **não** será enviado (está no `.gitignore`), pois
   > contém suas chaves privadas. Isso é correto e esperado.

---

## 4. Hospedar gratuitamente (Vercel)

1. Acesse [vercel.com](https://vercel.com) e crie uma conta (pode usar login do GitHub).
2. Clique em **Add New** > **Project** e selecione o repositório `corrida-dos-bares`.
3. Na tela de configuração, abra **Environment Variables** e adicione:
   - `VITE_SUPABASE_URL` → (sua URL do Supabase)
   - `VITE_SUPABASE_ANON_KEY` → (sua chave anon do Supabase)
4. Clique em **Deploy**. Em ~1 minuto você terá um link público, por exemplo:

   ```
   https://corrida-dos-bares.vercel.app
   ```

5. Toda vez que você der `git push`, o site é atualizado automaticamente.

---

## 5. Usar no celular (instalar como app)

1. Abra o link do Vercel no navegador do celular (Chrome no Android, Safari no iPhone).
2. **Android (Chrome):** toque no menu (⋮) > **Adicionar à tela inicial** / **Instalar app**.
3. **iPhone (Safari):** toque no ícone de compartilhar > **Adicionar à Tela de Início**.
4. Um ícone do "Corrida dos Bares" vai aparecer na tela do celular, abrindo
   em tela cheia como um app nativo.

Como os dados ficam no Supabase (na nuvem), qualquer pessoa da organização
pode acessar o mesmo link em seu próprio celular e ver/editar a mesma lista
em tempo real (basta atualizar a página para ver alterações de outros).

---

## Funcionalidades

- Cadastro de corredores: nome, telefone, número de peito, tamanho de camisa
- Status de pagamento (Pago / Pendente) — clique no badge para alternar rapidamente
- Dashboard com total de inscritos, pagamentos OK e pendentes
- Busca por nome, número ou telefone
- Filtros: Todos / Pagos / Pendentes
- Edição e exclusão de cadastros
- Visual no tema da camiseta oficial do evento (azul/roxo + dourado)

---

## Próximos passos sugeridos

- Adicionar login (Supabase Auth) para restringir edições à equipe organizadora
- Exportar lista de inscritos em Excel/PDF
- Gerar etiquetas com número de peito para retirada de kits
- Adicionar campo de tamanho de evento (categoria, idade, etc.)
