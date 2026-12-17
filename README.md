# Sistema de relatórios do NUTEC

Sistema web para organização de tarefas, manutenções tecnológicas e geração de relatórios da equipe do NUTEC.

## O que já está disponível

- Identidade visual alinhada à logo do NUTEC (modo claro e modo escuro)
- Login com conta Google via Firebase Authentication
- **Banco de dados compartilhado em tempo real via Cloud Firestore** (`services`, `equipment` e `members`)
- Painel com indicadores, atividades recentes, próximas revisões e resumo da equipe
- Ordens de serviço com responsável, equipamento, datas, especificações e anexos (fotos otimizadas automaticamente)
- Cadastro de equipamentos e integrantes (com e-mail Google opcional)
- Relatórios com exportação CSV e impressão

## Configuração do Firebase (Auth + Firestore)

O app Web do projeto `relatorio-nutec` já está configurado em `firebase-config.js`. Para deixar tudo funcionando na nuvem:

1. **Authentication**:
   - Ative **Authentication → Sign-in method → Google**.
   - Em **Authentication → Settings → Authorized domains**, garanta que o domínio publicado (ex.: `ujoaocarlos.github.io`) esteja autorizado.
2. **Cloud Firestore**:
   - No Firebase Console, abra **Build → Firestore Database** e clique em **Create database** (modo produção, região `southamerica-east1` recomendada).
   - Na aba **Rules** do Firestore, cole o conteúdo de `firestore.rules` e clique em **Publish**.

## Próximas etapas planejadas

- **Etapa 2**: Controle real de acesso por perfil (Administrador vs. Estagiários) validado nas regras do Firestore, bloqueando contas Google de fora da equipe.
- **Etapa 3**: Filtros avançados nos relatórios (período, responsável, tipo e status), tipos de tarefa voltados à manutenção tecnológica e layout de impressão oficial do setor.
