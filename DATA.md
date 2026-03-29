# Dockerfile Commands Reference — Complete Data

---

## 1. FROM

**Description:** Sets the base image for subsequent instructions. Every valid Dockerfile must start with a `FROM` instruction (except for ARG which can precede it).

**Syntax:**
```
FROM [--platform=<platform>] <image>[:<tag>] [AS <name>]
FROM [--platform=<platform>] <image>[@<digest>] [AS <name>]
```

**Parameters:**
| Parameter | Description |
|-----------|-------------|
| `--platform` | Specifies the platform (e.g., `linux/amd64`, `linux/arm64`, `windows/amd64`) for multi-platform builds |
| `<image>` | Name of the base image (e.g., `ubuntu`, `node`, `python`) |
| `:<tag>` | Optional tag to pin a specific version (defaults to `latest`) |
| `@<digest>` | Pin to an exact image digest (immutable reference) |
| `AS <name>` | Names the build stage for multi-stage builds |

**Examples:**
```dockerfile
# Basic usage
FROM ubuntu

# With version tag
FROM ubuntu:22.04

# With digest for immutability
FROM ubuntu@sha256:45b23dee08af5e43a7fea6c4cf9c25ccf269ee113168c19722f87876677c5cb2

# Multi-platform
FROM --platform=linux/arm64 node:20-alpine

# Named stage in multi-stage build
FROM node:20-alpine AS builder

# Scratch (empty base for static binaries)
FROM scratch
```

---

## 2. ARG

**Description:** Defines a variable that users can pass at build-time with `docker build --build-arg`. Unlike ENV, ARG values are not persisted in the final image. ARG is the only instruction that can appear before FROM.

**Syntax:**
```
ARG <name>[=<default value>]
```

**Parameters:**
| Parameter | Description |
|-----------|-------------|
| `<name>` | Name of the build argument |
| `=<default value>` | Optional default value used if not passed at build time |

**Pre-defined ARGs (available without declaration):**
- `HTTP_PROXY`, `HTTPS_PROXY`, `FTP_PROXY`, `NO_PROXY` (and lowercase variants)
- `TARGETPLATFORM`, `TARGETOS`, `TARGETARCH`, `TARGETVARIANT`
- `BUILDPLATFORM`, `BUILDOS`, `BUILDARCH`, `BUILDVARIANT`

**Examples:**
```dockerfile
# Simple ARG before FROM (allowed)
ARG VERSION=22.04
FROM ubuntu:${VERSION}

# ARG with no default (must be passed at build time)
ARG APP_ENV

# ARG with default value
ARG NODE_VERSION=20
ARG BUILD_DATE="unknown"
ARG APP_VERSION=1.0.0

# Using ARG in RUN
ARG DEBIAN_FRONTEND=noninteractive
RUN apt-get install -y tzdata

# Overriding at build time:
# docker build --build-arg NODE_VERSION=18 .

# ARG scope: re-declare after FROM to use in build stage
ARG VERSION
FROM ubuntu:${VERSION}
ARG VERSION
RUN echo "Building version: $VERSION"
```

---

## 3. ENV

**Description:** Sets environment variables that persist into the running container and are available during build. Variables set with ENV are inherited by all child layers and processes.

**Syntax:**
```
ENV <key>=<value> ...
ENV <key> <value>   # deprecated single-value form
```

**Parameters:**
| Parameter | Description |
|-----------|-------------|
| `<key>` | Environment variable name |
| `<value>` | Value assigned to the variable (supports variable substitution with `$VAR` or `${VAR}`) |

**Examples:**
```dockerfile
# Single variable
ENV APP_HOME=/app

# Multiple variables in one instruction (preferred — creates one layer)
ENV NODE_ENV=production \
    PORT=3000 \
    LOG_LEVEL=info \
    APP_VERSION=2.1.0

# Using in subsequent instructions
ENV PATH="/usr/local/go/bin:${PATH}"
ENV GOPATH=/go

# Using variable substitution
ENV BASE_DIR=/opt/app
ENV DATA_DIR=${BASE_DIR}/data
ENV LOG_DIR=${BASE_DIR}/logs

# Application config
ENV DB_HOST=localhost \
    DB_PORT=5432 \
    DB_NAME=myapp \
    REDIS_URL=redis://localhost:6379
```

---

## 4. LABEL

**Description:** Adds metadata to an image as key-value pairs. Labels are viewable with `docker inspect` and are useful for documentation, automation, and tooling.

