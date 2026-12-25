# Postfix Mail Server

A Postfix container that relays mail to [Mailtrap](https://mailtrap.io).

## Checks

There are no hosted workflows. Before each push, after committing:

```sh
bellows verify --repository daily-coding-problem/postfix-mail-server --base origin/main --profile local
```

It needs Flox, Colima and the Docker CLI. `scripts/smoke.sh` starts its own Colima machine and deletes it.

`postfix/sasl_passwd` holds a placeholder. Never commit a real login.
