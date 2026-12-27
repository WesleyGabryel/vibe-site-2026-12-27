# Momentum — Painel de Produtividade

Aplicativo estático para organizar tarefas, acompanhar metas e completar sessões de foco. Substitui a demonstração inicial de frases motivacionais por uma ferramenta útil.

## Funcionalidades

- Tarefas: criar, concluir, excluir e filtrar.
- Metas: definir objetivo numérico, registrar progresso, diminuir e excluir.
- Pomodoro: foco de 25 minutos, pausa de 5 minutos e histórico acumulado de sessões concluídas.
- Painel com indicadores e layout responsivo.
- Persistência no `localStorage` do navegador. **Não há sincronização entre dispositivos nem backup na nuvem.**

## Como usar

Abra `index.html` em um navegador ou publique a branch `main` pelo GitHub Pages (Settings → Pages → Deploy from a branch → main / root).

## Limitações

O cronômetro funciona enquanto a página estiver aberta; fechar ou atualizar a página interrompe a sessão. Dados locais podem ser apagados ao limpar o armazenamento do navegador. Não há login nem backend. Projeto gratuito, sem dependências externas.

## Mô e Minha jornada

- O mascote usa as nove expressões anime aprovadas, em um sprite WebP transparente; as reações mudam conforme água, desafios, tarefas, foco, registros e jornada. É responsivo e respeita redução de movimento.
- Cadastre hábitos personalizados. Confirme a meta do dia manualmente para ganhar 25 XP, uma vez por dia/hábito. A sequência considera os dias consecutivos confirmados; recomeços preservam XP e interrompem a sequência. Arquive/retome os hábitos e apague os dados privados se desejar.
- Dados da jornada são locais e isolados por ID de conta, sem envio ao Supabase. Não há sincronização entre dispositivos.
- Escudo digital: instruções do DNS familiar Cloudflare e extensão Chromium disponível no painel (`assets/mo-escudo.zip`). Instale manualmente usando o modo desenvolvedor. A extensão limita-se a terminações adultas e domínios escolhidos pelo usuário; DNS por categoria amplia a cobertura, mas não é infalível. O site não altera configurações externas nem lê histórico de navegação.
- A jornada não é ferramenta de diagnóstico ou tratamento.