**Syntax:**
```
LABEL <key>=<value> <key>=<value> ...
```

**Parameters:**
| Parameter | Description |
|-----------|-------------|
| `<key>` | Label key — should use reverse-DNS notation for namespacing (e.g., `com.example.version`) |
| `<value>` | Label value (use quotes for values with spaces) |

**Common Label Keys (OCI Image Spec):**
- `org.opencontainers.image.title`
- `org.opencontainers.image.description`
- `org.opencontainers.image.version`
- `org.opencontainers.image.authors`
- `org.opencontainers.image.url`
- `org.opencontainers.image.source`
- `org.opencontainers.image.created`
- `org.opencontainers.image.revision`
- `org.opencontainers.image.licenses`

**Examples:**
```dockerfile
# Single label
LABEL maintainer="devops@example.com"

# Multiple labels (single layer)
LABEL org.opencontainers.image.title="My App" \
      org.opencontainers.image.description="Production web application" \
      org.opencontainers.image.version="1.4.2" \
      org.opencontainers.image.authors="Alice <alice@example.com>" \
      org.opencontainers.image.url="https://example.com" \
      org.opencontainers.image.source="https://github.com/example/myapp" \
      org.opencontainers.image.licenses="MIT"

# Custom namespace labels
LABEL com.example.build-date="2024-01-15" \
      com.example.git-commit="abc1234" \
      com.example.team="platform"

# Dynamic label using ARG
ARG BUILD_DATE
ARG GIT_COMMIT
LABEL build-date=$BUILD_DATE \
      git-commit=$GIT_COMMIT
```

---

## 5. RUN

**Description:** Executes commands in a new layer on top of the current image and commits the result. The most commonly used instruction for installing packages, building code, and configuring the environment.

**Syntax:**
```
RUN <command>                          # shell form (runs in /bin/sh -c)
RUN ["executable", "param1", "param2"] # exec form (no shell processing)
RUN --mount=... --network=... <command> # with mount/network options (BuildKit)
```

**Parameters / Options (BuildKit):**
| Option | Description |
|--------|-------------|
| `--mount=type=cache` | Mount a cache directory to speed up builds (e.g., package caches) |
| `--mount=type=secret` | Mount a secret file without baking it into the image |
| `--mount=type=ssh` | Mount SSH agent socket for cloning private repos |
| `--mount=type=bind` | Bind mount from build context or another stage |
| `--mount=type=tmpfs` | Mount a tmpfs volume |
| `--network=none` | Run with no network access |
| `--network=host` | Run with host network access |
| `--network=default` | Run with default network (default) |

**Shell Form vs Exec Form:**
- **Shell form** (`RUN cmd`): Processed by `/bin/sh -c` — supports shell features like piping, globbing, `&&`, variable expansion.
- **Exec form** (`RUN ["cmd", "arg"]`): Directly executes the binary — no shell features, but works when no shell exists (e.g., `scratch` images).

**Examples:**
```dockerfile
# Shell form — install packages
RUN apt-get update && apt-get install -y \
    curl \
    git \
    vim \
    && rm -rf /var/lib/apt/lists/*

# Exec form
RUN ["/bin/bash", "-c", "echo hello"]

# Chaining commands (best practice — single layer)
RUN apt-get update \
    && apt-get install -y --no-install-recommends \
        build-essential \
        libssl-dev \
    && apt-get clean \
    && rm -rf /var/lib/apt/lists/*

# BuildKit cache mount (speeds up repeated builds)
RUN --mount=type=cache,target=/var/cache/apt \
    apt-get update && apt-get install -y curl

# BuildKit secret mount (never stored in image)
RUN --mount=type=secret,id=npmrc,target=/root/.npmrc \
    npm install

# BuildKit SSH mount (for private git repos)
RUN --mount=type=ssh \
    git clone git@github.com:private/repo.git

# Alpine package install
RUN apk add --no-cache curl bash git

# Python packages
RUN pip install --no-cache-dir \
    flask==3.0.0 \
    gunicorn==21.2.0 \
    psycopg2-binary==2.9.9

# Node.js packages
RUN npm ci --only=production

# Compile from source
RUN ./configure --prefix=/usr/local \
    && make -j$(nproc) \
    && make install

# Create user and directory
RUN groupadd -r appgroup && useradd -r -g appgroup appuser \
    && mkdir -p /app/data \
    && chown -R appuser:appgroup /app
```

