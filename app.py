from flask import Flask
import os

app = Flask(__name__)


@app.route("/")
def home():
    return "Olá! Eu sou uma API rodando em um container."

@app.route("/health")
def health():
    return {"status": "ok"}


@app.route("/info")
def info():
    hostname = os.getenv("HOSTNAME", "desconhecido")

    return {
        "mensagem": "Requisicao atendida!",
        "container": hostname
    }


if __name__ == "__main__":
    app.run(host="0.0.0.0", port=5000)