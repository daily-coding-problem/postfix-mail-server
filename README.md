<h1>
  <img src="brand/logo.svg" width="44" height="44" align="absmiddle" alt=""> Postfix Mail Server
</h1>

<p>
  <picture>
    <source media="(prefers-reduced-motion: reduce)" srcset="brand/banner.png">
    <img src="brand/banner.gif" width="800" alt="Postfix Mail Server accepts a message from another container and holds it in its queue.">
  </picture>
</p>

<p>
  <a href="postfix/main.cf"><img src="https://img.shields.io/badge/Postfix-mail%20server-DDD7F4?style=flat-square&labelColor=211B42" alt="Runs Postfix"></a>
  <a href="Dockerfile"><img src="https://img.shields.io/badge/Docker-image-DDD7F4?style=flat-square&labelColor=211B42&logo=docker&logoColor=DDD7F4" alt="Built as a Docker image"></a>
  <a href="docker-compose.yml"><img src="https://img.shields.io/badge/Docker%20Compose-run-DDD7F4?style=flat-square&labelColor=211B42&logo=docker&logoColor=DDD7F4" alt="Runs with Docker Compose"></a>
  <a href="scripts/smoke.sh"><img src="https://img.shields.io/badge/Bash-check-DDD7F4?style=flat-square&labelColor=211B42&logo=gnubash&logoColor=DDD7F4" alt="Checked by a Bash script"></a>
  <a href=".flox/env/manifest.toml"><img src="https://img.shields.io/badge/Flox-dev%20env-DDD7F4?style=flat-square&labelColor=211B42" alt="Developed and checked with Flox"></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/PolyForm%20Shield%201.0.0-license-DDD7F4?style=flat-square&labelColor=211B42" alt="PolyForm Shield 1.0.0 license"></a>
</p>

This project sets up a Postfix mail server using Docker and [mailtrap](https://mailtrap.io). The mail server can be used by other services to send emails.

## Features

- Lightweight Postfix mail server in a Docker container.
- Configurable via `main.cf`.
- Supports email routing using [mailtrap](https://mailtrap.io).
- Routes to all major email providers (`@outlook`, `@gmail`, `@yahoo`, etc.)

## Prerequisites

- Docker
- Docker Compose (optional, for easy setup)

## Getting Started

### 1. Clone the Repository

Clone this repository to your local machine:

```sh
git clone https://github.com/daily-coding-problem/postfix-mail-server.git
cd postfix-mail-server
```

### 2. Create `postfix/sasl_passwd`

Create the [`postfix/sasl_passwd`](/postfix/sasl_passwd) file with your credentials from [mailtrap](https://mailtrap.io).

### 3. Build the Docker Image

Build the Docker image using the `Dockerfile`:

```sh
docker compose build
```

### 4. Run the Docker Container

Run the Docker container with the built image:

```sh
docker compose up
```

### 5. Test Sending Emails

You can test sending emails by connecting to the mail server from another container or from your host machine using `telnet`:

```sh
telnet localhost 25
```

Once connected, use the following SMTP commands to send an email:

```
HELO localhost
MAIL FROM:<sender@example.com>
RCPT TO:<recipient@example.com>
DATA
Subject: Test Email

This is a test email.
.
QUIT
```

To check the whole path at once, run [Bellows](https://github.com/cinderwood-labs/bellows). It builds the image, starts it, sends one made-up message from a second container and finds it in the queue. It needs Flox, [Colima](https://github.com/abiosoft/colima) and the Docker CLI, and nothing leaves your computer by mail.

```sh
bellows verify --repository daily-coding-problem/postfix-mail-server --base origin/main --profile local
```

## License

This project is licensed under the [PolyForm Shield License 1.0.0](https://polyformproject.org/licenses/shield/1.0.0/) -- see [LICENSE](LICENSE) for details.