---

## 6. COPY

**Description:** Copies files or directories from the build context (or another build stage) into the container filesystem. Preferred over ADD for simple file copying.

**Syntax:**
```
COPY [OPTIONS] <src>... <dest>
COPY [OPTIONS] ["<src>",... "<dest>"]  # for paths with whitespace
```

**Parameters / Options:**
| Option | Description |
|--------|-------------|
| `--from=<name\|index>` | Copy from a named build stage or previous stage index instead of build context |
| `--chown=<user>:<group>` | Set file ownership (Linux only) |
| `--chmod=<permissions>` | Set file permissions (e.g., `755`) |
| `--link` | (BuildKit) Use linked layer — more cache-efficient |
| `--exclude=<pattern>` | Exclude files matching pattern (BuildKit) |
| `<src>` | Source path(s) relative to build context; supports wildcards (`*`, `?`) |
| `<dest>` | Destination path in container; if it ends with `/`, treated as directory |

**Examples:**
```dockerfile
# Copy a single file
COPY package.json /app/package.json

# Copy multiple files
COPY package.json package-lock.json /app/

# Copy entire directory
COPY src/ /app/src/

# Wildcard copy
COPY *.json /app/
COPY config/*.yaml /app/config/

# With ownership
COPY --chown=node:node . /app

# With permissions
COPY --chmod=755 entrypoint.sh /usr/local/bin/entrypoint

# From a named build stage (multi-stage)
COPY --from=builder /app/dist /app/dist

# From a specific stage index
COPY --from=0 /go/bin/myapp /usr/local/bin/myapp

# From an external image
COPY --from=nginx:1.25 /etc/nginx/nginx.conf /etc/nginx/nginx.conf

# Combined ownership + stage
COPY --from=builder --chown=appuser:appgroup /app/build /app/build

# Linked copy (BuildKit — better layer caching)
COPY --link package*.json /app/
```

---

## 7. ADD

**Description:** Similar to COPY but with additional features: automatically extracts tar archives and supports URLs as sources. Prefer COPY unless you specifically need these features.

**Syntax:**
```
ADD [OPTIONS] <src>... <dest>
ADD [OPTIONS] ["<src>",... "<dest>"]
```

**Parameters / Options:**
| Option | Description |
|--------|-------------|
| `--chown=<user>:<group>` | Set file ownership |
| `--chmod=<permissions>` | Set file permissions |
| `--checksum=<checksum>` | Verify checksum of a URL download (BuildKit) |
| `--keep-git-dir` | Keep `.git` directory when adding a git URL (BuildKit) |
| `--link` | Use linked layer copy |
| `<src>` | Local path, URL, or git repository URL |
| `<dest>` | Destination in container filesystem |

**Key Differences from COPY:**
- Automatically extracts `.tar`, `.tar.gz`, `.tar.bz2`, `.tar.xz`, `.tar.zst`, `.tgz`, `.tbz2` archives
- Supports HTTP/HTTPS URLs as source
- Supports git repository URLs (BuildKit)
- Does NOT extract zip files

**Examples:**
```dockerfile
# Auto-extract tar archive
ADD app.tar.gz /app/

# From URL (not recommended — no cache; use RUN curl instead)
ADD https://example.com/config.json /app/config.json

# From URL with checksum (BuildKit — recommended)
ADD --checksum=sha256:abc123... \
    https://example.com/binary.tar.gz /tmp/binary.tar.gz

# With ownership
ADD --chown=www-data:www-data files/ /var/www/html/

# Add git repo (BuildKit)
ADD https://github.com/user/repo.git#main /src

# Add git repo specific branch
ADD https://github.com/user/repo.git#v2.0.0 /src

# When to use ADD over COPY:
# 1. Extracting tarballs directly
ADD node-v20.0.0-linux-x64.tar.gz /usr/local/

# 2. Everything else — use COPY
COPY . /app/
```

---

## 8. WORKDIR

**Description:** Sets the working directory for subsequent `RUN`, `CMD`, `ENTRYPOINT`, `COPY`, and `ADD` instructions. Creates the directory if it doesn't exist. Prefer over `RUN cd ...`.

**Syntax:**
```
WORKDIR /path/to/workdir
```

**Parameters:**
| Parameter | Description |
|-----------|-------------|
| `/path` | Absolute path (strongly recommended) |
| `relative/path` | Relative to the previous WORKDIR |

