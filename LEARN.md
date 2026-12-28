# CI/CD lab: finish each stage before starting the next

## Stage 1: run it on your PC (Docker)
    docker compose up --build
Open http://localhost and refresh; the count goes up. Stop with `docker compose down`.
Learn: images, containers, ports, how `web` reaches `api` by service name.

## Stage 2: put it on GitHub
Create an empty repo called `cicd-lab`, then:

    git init -b main
    git add .
    git commit -m "first version"
    git remote add origin https://github.com/YOUR-USER/cicd-lab.git
    git push -u origin main

## Stage 3: deploy by hand to EC2
Create a new Amazon Linux 2023 instance. Security group: port 80 open to all, port 22 only to your IP. Connect with SSH, then:

    sudo dnf install -y docker git
    sudo systemctl enable --now docker
    sudo usermod -aG docker ec2-user
    sudo mkdir -p /usr/local/lib/docker/cli-plugins
    sudo curl -SL https://github.com/docker/compose/releases/download/v2.32.4/docker-compose-linux-x86_64 -o /usr/local/lib/docker/cli-plugins/docker-compose
    sudo curl -SL https://github.com/docker/buildx/releases/download/v0.19.3/buildx-v0.19.3.linux-amd64 -o /usr/local/lib/docker/cli-plugins/docker-buildx
    sudo chmod +x /usr/local/lib/docker/cli-plugins/*

Log out, log in again, then (public repo):

    git clone https://github.com/YOUR-USER/cicd-lab.git
    cd cicd-lab && docker compose up -d --build

Open `http://<EC2 public DNS>`. That is your public URL.

## Stage 4: automate with Jenkins
From the `jenkins` folder on your PC:

    docker build -t lab-jenkins .
    docker run -d --name lab-jenkins -u root -p 8080:8080 -v lab_jenkins:/var/jenkins_home -v /var/run/docker.sock:/var/run/docker.sock lab-jenkins
    docker logs lab-jenkins

1. Open http://localhost:8080, paste the password from the log, install suggested plugins.
2. Add a credential: "SSH Username with private key", ID `ec2-key`, user `ec2-user`, paste your `.pem`.
3. Put your EC2 DNS in `Jenkinsfile`, commit and push.
4. New item > Pipeline > Pipeline script from SCM > Git > repo URL, branch `*/main`.
5. Click **Build Now**. Jenkins takes over the containers you started in Stage 3.

## Stage 5: see CI/CD work
Change `v1` to `v2` in `frontend/index.html`, commit, push. Within about 2 minutes the live page updates by itself.
Then break `server.js` on purpose and find the failure in the Jenkins console output.

## When you finish
Terminate the instance in the EC2 console and check for leftover volumes or Elastic IPs, so nothing keeps charging.
