## Como reproduzir a simulação

Essa é a estrutura inicial do projeto que vamos simular:

                   COMPUTADOR
                       │
                       │
                 ┌─────▼─────┐
                 │   Docker  │
                 └─────┬─────┘
                       │
              ┌────────┼────────┐
              ▼        ▼        ▼
           ┌─────┐  ┌─────┐  ┌─────┐
           │ API │  │ API │  │ API │
           │ #1  │  │ #2  │  │ #3  │
           └─────┘  └─────┘  └─────┘


### Endpoints

Vamos fazer uma API simples, com dois endpoints:

`GET /`

que vai retornar algo como:

"Olá! Eu sou a API."

E:

`GET /info`

que vai retornar informações sobre qual instância está respondendo. Quando tivermos três containers, poderemos perceber:

Requisição 1 → API #1
Requisição 2 → API #2
Requisição 3 → API #3

### Estrutura do projeto

Em uma pasta, copie os 3 arquivos da pasta `main` desse repositório, de modo que fiquem dessa forma:

docker-kubernetes-simulacao/
│
├── app.py
├── requirements.txt
└── Dockerfile

### Construir a imagem

No terminal bash, digite: 
 
`docker build -t minha-api .`

Agora temos uma imagem Docker. Uma imagem é como o molde da nossa aplicação, e o container é uma instância criada a partir desse molde.

### Criando o primeiro container

Ainda no bash, execute: 

`docker run -p 5000:5000 --name api-1 minha-api`

Abrindo no navegador o link `http://localhost:5000`, você deverá receber a frase "Olá! Eu sou uma API rodando em um container."

E `http://localhost:5000/info` deverá retornar algo parecido com:

{
    "mensagem": "Requisição atendida!",
    "container": "algum-id"
}


