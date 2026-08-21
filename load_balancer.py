from flask import Flask, Response
import requests

app = Flask(__name__)

APIS = [
    "http://api-1:5000",
    "http://api-2:5000"
]

proxima_api = 0


@app.route("/", defaults={"path": ""})
@app.route("/<path:path>")
def encaminhar(path):
    global proxima_api

    api = APIS[proxima_api]
    proxima_api = (proxima_api + 1) % len(APIS)

    url = f"{api}/{path}"

    resposta = requests.get(url)

    return Response(
        resposta.content,
        status=resposta.status_code,
        content_type=resposta.headers.get("Content-Type")
    )


if __name__ == "__main__":
    app.run(host="0.0.0.0", port=5000)