**Examples:**
```dockerfile
# Basic usage
WORKDIR /app

# Multiple WORKDIR instructions (relative stacking)
WORKDIR /opt
WORKDIR app        # now at /opt/app
WORKDIR config     # now at /opt/app/config

# Using ENV variable
ENV APP_HOME=/usr/src/app
WORKDIR ${APP_HOME}

# Common pattern
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .

# Nested workdirs in multi-stage
FROM node:20 AS builder
WORKDIR /build
COPY . .
RUN npm run build

FROM nginx:alpine
WORKDIR /usr/share/nginx/html
COPY --from=builder /build/dist .
```

---

## 9. EXPOSE

**Description:** Documents which port(s) the container listens on at runtime. This is informational only — it does not actually publish ports. Use `-p` or `-P` with `docker run` to publish ports.

**Syntax:**
```
EXPOSE <port>[/<protocol>] [<port>/<protocol>...]
```

**Parameters:**
| Parameter | Description |
|-----------|-------------|
| `<port>` | Port number to document |
| `/<protocol>` | `tcp` (default) or `udp` |

**Examples:**
```dockerfile
# Single port (TCP by default)
EXPOSE 80

# Multiple ports
EXPOSE 80 443

# Specify protocol
EXPOSE 53/udp
EXPOSE 53/tcp

# Common ports
EXPOSE 3000        # Node.js
EXPOSE 5000        # Flask/Python
EXPOSE 8080        # Java/Spring
EXPOSE 8443        # HTTPS alternate
EXPOSE 5432        # PostgreSQL
EXPOSE 6379        # Redis
EXPOSE 27017       # MongoDB
EXPOSE 9200 9300   # Elasticsearch

# Multiple protocols
EXPOSE 8080/tcp 8080/udp

# Used with -P flag (publishes all exposed ports to random host ports):
# docker run -P myapp
```

---

## 10. CMD

**Description:** Provides defaults for executing a container. Only one CMD instruction is effective (last one wins). Can be overridden entirely by arguments passed to `docker run`. Often used with ENTRYPOINT.

**Syntax:**
```
CMD ["executable","param1","param2"]   # exec form (preferred)
CMD ["param1","param2"]                 # as default params to ENTRYPOINT
CMD command param1 param2              # shell form
```

**Parameters:**
| Form | Description |
|------|-------------|
| Exec form | Runs directly without shell — PID 1, receives signals correctly |
| Shell form | Runs via `/bin/sh -c` — does NOT receive signals (PID 1 is the shell) |
| ENTRYPOINT defaults | Provides default params when used alongside ENTRYPOINT |

**Examples:**
```dockerfile
# Exec form (preferred)
CMD ["node", "server.js"]

# Shell form
CMD npm start

# Default params for ENTRYPOINT
ENTRYPOINT ["python", "app.py"]
CMD ["--port", "5000", "--debug"]

# Start nginx
CMD ["nginx", "-g", "daemon off;"]

# Start gunicorn
CMD ["gunicorn", "--bind", "0.0.0.0:5000", "--workers", "4", "app:application"]

# Shell script
CMD ["/usr/local/bin/start.sh"]

# Overriding at runtime:
# docker run myimage python app.py --port 8080   # overrides CMD
```

---

## 11. ENTRYPOINT

**Description:** Configures the container to run as an executable. Unlike CMD, ENTRYPOINT commands are not overridden by `docker run` arguments (those become params to ENTRYPOINT). Use `--entrypoint` flag to override.

**Syntax:**
```
ENTRYPOINT ["executable", "param1", "param2"]  # exec form (preferred)
ENTRYPOINT command param1 param2               # shell form
```

**Parameters:**
| Form | Description |
|------|-------------|
| Exec form | Preferred — runs as PID 1, handles signals properly |
| Shell form | Runs via `/bin/sh -c` — ignores CMD and `docker run` arguments |

**ENTRYPOINT + CMD Interaction:**
| | No ENTRYPOINT | ENTRYPOINT exec | ENTRYPOINT shell |
|---|---|---|---|
| No CMD | Error | exec ENTRYPOINT | /bin/sh -c ENTRYPOINT |
| CMD exec | CMD[0] | ENTRYPOINT + CMD | /bin/sh -c ENTRYPOINT |
| CMD shell | /bin/sh -c CMD | ENTRYPOINT + CMD | /bin/sh -c ENTRYPOINT |

