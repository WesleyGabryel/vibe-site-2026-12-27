<p align="center"><img src="./docs/banner.svg" width="100%" alt="Momentum — Painel pessoal de produtividade, bem-estar e hábitos com metas, Pomodoro, hidratação e o companheiro Mô."></p>

# Momentum

Painel pessoal de produtividade, bem-estar e hábitos com metas, Pomodoro, hidratação e o companheiro Mô.

[![Verificações](https://github.com/WesleyGabryel/vibe-site-2026-12-27/actions/workflows/checks.yml/badge.svg)](https://github.com/WesleyGabryel/vibe-site-2026-12-27/actions/workflows/checks.yml)

**Tecnologias:** HTML, CSS, JavaScript, Supabase (configuração opcional), extensão Chromium

## Começar

[Abrir Momentum](https://wesleygabryel.github.io/vibe-site-2026-12-27/)

Na raiz, execute:

```bash
python3 -m http.server 8080
```

Abra [http://localhost:8080](http://localhost:8080). Para testar recursos que precisam de HTTPS, use a publicação HTTPS ou localhost.

## O que explorar

- Tarefas, metas, foco e sessões Pomodoro.
- Hidratação, hábitos, jornada de acompanhamento voluntário e XP.
- Mô animado com reações às atividades.
- Registro e organização financeira sem integração bancária.
- Login/salvamento na nuvem dependem de [configuração do Supabase](./supabase/README.md). O estado sem configuração fica local; a jornada privada permanece local.
- O escudo digital usa uma extensão Chromium opcional, instalada manualmente, e orientações de DNS. Não há bloqueio universal de todos os navegadores nem comprovação automática de abstinência.
- Doações via Pix não têm confirmação automática por este site; confirme o destinatário no app do banco antes de concluir.

[Acompanhar versões](https://github.com/WesleyGabryel/vibe-site-2026-12-27/releases)

## Créditos e contexto

Projeto independente; não é tratamento de saúde nem ferramenta de diagnóstico.

## Qualidade

O workflow de [verificações](https://github.com/WesleyGabryel/vibe-site-2026-12-27/actions/workflows/checks.yml) acompanha mudanças no repositório. As verificações automatizadas não equivalem a testes completos de uso.

[Inspecionar o código e histórico](https://github.com/WesleyGabryel/vibe-site-2026-12-27/commits/main) · [Relatar um problema](https://github.com/WesleyGabryel/vibe-site-2026-12-27/issues)

## Mô e privacidade

- A extensão local `assets/mo-escudo.zip` limita domínios e terminações; instruções disponíveis na aplicação. O site não pode impor proteção em outros dispositivos.
- Registrar a meta do dia é uma ação manual; recomeços não apagam o XP acumulado. A jornada é isolada por conta no navegador.
- Dados da conta e progresso sincronizável dependem de Supabase. Antes da primeira sincronização, exporte uma cópia dos dados importantes. Consulte [limitações de sincronização](./supabase/README.md).
