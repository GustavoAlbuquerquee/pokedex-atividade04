# Pokédex Atlas: Spring Boot + MongoDB

**Atividade 04 · Pokédex com Spring Boot + MongoDB**
Desenvolvimento e Integração de Aplicações Web · PUC Minas · Prof. João Paulo Aramuni

**Aluno:** Gustavo Albuquerque Lourenço Mattos de Castro (atividade feita individualmente)

![Lista de Pokémon](docs/01-lista-pokemons.png)

---

## Sobre o projeto

Continuação da Atividade 03 (Pokédex com React + Vite). O arquivo `pokedex-data.json`
saiu do frontend e os dados passaram a vir de uma **API REST em Spring Boot**, que lê e
grava em um banco **MongoDB** (preferencialmente no MongoDB Atlas).

A interface da Atividade 03 foi mantida: pesquisa, filtro por tipo, ordenação, detalhes
com atributos, favoritos, comparação, treinadores e estatísticas. O que mudou foi a origem
dos dados e a inclusão de **cadastro, edição e exclusão** de Pokémon pela API.

```text
Script_Pokedex.sql
        ↓  (scripts/converter_sql_para_json.py)
backend/src/main/resources/data/*.json
        ↓  (DataSeeder, na primeira execução)
     MongoDB
        ↓
Spring Boot REST API  (http://localhost:8080/api)
        ↓
   React + Vite       (http://localhost:5173)
```

---

## Estrutura

```text
pokedex-atividade04/
├── backend/                      API REST (Spring Boot 3.5, Java 21, Maven Wrapper)
│   ├── pom.xml
│   ├── mvnw / mvnw.cmd
│   ├── .env.example              modelo das variáveis de ambiente (sem credenciais)
│   └── src/
│       ├── main/java/br/pucminas/diaw/pokedex/
│       │   ├── controller/       PokemonController, TrainerController, PokemonTypeController
│       │   ├── service/          PokemonService, TrainerService, PokemonTypeService
│       │   ├── repository/       PokemonRepository, TrainerRepository, PokemonTypeRepository
│       │   ├── model/            Pokemon, Trainer, PokemonType (documentos do MongoDB)
│       │   ├── exception/        exceções e GlobalExceptionHandler (400, 404, 409)
│       │   ├── dto/              ErrorResponse
│       │   └── config/           CorsConfig e DataSeeder
│       ├── main/resources/
│       │   ├── application.properties
│       │   └── data/             pokemons.json, types.json, trainers.json
│       └── test/                 testes de controller, service, dados e integração
├── frontend/                     Pokédex da Atividade 03 (React 19 + Vite)
│   ├── .env.example
│   └── src/
│       ├── services/pokedexApi.js         chamadas HTTP à API (fetch)
│       ├── services/pokedexRepository.js  dados em memória carregados da API
│       ├── hooks/usePokedexData.js        carregamento, estado de loading e erro
│       └── components/pokemon/PokemonForm.jsx, DeletePokemonDialog.jsx
├── scripts/converter_sql_para_json.py     conversão do SQL para documentos
├── docs/                         capturas de tela
├── Script_Pokedex.sql            script fornecido na atividade
└── README.md
```

### Camadas do backend

| Camada | Responsabilidade |
| ------ | ---------------- |
| **Controller** | Recebe a requisição HTTP, valida o corpo com `@Valid` e devolve o status correto |
| **Service** | Regras de negócio: ID automático, nome e ID duplicados, tipos válidos, limpeza dos times ao excluir |
| **Repository** | Interfaces `MongoRepository` com consultas derivadas do nome do método (`findByTypesOrderByIdAsc`, `findByNameContainingIgnoreCase...`) |
| **Model** | Classes `@Document` mapeadas para as coleções `pokemons`, `types` e `trainers` |

---

## Do SQL para o MongoDB

O `Script_Pokedex.sql` tem cinco tabelas. No modelo de documentos, as tabelas de relação
deixam de existir e viram listas dentro do documento que as usa:

| SQL | MongoDB |
| --- | ------- |
| `Pokemon` | coleção `pokemons` (151 documentos) |
| `Types` | coleção `types` (18 documentos) |
| `Rel_Pokemon_Type` | campo `types` (lista de nomes) dentro de cada Pokémon |
| `Trainers` | coleção `trainers` (12 documentos) |
| `Rel_Trainer_Pokemon` | campo `pokemonIds` dentro de cada treinador (mantém repetições, como os três Venonat do Koga) |

Exemplo de documento da coleção `pokemons`:

```json
{
  "_id": 25,
  "name": "Pikachu",
  "hp": 35,
  "attack": 55,
  "defense": 30,
  "specialAttack": 50,
  "specialDefense": 40,
  "speed": 90,
  "types": ["Electric"]
}
```

