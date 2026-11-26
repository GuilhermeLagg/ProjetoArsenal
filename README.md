# ⚔ Arsenal — Loja de RPG

Aplicação web para gerenciar o estoque de uma loja de RPG, dividida em **Backend** (Java + Spring Boot) e **Frontend** (React + Vite), com banco de dados relacional (MySQL/MariaDB).

## Entidades

| Entidade | Tabela | Atributos |
|---|---|---|
| **Arma** | `arma` | id, nome, tipo, dano, raridade, preço, quantidade |
| **Item Mágico** | `item_magico` | id, nome, efeito, raridade, preço, arma_id (FK → `arma.id`) |

Um item mágico pode estar vinculado a uma arma (relacionamento N:1). Ao excluir uma arma, os itens vinculados ficam sem arma (`ON DELETE SET NULL`).

## Estrutura do projeto

```
ProjetoArsenal/
├── database/              # Scripts SQL
│   ├── script.sql         # Criação do banco e das tabelas
│   └── dados_exemplo.sql  # Dados de exemplo
├── src/main/java/...      # BACKEND (Spring Boot)
│   ├── model/             # Entidades JPA (Arma, ItemMagico)
│   ├── repository/        # Acesso a dados (JpaRepository)
│   ├── service/           # Regras de negócio
│   ├── controller/        # Endpoints REST
│   └── config/            # CORS
└── frontend/              # FRONTEND (React + Vite)
    └── src/
        ├── services/api.js   # Todas as chamadas HTTP ao backend
        ├── components/       # Layout, Alerta, Campo, Raridade, ConfirmarExclusao
        ├── pages/            # Home, armas/, itens/
        └── App.jsx           # Rotas (React Router)
```

## API REST

| Método | Rota | Ação |
|---|---|---|
| GET | `/armas` | Lista armas |
| GET | `/armas/{id}` | Busca uma arma |
| POST | `/armas` | Cadastra arma |
| PUT | `/armas/{id}` | Altera arma |
| DELETE | `/armas/{id}` | Exclui arma |
| GET | `/itens-magicos` | Lista itens mágicos |
| GET | `/itens-magicos/{id}` | Busca um item |
| POST | `/itens-magicos` | Cadastra item |
| PUT | `/itens-magicos/{id}` | Altera item |
| DELETE | `/itens-magicos/{id}` | Exclui item |

Documentação Swagger (com o backend rodando): http://localhost:8080/swagger-ui.html

## Como executar

### Pré-requisitos
- Java 21
- MySQL ou MariaDB
- Node.js 20+ e npm

### 1. Banco de dados

```bash
mysql -u root -p < database/script.sql
mysql -u root -p < database/dados_exemplo.sql   # opcional
```

Crie o usuário configurado em `application.properties` (se ainda não existir):

```sql
CREATE USER 'lojarpg'@'localhost' IDENTIFIED BY 'lojarpg123';
GRANT ALL PRIVILEGES ON lojarpg.* TO 'lojarpg'@'localhost';
FLUSH PRIVILEGES;
```

### 2. Backend (porta 8080)

Na raiz do projeto:

```bash
./mvnw spring-boot:run
```

Ou rode a classe `BackendApplication` pelo IntelliJ.

### 3. Frontend (porta 5173)

Em outro terminal:

```bash
cd frontend
npm install
npm run dev
```

Acesse **http://localhost:5173**.

> O frontend chama `/api/...` e o proxy do Vite (`frontend/vite.config.js`) encaminha para `http://localhost:8080`, removendo o prefixo `/api`. O frontend nunca acessa o banco diretamente — tudo passa pela API.

## Funcionalidades do frontend

- **Página inicial** com acesso a tudo e total de registros de cada entidade.
- **Listagem** de armas e itens em tabela, com busca, filtro por raridade e ID de cada registro.
- **Cadastro** com validação dos campos e mensagem de resultado.
- **Alteração**: o formulário abre preenchido com os dados atuais vindos do banco.
- **Exclusão** com janela de confirmação.
- No cadastro de item mágico, a arma é escolhida entre as **armas já cadastradas** (chave estrangeira).