**Examples:**
```dockerfile
# Basic executable
ENTRYPOINT ["./app"]

# Python application
ENTRYPOINT ["python", "-u", "main.py"]

# With CMD as default args
ENTRYPOINT ["python", "manage.py"]
CMD ["runserver", "0.0.0.0:8000"]
# → runs: python manage.py runserver 0.0.0.0:8000

# Wrapper script pattern (most flexible)
COPY entrypoint.sh /usr/local/bin/
RUN chmod +x /usr/local/bin/entrypoint.sh
ENTRYPOINT ["entrypoint.sh"]
CMD ["start"]

# curl as entrypoint for a utility container
ENTRYPOINT ["curl"]
CMD ["--help"]
# docker run myimage https://example.com → curl https://example.com

# Override at runtime:
# docker run --entrypoint /bin/bash myimage
```

---

## 12. USER

**Description:** Sets the user (and optionally group) for all subsequent `RUN`, `CMD`, and `ENTRYPOINT` instructions, and for the container process at runtime. Critical for running containers as non-root.

**Syntax:**
```
USER <user>[:<group>]
USER <UID>[:<GID>]
```

**Parameters:**
| Parameter | Description |
|-----------|-------------|
| `<user>` | Username (must exist in `/etc/passwd` or be created first) |
| `<group>` | Optional group name |
| `<UID>` | Numeric user ID |
| `<GID>` | Numeric group ID |

**Examples:**
```dockerfile
# Switch to existing user
USER nobody

# Switch to user:group
USER www-data:www-data

# Use numeric IDs (more portable across images)
USER 1000:1000

# Full pattern: create user, set permissions, switch
RUN groupadd -r appgroup --gid=999 \
    && useradd -r -g appgroup --uid=999 --no-create-home appuser

RUN chown -R appuser:appgroup /app
USER appuser

# Node.js built-in user
FROM node:20-alpine
USER node
WORKDIR /home/node/app

# Temporarily switch back to root
USER root
RUN apt-get install -y some-tool
USER appuser

# Alpine useradd equivalent
RUN addgroup -S appgroup && adduser -S -G appgroup appuser
USER appuser
```

---

## 13. VOLUME

**Description:** Creates a mount point and marks it as holding externally mounted volumes. If no volume is provided at runtime, Docker creates an anonymous volume. Data written to this path persists beyond container lifecycle.

**Syntax:**
```
VOLUME ["/path/to/dir"]
VOLUME /path/to/dir [/path2 /path3 ...]
```

**Parameters:**
| Parameter | Description |
|-----------|-------------|
| `"/path"` | JSON array form — path(s) inside container to declare as volumes |
| `/path` | Shell form — one or more paths |

**Examples:**
```dockerfile
# Single volume (JSON array form)
VOLUME ["/data"]

# Multiple volumes
VOLUME ["/var/log", "/var/data"]

# Shell form
VOLUME /var/lib/mysql

# Common patterns
VOLUME ["/app/uploads"]          # User-uploaded files
VOLUME ["/var/log/nginx"]        # Logs
VOLUME ["/var/lib/postgresql"]   # Database data

# Full example: PostgreSQL-like
FROM postgres:16
VOLUME ["/var/lib/postgresql/data"]

# Note: any RUN instructions AFTER VOLUME
# will not persist changes to that path
VOLUME ["/data"]
RUN echo "hello" > /data/test  # This WON'T be in the volume
```

---

## 14. STOPSIGNAL

**Description:** Sets the system call signal that will be sent to the container to exit. The signal can be a signal name (like `SIGTERM`) or a number (like `15`). Defaults to `SIGTERM`.

**Syntax:**
```
STOPSIGNAL <signal>
```

**Parameters:**
| Parameter | Description |
|-----------|-------------|
| `<signal>` | Signal name (e.g., `SIGTERM`, `SIGKILL`, `SIGINT`) or number (e.g., `15`, `9`, `2`) |

**Common Signals:**
| Signal | Number | Use Case |
|--------|--------|----------|
| `SIGTERM` | 15 | Default graceful shutdown signal |
| `SIGKILL` | 9 | Force kill — cannot be caught or ignored |
| `SIGINT` | 2 | Interrupt (like Ctrl+C) |
| `SIGHUP` | 1 | Reload configuration |
| `SIGQUIT` | 3 | Quit with core dump |

