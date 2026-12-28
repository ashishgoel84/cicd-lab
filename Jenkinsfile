pipeline {
  agent any
  triggers { pollSCM('H/2 * * * *') }
  environment {
    EC2_HOST = 'PUT-YOUR-EC2-PUBLIC-DNS-HERE'
  }
  stages {
    stage('Build check') {
      steps {
        sh 'docker build -t lab-api ./backend'
        sh 'docker build -t lab-web ./frontend'
      }
    }
    stage('Deploy') {
      steps {
        withCredentials([sshUserPrivateKey(credentialsId: 'ec2-key', keyFileVariable: 'KEY', usernameVariable: 'SSH_USER')]) {
          sh '''
            SSH="ssh -i $KEY -o StrictHostKeyChecking=accept-new $SSH_USER@$EC2_HOST"
            $SSH "mkdir -p cicd-lab"
            tar czf - backend frontend docker-compose.yml | $SSH "tar xzf - -C cicd-lab"
            $SSH "cd cicd-lab && docker compose up -d --build"
          '''
        }
      }
    }
    stage('Smoke test') {
      steps { sh 'curl -fsS --retry 10 --retry-delay 3 --retry-all-errors http://$EC2_HOST/api/visits' }
    }
  }
}
