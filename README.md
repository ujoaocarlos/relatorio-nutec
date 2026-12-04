# Sistema de relatórios do NUTEC

Protótipo web para registrar revisões, manutenções e ajustes do setor.

## Acesso com Google

O login usa Firebase Authentication com o provedor Google. Para ativá-lo:

1. Crie um projeto Firebase e registre um app Web.
2. No Firebase Console, ative **Authentication → Sign-in method → Google**.
3. Em **Authentication → Settings → Authorized domains**, inclua o domínio HTTPS em que o site será publicado.
4. Copie apiKey, authDomain, projectId e appId do app Web para firebase-config.js, substituindo os valores PREENCHER_....
5. Publique o site em HTTPS. Abrir index.html como arquivo local não é suficiente para o fluxo OAuth.

O objeto firebaseConfig contém identificadores do projeto, não uma chave de conta de serviço. Nunca coloque neste repositório credenciais privadas de conta de serviço.

## O que já está disponível

- Painel com indicadores e resumo da equipe
- Ordens de serviço com responsável, equipamento, datas, especificações e anexos
- Cadastro de equipamentos e integrantes
- Relatórios com exportação CSV e impressão
- Tema claro e escuro
- Tela de login com Google preparada para configuração do Firebase

## Estado atual

O login Google ainda depende da criação e configuração do projeto Firebase. Depois do login, os registros continuam salvos apenas no navegador; eles ainda não são compartilhados entre a equipe. O PIN administrativo existente também não substitui autorização real.

Antes de usar dados reais do NUTEC, a próxima etapa deve restringir quais contas podem entrar, implementar perfis com regras verificadas no servidor e migrar os registros e anexos para armazenamento compartilhado.