**Examples:**
```dockerfile
# Default (SIGTERM)
STOPSIGNAL SIGTERM

# Numeric form
STOPSIGNAL 15

# For apps that handle SIGINT for shutdown
STOPSIGNAL SIGINT

# For apps that reload config on SIGHUP
STOPSIGNAL SIGHUP

# docker stop uses SIGTERM then SIGKILL after timeout
# docker kill sends SIGKILL immediately
# Override at runtime:
# docker run --stop-signal=SIGINT myimage
```

---

## 15. HEALTHCHECK

**Description:** Tells Docker how to test that the container is still working. When a health check is configured, Docker adds a health status (`healthy`, `unhealthy`, `starting`) visible via `docker ps` and `docker inspect`.

**Syntax:**
```
HEALTHCHECK [OPTIONS] CMD <command>   # run command to check health
HEALTHCHECK NONE                      # disable inherited HEALTHCHECK
```

**Options:**
| Option | Default | Description |
|--------|---------|-------------|
| `--interval=<duration>` | `30s` | Time between health checks |
| `--timeout=<duration>` | `30s` | Time before a check is considered failed |
| `--start-period=<duration>` | `0s` | Initialization time before checks count as failures |
| `--start-interval=<duration>` | `5s` | Interval during start period (Docker 25+) |
| `--retries=<number>` | `3` | Consecutive failures needed to mark as unhealthy |

**Exit Codes:**
| Code | Meaning |
|------|---------|
| `0` | Healthy |
| `1` | Unhealthy |
| `2` | Reserved (do not use) |

**Examples:**
```dockerfile
# HTTP health check
HEALTHCHECK --interval=30s --timeout=10s --start-period=5s --retries=3 \
    CMD curl -f http://localhost:8080/health || exit 1

# Using wget (for Alpine images without curl)
HEALTHCHECK --interval=30s --timeout=5s --retries=3 \
    CMD wget -qO- http://localhost/ping || exit 1

# TCP check
HEALTHCHECK --interval=10s --timeout=5s \
    CMD nc -z localhost 5432 || exit 1

# Custom script
HEALTHCHECK --interval=60s --timeout=10s --retries=5 \
    CMD ["/usr/local/bin/healthcheck.sh"]

# Database health check
HEALTHCHECK --interval=10s --timeout=5s --retries=5 \
    CMD pg_isready -U postgres || exit 1

# Redis health check
HEALTHCHECK --interval=15s --timeout=5s \
    CMD redis-cli ping | grep PONG || exit 1

# Disable inherited healthcheck
HEALTHCHECK NONE
```

---

## 16. SHELL

**Description:** Overrides the default shell used for the shell form of instructions (`RUN`, `CMD`, `ENTRYPOINT`). Default shell is `["/bin/sh", "-c"]` on Linux and `["cmd", "/S", "/C"]` on Windows.

**Syntax:**
```
SHELL ["executable", "parameters"]
```

**Parameters:**
| Parameter | Description |
|-----------|-------------|
| `executable` | Path to the shell executable |
| `parameters` | Arguments to pass to the shell |

**Examples:**
```dockerfile
# Switch to bash (enables bash-specific features like [[ ]])
SHELL ["/bin/bash", "-c"]
RUN echo "Using bash: $BASH_VERSION"

# Bash with pipefail (fail if any pipe command fails)
SHELL ["/bin/bash", "-o", "pipefail", "-c"]
RUN curl https://example.com | grep "hello"

# PowerShell on Windows
SHELL ["powershell", "-Command", "$ErrorActionPreference = 'Stop';"]
RUN Write-Host "Hello from PowerShell"

# PowerShell with specific version
SHELL ["pwsh", "-Command"]

# Fish shell
SHELL ["/usr/bin/fish", "-c"]

# Zsh
SHELL ["/bin/zsh", "-c"]

# Using in Windows containers
FROM mcr.microsoft.com/windows/servercore:ltsc2022
SHELL ["powershell", "-Command", "$ErrorActionPreference = 'Stop'; $ProgressPreference = 'SilentlyContinue';"]
RUN Invoke-WebRequest -Uri https://example.com/installer.msi -OutFile installer.msi
```

---

## 17. ONBUILD

**Description:** Adds a trigger instruction to the image that will be executed when the image is used as a base image in another Dockerfile's FROM. Think of it as a "deferred" instruction for downstream images.

**Syntax:**
```
ONBUILD <INSTRUCTION>
```

