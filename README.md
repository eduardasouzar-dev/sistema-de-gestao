# Sistema de Gestão - Studio Belle

<p align="center">
  <strong>Sistema de Gestão para Estúdios de Beleza</strong>
</p>

<p align="center">
  Um sistema web para organizar a rotina de um estúdio de beleza, centralizando agendamentos, clientes, serviços e movimentações financeiras em uma única plataforma.
</p>

<p align="center">
  <em>Projeto de portfólio desenvolvido para aplicar conceitos de Engenharia de Software e desenvolvimento full stack.</em>
</p>

---

## Sobre o projeto

Trata-se uma aplicação web de gestão desenvolvida para representar a rotina administrativa de um estúdio de beleza.

A proposta é reunir, em um único ambiente, informações importantes para o funcionamento do estabelecimento, como agenda de atendimentos, cadastro de clientes, serviços oferecidos e controle financeiro.

Mais do que desenvolver uma interface visual, o projeto busca trabalhar a construção de um sistema completo, considerando a organização dos dados, as regras de negócio, os relacionamentos entre entidades e a comunicação entre frontend, backend e banco de dados.

O sistema está sendo desenvolvido de forma incremental, começando pela estrutura e pelas interfaces da aplicação e avançando para a implementação das regras de negócio e da persistência de dados.

## Funcionalidades

### Desenvolvidas no frontend

- [x] **Dashboard:** visão geral com indicadores, faturamento, resumo de agendamentos e próximos atendimentos.
- [x] **Agenda:** visualização de agendamentos por dia, semana e mês, com formulário de cadastro.
- [x] **Clientes:** cadastro, listagem e pesquisa de clientes.
- [x] **Serviços:** cadastro, listagem, pesquisa e gerenciamento de serviços.
- [x] **Financeiro:** registro e organização de receitas e despesas, com indicadores e filtros.
- [x] **Identidade visual:** interface própria, responsiva e consistente entre as páginas.

### Em desenvolvimento e planejamento

- [ ] Integração completa entre as funcionalidades e os dados da aplicação.
- [ ] Gerenciamento de profissionais e serviços executados por cada profissional.
- [ ] Regras de disponibilidade e validação de conflitos na agenda.
- [ ] Agendamentos com múltiplos serviços e profissionais.
- [ ] Cálculo automático dos horários conforme a duração dos serviços.
- [ ] Finalização de atendimentos e registro de pagamentos.
- [ ] Histórico de atendimentos por cliente.
- [ ] Backend e API REST.
- [ ] Banco de dados relacional.
- [ ] Autenticação e controle de acesso por perfil.
- [ ] Testes automatizados e documentação da API.

## Regras de negócio

A modelagem do sistema considera algumas particularidades da rotina de um estúdio de beleza:

- Um agendamento pode conter um ou mais serviços.
- Cada serviço de um agendamento pode ser realizado por uma profissional diferente.
- Os serviços são organizados em sequência, com horários calculados a partir de suas durações.
- A agenda deve impedir conflitos de horário entre atendimentos da mesma profissional.
- Uma cliente não pode possuir dois agendamentos sobrepostos.
- Os valores e as durações dos serviços são registrados no agendamento para preservar as informações do atendimento.
- A conclusão de um atendimento gera o registro do pagamento e sua movimentação financeira correspondente.

Essas regras orientam a modelagem do banco de dados e a implementação das operações do sistema.

## Tecnologias utilizadas

### Frontend

- **React** — construção da interface por componentes.
- **JavaScript** — linguagem principal da aplicação.
- **CSS** — estilização e responsividade.
- **React Router DOM** — gerenciamento de rotas.
- **Vite** — ambiente de desenvolvimento e build.

### Backend e banco de dados

- **Node.js** — ambiente de execução JavaScript.
- **Express** — construção da API REST.
- **MySQL** — banco de dados relacional.

### Ferramentas

- **Git e GitHub** — versionamento e gerenciamento do código.
- **MySQL Workbench** — modelagem e administração do banco de dados.

## Interface

O Studio Belle segue uma direção visual chamada **Vanilla & Mocha**, com uma proposta de luxo discreto, combinando tons claros, neutros e detalhes em champagne.

A interface foi pensada para transmitir organização e sofisticação sem comprometer a clareza das informações e a facilidade de uso.

### Capturas de tela

#### Dashboard
![Dashboard](./screenshots/dashboard.png)

#### Agenda
![Agenda](./screenshots/agenda.png)

#### Clientes
![Clientes](./screenshots/clientes.png)

#### Serviços
![Serviços](./screenshots/servicos.png)

#### Financeiro
![Financeiro](./screenshots/financeiro.png)


## Como executar o projeto

### Pré-requisitos

- [Node.js](https://nodejs.org/)
- npm

### Instalação

1. Clone o repositório:

```bash
git clone https://github.com/eduardasouzar-dev/sistema-de-gestao.git
```

2. Acesse a pasta do frontend:

```bash
cd sistema-de-gestao/frontend
```

3. Instale as dependências:

```bash
npm install
```

4. Inicie o servidor de desenvolvimento:

```bash
npm run dev
```

5. Acesse no navegador o endereço exibido pelo Vite, geralmente:

```text
http://localhost:5173
```

## Objetivos de aprendizagem

O desenvolvimento do Studio Belle faz parte da minha formação em Engenharia de Software e tem como objetivo transformar conhecimentos teóricos em uma aplicação prática.

Durante o projeto, busco desenvolver habilidades em:

- Desenvolvimento de aplicações com React e JavaScript.
- Organização de componentes e estrutura de projetos.
- Gerenciamento de estado e compartilhamento de dados.
- Modelagem de bancos de dados relacionais.
- Definição e implementação de regras de negócio.
- Desenvolvimento de APIs REST com Node.js e Express.
- Integração entre frontend, backend e banco de dados.
- Versionamento de código com Git e GitHub.
- Testes, documentação e boas práticas de desenvolvimento.

## Status do projeto

**Em desenvolvimento.**

A interface principal já está estruturada, com páginas de Dashboard, Agenda, Clientes, Serviços e Financeiro.

A próxima etapa contempla a consolidação da modelagem de dados, a criação do banco de dados MySQL e o desenvolvimento do backend para integrar as funcionalidades da aplicação.

## Autoria

Desenvolvido por **Eduarda Souza**.

[GitHub — eduardasouzar-dev](https://github.com/eduardasouzar-dev)
