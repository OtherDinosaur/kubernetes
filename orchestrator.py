import subprocess
import time
import requests

IMAGEM = "minha-api"
REDE = "minha-rede"
PREFIXO = "api-"
REPLICAS_DESEJADAS = 2


def containers_api():
    resultado = subprocess.run(
        [
            "docker",
            "ps",
            "--filter",
            f"name={PREFIXO}",
            "--format",
            "{{.Names}}"
        ],
        capture_output=True,
        text=True
    )

    return [
        nome.strip()
        for nome in resultado.stdout.splitlines()
        if nome.strip().startswith(PREFIXO)
    ]


def container_saudavel(nome):
    try:
        resultado = subprocess.run(
            [
                "docker",
                "inspect",
                "-f",
                "{{range .NetworkSettings.Networks}}{{.IPAddress}}{{end}}",
                nome
            ],
            capture_output=True,
            text=True
        )

        ip = resultado.stdout.strip()

        resposta = requests.get(
            f"http://{ip}:5000/health",
            timeout=2
        )

        return resposta.status_code == 200

    except Exception:
        return False


def criar_api(numero):
    nome = f"{PREFIXO}{numero}"

    print(f"[ORQUESTRADOR] Criando {nome}...")

    subprocess.run([
        "docker",
        "run",
        "-d",
        "--name", nome,
        "--network", REDE,
        IMAGEM
    ])


def proximo_numero():
    todos = subprocess.run(
        [
            "docker",
            "ps",
            "-a",
            "--filter",
            f"name={PREFIXO}",
            "--format",
            "{{.Names}}"
        ],
        capture_output=True,
        text=True
    )

    numeros = []

    for nome in todos.stdout.splitlines():
        try:
            numeros.append(int(nome.split("-")[1]))
        except (ValueError, IndexError):
            pass

    return max(numeros, default=0) + 1


while True:

    atuais = containers_api()

    saudaveis = []

    for container in atuais:
        if container_saudavel(container):
            saudaveis.append(container)
        else:
            print(
                f"[ORQUESTRADOR] "
                f"{container} está com problema."
            )

    print(
        f"[ORQUESTRADOR] "
        f"Desejado: {REPLICAS_DESEJADAS} | "
        f"Saudáveis: {len(saudaveis)}"
    )

    while len(saudaveis) < REPLICAS_DESEJADAS:
        criar_api(proximo_numero())
        saudaveis.append("nova-api")

    time.sleep(8)