**Parameters:**
| Parameter | Description |
|-----------|-------------|
| `<INSTRUCTION>` | Any Dockerfile instruction except FROM, MAINTAINER, and ONBUILD itself |

**Examples:**
```dockerfile
# In a base image Dockerfile
FROM node:20-alpine
WORKDIR /app
ONBUILD COPY package*.json ./
ONBUILD RUN npm ci
ONBUILD COPY . .

# When a child Dockerfile uses this base:
# FROM my-node-base
# (ONBUILD instructions execute automatically here)

# Python base image
FROM python:3.12-slim
WORKDIR /app
ONBUILD COPY requirements.txt ./
ONBUILD RUN pip install --no-cache-dir -r requirements.txt
ONBUILD COPY . .
CMD ["python", "app.py"]

# Use case: standardized build pipeline
FROM company-base:latest
# The above FROM triggers all ONBUILD instructions automatically
# No need to repeat copy/install in every child Dockerfile

# View ONBUILD triggers:
# docker inspect --format='{{.Config.OnBuild}}' myimage
```

---

## 18. MAINTAINER (Deprecated)

**Description:** Sets the author field of the image. **Deprecated** — use LABEL with `maintainer` or `org.opencontainers.image.authors` instead.

**Syntax:**
```
MAINTAINER <name>
```

**Examples:**
```dockerfile
# Deprecated — avoid in new Dockerfiles
MAINTAINER Alice <alice@example.com>

# Use LABEL instead (recommended)
LABEL maintainer="Alice <alice@example.com>"
LABEL org.opencontainers.image.authors="Alice <alice@example.com>"
```

---

## 19. Multi-Stage Build Patterns

**Description:** Multi-stage builds allow you to use multiple FROM statements. Each FROM begins a new stage. You can selectively copy artifacts from one stage to another, leaving behind everything you don't need in the final image.

**Examples:**
```dockerfile
# === Go Application ===
FROM golang:1.22-alpine AS builder
WORKDIR /build
COPY go.mod go.sum ./
RUN go mod download
COPY . .
RUN CGO_ENABLED=0 GOOS=linux go build -o myapp .

FROM scratch AS final
COPY --from=builder /build/myapp /myapp
EXPOSE 8080
ENTRYPOINT ["/myapp"]


# === Node.js Build + Nginx Serve ===
FROM node:20-alpine AS deps
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production

FROM node:20-alpine AS builder
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .
RUN npm run build

FROM nginx:1.25-alpine AS production
COPY --from=builder /app/dist /usr/share/nginx/html
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]


# === Python Application ===
FROM python:3.12-slim AS builder
WORKDIR /app
RUN pip install --user --no-cache-dir \
    flask gunicorn psycopg2-binary

FROM python:3.12-slim AS production
WORKDIR /app
COPY --from=builder /root/.local /root/.local
COPY . .
ENV PATH=/root/.local/bin:$PATH
EXPOSE 5000
CMD ["gunicorn", "app:app", "-b", "0.0.0.0:5000"]


# === Target a specific stage ===
# docker build --target builder -t myapp:builder .
# docker build --target production -t myapp:prod .
```

---

## 20. BuildKit Special Syntax

**Description:** Docker BuildKit unlocks advanced features via syntax directives and mount options. Enable with `DOCKER_BUILDKIT=1` or via `buildkitd`.

**Syntax Directive:**
```dockerfile
# syntax=docker/dockerfile:1
# syntax=docker/dockerfile:1.6
```

**Examples:**
```dockerfile
# syntax=docker/dockerfile:1.6

# ── Cache Mounts ──────────────────────────────────
FROM node:20 AS deps
WORKDIR /app
COPY package*.json ./
RUN --mount=type=cache,target=/root/.npm \
    npm ci

# ── Secret Mounts (never stored in image layers) ──
RUN --mount=type=secret,id=npmrc \
    cp /run/secrets/npmrc ~/.npmrc && npm install

# Build with:
# docker build --secret id=npmrc,src=$HOME/.npmrc .

# ── SSH Mounts ────────────────────────────────────
RUN --mount=type=ssh \
    git clone git@github.com:private/repo.git /app

# Build with:
# docker build --ssh default .

# ── Tmpfs Mounts ──────────────────────────────────
RUN --mount=type=tmpfs,target=/tmp \
    ./build.sh  # temp files not stored in layer

# ── Bind Mounts ───────────────────────────────────
RUN --mount=type=bind,source=.,target=/src,readonly \
    cp -r /src /app

# ── Here Documents (BuildKit 1.4+) ────────────────
RUN <<EOF
    apt-get update
    apt-get install -y curl git
    rm -rf /var/lib/apt/lists/*
EOF

COPY <<EOF /app/config.json
{
  "env": "production",
  "port": 3000
}
EOF
```

