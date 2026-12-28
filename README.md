# CI/CD Lab

A small containerized application for practising a GitHub → Jenkins → Docker → AWS EC2 delivery pipeline.

## Architecture

```text
Browser → Nginx frontend (:80) → Express API (:3000) → Redis
```

Jenkins checks out the repository, validates required files, builds both Docker images, optionally deploys to EC2 over SSH, and runs an HTTP smoke test.

## Layout

- `backend/` – Express API and Dockerfile
- `frontend/` – static frontend, Nginx configuration and Dockerfile
- `jenkins/` – custom Jenkins controller image
- `Jenkinsfile` – declarative pipeline
- `docker-compose.yml` – application services

## Prerequisites

- Docker Engine and Docker Compose plugin
- Git
- Jenkins with Pipeline and GitHub plugins for CI/CD
- A Jenkins agent with Docker CLI/daemon access plus `ssh`, `ssh-keyscan`, `tar`, and `curl`

## Run locally

From the repository root:

```bash
docker compose up -d --build
docker compose ps
```

Open `http://localhost`. Refreshing the page calls `/api/visits` and increments the Redis-backed counter.

```bash
docker compose logs -f web api redis
docker compose down
```

## Jenkins configuration

1. Create a Pipeline job (or Multibranch Pipeline) connected to this repository and branch `main`.
2. Ensure the Jenkins agent can run Docker commands.
3. Add an SSH private-key credential with ID `ec2-key`; set its username to the EC2 login user (often `ec2-user` or `ubuntu`, depending on the AMI).
4. Supply the `EC2_HOST` build parameter with the EC2 public DNS name or IP. Leave it blank to run CI/build checks without deployment.
5. Configure a GitHub webhook to `https://YOUR-JENKINS-URL/github-webhook/`. Enable **GitHub hook trigger for GITScm polling** on the Jenkins job. Jenkins must be reachable by GitHub.
6. Push a commit and inspect the Jenkins console output.

The EC2 security group must allow SSH (TCP 22) from trusted source IPs and HTTP (TCP 80) from intended clients. Restrict SSH rather than exposing it broadly.

## Security

- Never commit GitHub tokens, SSH private keys, passwords, or real `.env` files.
- Store secrets in Jenkins Credentials.
- Use a restricted EC2 deployment user and least-privilege security-group rules.
- Rotate credentials if accidentally exposed.

## Endpoint

- `GET /` – frontend
- `GET /api/visits` – increments and returns the Redis visit count

## Troubleshooting

- API failure: inspect `docker compose logs api redis`.
- Docker build failure in Jenkins: verify Docker access on the agent.
- SSH failure: verify `ec2-key`, EC2 username, host, key, and security-group rules.
- Webhook failure: verify public Jenkins reachability, GitHub plugin, webhook URL, and job trigger.
