FROM mcr.microsoft.com/vscode/devcontainers/base:ubuntu

ARG KIND_VERSION=v0.29.0

RUN curl -Lo /tmp/kind \
    https://kind.sigs.k8s.io/dl/${KIND_VERSION}/kind-linux-amd64 \
    && install -m 0755 /tmp/kind /usr/local/bin/kind \
    && rm /tmp/kind