---

## 21. Complete Real-World Examples

### Node.js Production Image
```dockerfile
# syntax=docker/dockerfile:1
FROM node:20-alpine AS base
WORKDIR /app
ENV NODE_ENV=production

FROM base AS deps
COPY package*.json ./
RUN --mount=type=cache,target=/root/.npm \
    npm ci --only=production

FROM base AS builder
COPY package*.json ./
RUN --mount=type=cache,target=/root/.npm \
    npm ci
COPY . .
RUN npm run build

FROM base AS runner
RUN addgroup -S nodejs && adduser -S -G nodejs nextjs
COPY --from=deps /app/node_modules ./node_modules
COPY --from=builder /app/dist ./dist
USER nextjs
EXPOSE 3000
HEALTHCHECK --interval=30s --timeout=5s \
    CMD wget -qO- http://localhost:3000/health || exit 1
CMD ["node", "dist/server.js"]
```

### Python/FastAPI Production Image
```dockerfile
# syntax=docker/dockerfile:1
FROM python:3.12-slim AS builder
WORKDIR /app
RUN --mount=type=cache,target=/root/.cache/pip \
    pip install --user poetry
COPY pyproject.toml poetry.lock ./
RUN /root/.local/bin/poetry export -f requirements.txt -o requirements.txt --without-hashes
RUN --mount=type=cache,target=/root/.cache/pip \
    pip install --user --no-cache-dir -r requirements.txt

FROM python:3.12-slim AS production
WORKDIR /app
COPY --from=builder /root/.local /root/.local
COPY . .
RUN groupadd -r appgroup && useradd -r -g appgroup appuser \
    && chown -R appuser:appgroup /app
USER appuser
ENV PATH=/root/.local/bin:$PATH
EXPOSE 8000
HEALTHCHECK --interval=30s --timeout=10s --start-period=10s \
    CMD curl -f http://localhost:8000/health || exit 1
CMD ["uvicorn", "main:app", "--host", "0.0.0.0", "--port", "8000"]
```

### Static Site with Nginx
```dockerfile
# syntax=docker/dockerfile:1
FROM node:20-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN --mount=type=cache,target=/root/.npm \
    npm ci
COPY . .
ARG VITE_API_URL
RUN npm run build

FROM nginx:1.25-alpine AS production
LABEL org.opencontainers.image.title="My Static Site" \
      org.opencontainers.image.version="1.0.0"
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=builder /app/dist /usr/share/nginx/html
EXPOSE 80
STOPSIGNAL SIGQUIT
HEALTHCHECK --interval=30s --timeout=5s \
    CMD curl -f http://localhost/ || exit 1
CMD ["nginx", "-g", "daemon off;"]
```

---

## Quick Reference Table

| Instruction | Persists in Image | Overridable at Runtime | Creates Layer |
|-------------|:-----------------:|:----------------------:|:-------------:|
| FROM        | —                 | No                     | No            |
| ARG         | No                | `--build-arg`          | No            |
| ENV         | Yes               | `-e` / `--env`         | Yes           |
| LABEL       | Yes               | No                     | No (metadata) |
| RUN         | Yes               | No                     | Yes           |
| COPY        | Yes               | No                     | Yes           |
| ADD         | Yes               | No                     | Yes           |
| WORKDIR     | Yes               | No                     | Yes           |
| EXPOSE      | Yes (docs only)   | `-p` / `--publish`     | No (metadata) |
| CMD         | Yes               | `docker run [cmd]`     | No (metadata) |
| ENTRYPOINT  | Yes               | `--entrypoint`         | No (metadata) |
| USER        | Yes               | `--user`               | No (metadata) |
| VOLUME      | Yes               | `-v` / `--volume`      | Yes           |
| STOPSIGNAL  | Yes               | `--stop-signal`        | No (metadata) |
| HEALTHCHECK | Yes               | `--health-cmd` etc.    | No (metadata) |
| SHELL       | Yes               | No                     | No (metadata) |
| ONBUILD     | Yes (trigger)     | No                     | No (metadata) |
| MAINTAINER  | Yes (deprecated)  | No                     | No (metadata) |