Exemplo da coleção `trainers`:

```json
{ "_id": 1, "name": "Ash", "badges": 9, "pokemonIds": [25, 3, 6, 9, 131, 143] }
```

O ID numérico do script é usado como `_id` do documento. O Mew (#151) não tem tipo no
script, então fica com `types: []` e o frontend o mostra como "Sem tipo".

Para regenerar os JSON a partir do SQL:

```bash
python scripts/converter_sql_para_json.py
```

Na primeira vez que o backend sobe, o `DataSeeder` verifica cada coleção e, **se ela estiver
vazia**, carrega o JSON correspondente. Nas execuções seguintes nada é sobrescrito, então
cadastros e edições feitos pela aplicação são preservados.

---

## Configuração do MongoDB

A conexão é lida da variável de ambiente **`MONGODB_URI`**. Se ela não existir, o backend
usa `mongodb://localhost:27017/pokedex` (MongoDB local).

```properties
spring.data.mongodb.uri=${MONGODB_URI:mongodb://localhost:27017/pokedex}
```

### MongoDB Atlas (recomendado)

1. Acesse [cloud.mongodb.com](https://cloud.mongodb.com) e crie uma conta gratuita.
2. Crie um cluster **M0 (Free)**.
3. Em **Database Access**, crie um usuário de banco com senha (permissão *Read and write to any database*).
4. Em **Network Access**, adicione o seu IP atual (ou `0.0.0.0/0` apenas para a apresentação).
5. Em **Clusters > Connect > Drivers**, copie a connection string e troque `<db_password>`
   pela senha do usuário. Acrescente o nome do banco `pokedex` depois da barra:

```text
mongodb+srv://USUARIO:SENHA@SEU-CLUSTER.mongodb.net/pokedex?retryWrites=true&w=majority
```

> **Nunca coloque a URI com senha no código nem no GitHub.** Ela fica só na variável de
> ambiente da sua máquina. O arquivo `backend/.env.example` é apenas um modelo, e `.env`
> está no `.gitignore`.

Definindo a variável antes de rodar o backend:

```powershell
# Windows PowerShell
$env:MONGODB_URI = "mongodb+srv://USUARIO:SENHA@SEU-CLUSTER.mongodb.net/pokedex?retryWrites=true&w=majority"
```

```bash
# Linux, macOS ou Git Bash
export MONGODB_URI="mongodb+srv://USUARIO:SENHA@SEU-CLUSTER.mongodb.net/pokedex?retryWrites=true&w=majority"
```

No IntelliJ ou no VS Code, a variável também pode ser definida na configuração de execução
(*Run Configuration > Environment variables*).

Outras variáveis opcionais:

| Variável | Padrão | Uso |
| -------- | ------ | --- |
| `PORT` | `8080` | Porta do backend |
| `CORS_ALLOWED_ORIGINS` | `http://localhost:5173,http://127.0.0.1:5173` | Origens liberadas para o frontend |
| `SEED_ENABLED` | `true` | Desliga a carga inicial quando `false` |

---

## Como executar

Requisitos: **Java 17 ou superior** (testado no 21), **Node.js 20 ou superior** (testado no
24) e acesso a um MongoDB (Atlas ou local). Não é preciso instalar o Maven: o projeto traz o
Maven Wrapper (`mvnw`).

### 1. Backend

```bash
cd backend
# defina MONGODB_URI como mostrado acima
./mvnw spring-boot:run          # Windows: .\mvnw.cmd spring-boot:run
```

No log deve aparecer:

```text
Colecao types populada com 18 documentos de data/types.json
Colecao pokemons populada com 151 documentos de data/pokemons.json
Colecao trainers populada com 12 documentos de data/trainers.json
```

Teste rápido: abra `http://localhost:8080/api/pokemons/25` no navegador.

### 2. Frontend

Em outro terminal:

```bash
cd frontend
npm install
npm run dev
```

Abra `http://localhost:5173`. Se a API estiver em outro endereço, crie `frontend/.env` com:

```text
VITE_API_URL=http://localhost:8080
```

Se o backend não estiver no ar, a tela mostra a mensagem de erro e um botão
"Tentar novamente".

---

## Endpoints

Base: `http://localhost:8080`

| Método | Endpoint | Descrição | Respostas |
| ------ | -------- | --------- | --------- |
| `GET` | `/api/pokemons` | Lista todos os Pokémon, em ordem de número | 200 |
| `GET` | `/api/pokemons?type=Fire` | Desafio: filtra por tipo (sem diferenciar maiúsculas) | 200 |
| `GET` | `/api/pokemons?name=char` | Desafio: busca por parte do nome | 200 |
| `GET` | `/api/pokemons?type=Flying&name=pid` | Combina os dois filtros | 200 |
| `GET` | `/api/pokemons/{id}` | Busca um Pokémon pelo ID | 200, 404, 400 |
| `GET` | `/api/pokemons/next-id` | Próximo número livre (usado no formulário) | 200 |
| `POST` | `/api/pokemons` | Cadastra um Pokémon | 201 + `Location`, 400, 409 |
| `PUT` | `/api/pokemons/{id}` | Atualiza um Pokémon | 200, 400, 404, 409 |
| `DELETE` | `/api/pokemons/{id}` | Remove o Pokémon e o tira dos times dos treinadores | 204, 404 |
| `GET` | `/api/types` | Lista os 18 tipos | 200 |
| `GET` | `/api/trainers` | Desafio: lista os treinadores | 200 |
| `GET` | `/api/trainers/{id}` | Busca um treinador | 200, 404 |
| `GET` | `/api/trainers/{id}/pokemons` | Desafio: relação treinador e Pokémon (time completo) | 200, 404 |

### Exemplos

```bash
curl http://localhost:8080/api/pokemons/25
```

```json
{"id":25,"name":"Pikachu","hp":35,"attack":55,"defense":30,"specialAttack":50,"specialDefense":40,"speed":90,"types":["Electric"]}
```

Cadastro (o `id` é opcional; sem ele a API usa o próximo número livre):

```bash
curl -X POST http://localhost:8080/api/pokemons \
  -H "Content-Type: application/json" \
  -d '{"id":152,"name":"Chikorita","hp":45,"attack":49,"defense":65,"specialAttack":49,"specialDefense":65,"speed":45,"types":["Grass"]}'
```

Atualização:

```bash
curl -X PUT http://localhost:8080/api/pokemons/152 \
  -H "Content-Type: application/json" \
  -d '{"name":"Chikorita","hp":50,"attack":49,"defense":65,"specialAttack":49,"specialDefense":65,"speed":45,"types":["Grass"]}'
```

Exclusão:

```bash
curl -X DELETE http://localhost:8080/api/pokemons/152
```

Erro de validação (400), com a mensagem de cada campo:

```json
{
  "status": 400,
  "error": "Bad Request",
  "message": "Dados inválidos",
  "path": "/api/pokemons",
  "fields": { "name": "O nome é obrigatório", "hp": "O HP deve ser no mínimo 1" }
}
```

Regras de validação: nome obrigatório (até 40 caracteres e sem repetir), os seis atributos
obrigatórios entre 1 e 255, no máximo 2 tipos e apenas tipos existentes na coleção `types`,
URL de imagem opcional começando com `http://` ou `https://`.

---

## Funcionalidades do frontend

* Pesquisa por nome ou número, filtro por tipo (com combinação E/OU) e ordenação.
* Detalhes com os seis atributos, posição de cada atributo, treinadores e Pokémon do mesmo tipo.
* **Cadastrar Pokémon**: botão no topo da Pokédex, abre um formulário com o próximo número
  sugerido pela API.
* **Editar** e **Excluir**: botões na tela de detalhes. A exclusão pede confirmação.
* Mensagens de carregamento, erros da API exibidos no formulário (ex.: nome repetido, 409) e
  aviso de sucesso após cada operação.
* Favoritos, comparação, treinadores e estatísticas da Atividade 03 continuam funcionando,
  agora calculados sobre os dados do MongoDB.

| Filtro por tipo | Detalhes | Cadastro |
| --- | --- | --- |
| ![Filtro](docs/02-filtro-por-tipo.png) | ![Detalhes](docs/03-detalhes-pokemon.png) | ![Cadastro](docs/04-cadastro-pokemon.png) |

---

## Testes

```bash
cd backend
./mvnw test
```

* `PokemonControllerTest` (`@WebMvcTest`): status 200, 201 com `Location`, 204, 400 com campos e 404.
* `PokemonServiceTest` (Mockito): ID automático, ID duplicado (409), tipo inválido, filtro por tipo, exclusão limpando os times.
* `SeedDataTest`: os JSON convertidos têm 151 Pokémon, 18 tipos e 12 treinadores, com as relações do script.
* `PokedexIntegrationTest`: ciclo completo contra um MongoDB real. Só roda quando a variável
  `MONGODB_TEST_URI` está definida (use um banco separado, por exemplo
  `mongodb://localhost:27017/pokedex_test`).

---

## Tecnologias

* Java 21, Spring Boot 3.5 (Spring Web, Spring Data MongoDB, Bean Validation)
* MongoDB Atlas ou MongoDB local
* React 19, Vite 8, CSS próprio com tokens de design
* Python 3 (apenas para converter o script SQL)

Os sprites vêm do repositório público da PokéAPI e do Pokémon Showdown, apenas como
complemento visual. O enunciado e o `Script_Pokedex.sql` são do Prof. João Paulo Aramuni.
