FROM node:22-bookworm-slim@sha256:689c11043dad91472750cd824c97dd5e2318e9dd6f954e492fe7af0135d33ceb

ARG STARTOS_VERSION=0.4.0-alpha.20

ENV DEBIAN_FRONTEND=noninteractive \
    PYTHONUNBUFFERED=1 \
    VIRTUAL_ENV=/opt/hermes-venv \
    HOME=/data \
    HERMES_HOME=/data/.hermes \
    PATH="/opt/hermes-venv/bin:/usr/local/bin:${PATH}" \
    NODE_EXTRA_CA_CERTS=/etc/ssl/certs/ca-certificates.crt

RUN apt-get update && apt-get install -y --no-install-recommends \
    bash \
    ca-certificates \
    curl \
    ffmpeg \
    git \
    jq \
    openssh-client \
    procps \
    python3 \
    python3-dev \
    python3-venv \
    ripgrep \
    tini \
    tmux \
    wget \
    && rm -rf /var/lib/apt/lists/*

COPY requirements-hermes.txt requirements-tooling.txt /tmp/

RUN python3 -m venv "$VIRTUAL_ENV" \
    && "$VIRTUAL_ENV/bin/pip" install --no-cache-dir --require-hashes -r /tmp/requirements-tooling.txt \
    && "$VIRTUAL_ENV/bin/pip" install --no-cache-dir --require-hashes -r /tmp/requirements-hermes.txt \
    && hermes --version

RUN ARCH="$(uname -m)" \
    && case "$ARCH" in \
      x86_64) START_CLI_SHA256="fb73038091151bd00c6cd6646cf927b3022dbaebffc4bd89129d0a6c84a0ed03" ;; \
      aarch64) START_CLI_SHA256="94ffa5a5988152235bbf5ff994a3331d5e79dfba6a58bd1a9ab0b04068a2266b" ;; \
      *) echo "Unsupported architecture for start-cli: $ARCH" >&2; exit 1 ;; \
    esac \
    && curl -fsSL "https://github.com/Start9Labs/start-os/releases/download/v${STARTOS_VERSION}/start-cli_${ARCH}-linux" \
      -o /usr/local/bin/start-cli \
    && echo "${START_CLI_SHA256}  /usr/local/bin/start-cli" | sha256sum -c - \
    && chmod +x /usr/local/bin/start-cli

COPY scripts/hermes-startos-entrypoint /usr/local/bin/hermes-startos-entrypoint
RUN chmod +x /usr/local/bin/hermes-startos-entrypoint \
    && mkdir -p /data/.hermes /data/workspace \
    && chown -R node:node /data /opt/hermes-venv

WORKDIR /data/workspace
VOLUME ["/data"]
ENTRYPOINT ["/usr/bin/tini", "-g", "--"]
CMD ["/usr/local/bin/hermes-startos-entrypoint"]
