## [1.0.5] - 2025-08-28

### Corrigido
- Correção na importação de datas de planilhas Excel que resultavam em datas incorretas (ano 1969).
- Contas não aparecendo na visão "Contas da Semana" devido a erro na filtragem de datas.
- Card "Total Atrasado" mostrando valor incorreto (R$ 0) devido a erro na análise de datas para cálculo de contas vencidas.

### Adicionado
- Gráfico "Despesas por Tipo de Conta" na seção de Relatórios.
- Gráfico "Percentual de Contas por Empresa" na seção de Relatórios.

### Alterado
- Lógica de importação agora distingue entre `categoria` (da planilha) e `tipo` (estrutura de pagamento: Avulsa, Parcelado, Recorrente).
- Tabelas em "Contas a Pagar" e "Contas da Semana" agora exibem a coluna "Categoria".
- Gráfico "Despesas por Tipo" na seção de Relatórios renomeado para "Despesas por Categoria" e utiliza o novo campo `category`.
- Formato de data alterado para `dd-MM-yyyy` em todo o sistema.


# Histórico de Alterações

Todas as mudanças notáveis neste projeto serão documentadas neste arquivo.

O formato é baseado em [Mantenha um Changelog](https://keepachangelog.com/en/1.0.0/),
e este projeto adere ao [Versionamento Semântico](https://semver.org/spec/v2.0.0.html).

## [1.0.4] - 2025-08-28

### Corrigido
- Corrigido um bug que causava uma tela branca nas páginas de Empresas e Fornecedores devido a dados corrompidos no `localStorage` após a importação.
- Corrigida uma condição de corrida no fluxo de autenticação que exigia que os usuários fizessem login duas vezes para acessar o sistema.
- A importação de dados para empresas e fornecedores agora é insensível a maiúsculas e minúsculas para evitar a criação de duplicatas (ex: "Mabi" e "MABI").

### Adicionado
- Adicionada uma seção "Zona de Perigo" na página de Configurações, visível apenas para administradores.
- Implementada a funcionalidade para administradores limparem todos os dados da aplicação (contas, empresas, fornecedores) através de um diálogo de confirmação.

### Alterado
- Melhorada a acessibilidade dos componentes de diálogo em todo o aplicativo para cumprir com as diretrizes de `aria-describedby`.

## [1.0.3] - (Não lançado)

### Adicionado
- Sistema de hierarquia de usuários (Admin/Usuário).
- Página de "Configurações" visível apenas para administradores.
- Funcionalidade para administradores visualizarem e gerenciarem usuários.
- Nova seção "Contas da Semana" com visualização semanal e cards de resumo.
- Paginação, classificação e filtro de pesquisa na seção "Contas a Pagar".
- Campo de seleção de empresa no formulário de criação de contas a pagar.

### Alterado
- A seção "Contas a Pagar" agora exibe todas as contas (não mais apenas as da semana).
- O layout de roteamento foi refatorado para uma estrutura mais robusta e centralizada.
- Estilo dos botões de ação na tabela de contas a pagar aprimorado.
- Coluna "ID" removida da tabela de Contas Bancárias.

### Corrigido
- Adicionada confirmação de exclusão para contas a pagar.
- Persistência de dados para Contas Bancárias no `localStorage`.
- Botão "Adicionar Conta" na seção de Contas Bancárias agora funciona corretamente.

## [1.0.2] - 2025-08-27

### Adicionado
- Sistema de login e autenticação com Firebase, incluindo tela de login e rotas protegidas.
- Botão de "Sair" funcional.
- Seção de "Relatórios" com gráficos de total pago por mês e despesas por tipo.
- Pop-up para exibição do `CHANGELOG.md` ao clicar no número da versão.
- Geração automática de parcelas ao adicionar uma nova conta a pagar do tipo "Parcelado".
- Formulários em pop-up para adicionar novas Empresas e Fornecedores manualmente.
- Sistema para alterar o status da conta entre "a pagar" e "pago" na tela de contas.
- Campo para editar a data de vencimento ao editar uma conta.
- Cards de resumo financeiro (pago, pendente, atrasado) na visão semanal de contas.
- Novo card de "Total Atrasado" no Dashboard e na visão semanal.

### Alterado
- Direitos autorais no rodapé de "PagPex" para "SysPex Sistemas".
- A frase "Visão geral do seu sistema financeiro" foi removida de todas as seções, e no Dashboard foi alterada para "Visão Geral".
- Os cálculos dos cards no Dashboard foram atualizados para refletir os status das contas (pago, pendente, atrasado).
- O layout da barra lateral foi ajustado para corrigir a sobreposição do botão "Sair" e da informação de versão.

### Corrigido
- Erro de build do Vite relacionado ao processamento de JSX em arquivos `.js`.
- Problema de roteamento que impedia o acesso às seções do sistema após a implementação do login.

### Removido
- Mensagem "Sistema Online" no cabeçalho.
- Coluna de "ID" das tabelas de Empresas e Fornecedores.

## [1.0.1] - 2025-08-26

### Adicionado
- Funcionalidade de "Editar" para as contas.
- Paginação semanal na página de "Contas a Pagar".
- Funcionalidade de importação de contas a pagar a partir de uma planilha do Excel.
- Persistência de dados das contas no `localStorage`.
- Botões de "Editar" e "Excluir" na tabela de contas.
- Nova categoria "Tipo" para as contas (Parcelado, Recorrente, Avulsa).
- Criado o diretório `pages` e os componentes de página para Dashboard, Contas a Pagar, Empresas, Fornecedores e Contas Bancárias.
- Implementada a funcionalidade básica de CRUD para Empresas, Fornecedores e Contas Bancárias.
- Adicionado o roteamento usando `react-router-dom`.

### Alterado
- As páginas "Empresas" and "Fornecedores" agora exibem os dados importados.
- Refatorada a página de "Contas a Pagar" para incluir a funcionalidade de importação.
- O Dashboard agora exibe os dados das contas importadas.
- Refatorado o `App.jsx` para usar o `react-router-dom` e renderizar os componentes da página.
- Refatorada a barra lateral para usar o `NavLink` para estilização de links ativos.

### Corrigido
- Problema com "undefined/undefined" nas parcelas.
- Os links da barra lateral agora estão funcionando e navegando para as páginas corretas.

### Removido
- Removidos os dados fictícios do Dashboard.

## [1.0.0] - 2025-08-26

### Adicionado
- Lançamento inicial do projeto.