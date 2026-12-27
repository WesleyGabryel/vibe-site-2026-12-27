# Configurar login e salvamento automático (Supabase)
1. No Supabase, abra seu projeto e entre em **SQL Editor**. Execute o conteúdo de `supabase/schema.sql`.
2. Em **Authentication → Providers → Email**, habilite login por e-mail/senha e confirmação por e-mail, conforme sua preferência.
3. Em **Project Settings → API** (ou **Connect**), copie a **Project URL** e a chave **publishable/anon**. Cole ambas em `supabase-config.js`. Essas duas informações são públicas por definição; **nunca** use `service_role`, secret key ou senha do banco.
4. Em **Authentication → URL Configuration**, adicione `https://wesleygabryel.github.io/vibe-site-2026-12-27/` às URLs de redirecionamento permitidas e ajuste Site URL se necessário.
5. Publique os arquivos pelo GitHub Pages. Crie sua conta no painel e faça login.

O salvamento na nuvem só é ativado após esses passos. Até lá, os dados existentes continuam no navegador. No primeiro login, se houver dados locais e remotos diferentes, o sistema pergunta qual conjunto manter; exporte uma cópia antes de fazer alterações importantes.

**Limites:** sincronização simples por último salvamento, não resolve edições simultâneas em dois dispositivos. Sem integração bancária. O login não concede acesso a contas financeiras.
