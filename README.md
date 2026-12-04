# Sistema de relatórios do NUTEC

Protótipo web para registrar revisões, manutenções e ajustes do setor.

## Abrir

O sistema está no arquivo `index.html`. Baixe ou clone o repositório e abra esse arquivo em um navegador. Ainda não está publicado como um site.

## O que já está disponível

- Painel inicial com indicadores e resumo da equipe
- Ordens de serviço com responsável, equipamento, datas, especificações e anexos
- Cadastro de equipamentos e integrantes
- Relatórios com exportação CSV e impressão
- Alternância entre tema claro e escuro

## Estado atual e próxima etapa

Este protótipo guarda os dados e anexos no armazenamento local do navegador. Eles não são compartilhados entre pessoas ou computadores. O acesso de administrador atual apenas bloqueia controles na interface; não é autenticação segura.

Antes de registrar informações reais do NUTEC, precisamos implementar login individual, perfis de acesso e armazenamento compartilhado em um servidor.