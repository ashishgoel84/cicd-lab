pipeline {
  agent any

  // Requires GitHub plugin and the job's GitHub hook trigger.
  triggers {
    githubPush()
  }

  parameters {
    string(
      name: 'EC2_HOST',
      defaultValue: '',
      description: 'EC2 public DNS name or IP. Leave blank to run CI without deployment.'
    )
  }

  options {
    timestamps()
    disableConcurrentBuilds()
  }

  environment {
    API_IMAGE = 'cicd-lab-api'
    WEB_IMAGE = 'cicd-lab-web'
  }

  stages {
    stage('Checkout') {
      steps {
        checkout scm
      }
    }

    stage('Validate project files') {
      steps {
        sh '''
          set -eu
          test -f backend/Dockerfile
          test -f backend/package.json
          test -f backend/server.js
          test -f frontend/Dockerfile
          test -f frontend/nginx.conf
          test -f frontend/index.html
          test -f docker-compose.yml
          echo "Required project files are present."
        '''
      }
    }

    stage('Build Docker images') {
      steps {
        sh '''
          set -eu
          docker build -t "$API_IMAGE:$BUILD_NUMBER" ./backend
          docker build -t "$WEB_IMAGE:$BUILD_NUMBER" ./frontend
        '''
      }
    }

    stage('Deploy to EC2') {
      when {
        expression { return params.EC2_HOST?.trim() }
      }
      steps {
        withCredentials([
          sshUserPrivateKey(
            credentialsId: 'ec2-key',
            keyFileVariable: 'EC2_SSH_KEY',
            usernameVariable: 'EC2_SSH_USER'
          )
        ]) {
          sh '''
            set -eu
            test -n "$EC2_SSH_USER"
            mkdir -p ~/.ssh
            chmod 700 ~/.ssh
            ssh-keyscan -H "$EC2_HOST" >> ~/.ssh/known_hosts

            tar czf - backend frontend docker-compose.yml |
              ssh -i "$EC2_SSH_KEY" "$EC2_SSH_USER@$EC2_HOST"                 'mkdir -p ~/cicd-lab && tar xzf - -C ~/cicd-lab'

            ssh -i "$EC2_SSH_KEY" "$EC2_SSH_USER@$EC2_HOST"               'cd ~/cicd-lab && docker compose up -d --build'
          '''
        }
      }
    }

    stage('Smoke test') {
      when {
        expression { return params.EC2_HOST?.trim() }
      }
      steps {
        sh '''
          set -eu
          curl --fail --silent --show-error             --retry 10 --retry-delay 3 --retry-all-errors             "http://$EC2_HOST/api/visits"
        '''
      }
    }
  }

  post {
    success {
      echo 'CI/CD pipeline completed successfully.'
    }
    failure {
      echo 'Pipeline failed. Review the stage logs above.'
    }
  }
}
