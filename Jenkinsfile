pipeline {
    agent any

    environment {
        DOCKER_HUB_REPO = "sxumy4/cicd-react-app"
        IMAGE_TAG        = "${BUILD_NUMBER}"
        AWS_REGION       = "ap-south-1"
        EKS_CLUSTER      = "cicd-eks-cluster"
        SONAR_PROJECT    = "cicd-react-app"
    }

    stages {

        stage('1. Checkout Source Code') {
            steps {
                git branch: 'main', url: 'https://github.com/WHYSOUMYA/react-eks-minor-project.git'
                echo " Source code checked out"
            }
        }

        stage('2. Clean Workspace') {
            steps {
                dir('react-app') {
                    sh 'rm -rf node_modules build'
                    echo " Workspace cleaned"
                }
            }
        }

        stage('3. Install Dependencies') {
            steps {
                dir('react-app') {
                    sh 'npm install'
                    echo " Dependencies installed"
                }
            }
        }

        stage('4. Unit Testing') {
            steps {
                dir('react-app') {
                    sh 'npm test'
                    echo " Tests passed"
                }
            }
        }

        stage('5. Build React Application') {
            steps {
                dir('react-app') {
                    sh 'npm run build'
                    echo " React app built"
                }
            }
        }

        stage('6. SonarQube Code Scan') {
            steps {
                withSonarQubeEnv('SonarQube') {
                    dir('react-app') {
                        sh """
                            sonar-scanner \
                              -Dsonar.projectKey=${SONAR_PROJECT} \
                              -Dsonar.sources=src \
                              -Dsonar.host.url=http://localhost:9000
                        """
                    }
                }
                echo " SonarQube scan complete"
            }
        }

        stage('7. Quality Gate') {
            steps {
                timeout(time: 5, unit: 'MINUTES') {
                    waitForQualityGate abortPipeline: true
                }
                echo " Quality Gate passed"
            }
        }

        stage('8. Docker Build') {
            steps {
                dir('react-app') {
                    sh "docker build -t ${DOCKER_HUB_REPO}:${IMAGE_TAG} ."
                    sh "docker tag ${DOCKER_HUB_REPO}:${IMAGE_TAG} ${DOCKER_HUB_REPO}:latest"
                    echo " Docker image built"
                }
            }
        }

        stage('9. Trivy Image Scan') {
            steps {
                sh "trivy image --exit-code 0 --severity HIGH,CRITICAL ${DOCKER_HUB_REPO}:${IMAGE_TAG}"
                echo " Trivy scan complete"
            }
        }

        stage('10. Docker Push') {
            steps {
                withCredentials([usernamePassword(
                    credentialsId: 'dockerhub-creds',
                    usernameVariable: 'DOCKER_USER',
                    passwordVariable: 'DOCKER_PASS'
                )]) {
                    sh "echo $DOCKER_PASS | docker login -u $DOCKER_USER --password-stdin"
                    sh "docker push ${DOCKER_HUB_REPO}:${IMAGE_TAG}"
                    sh "docker push ${DOCKER_HUB_REPO}:latest"
                }
                echo " Image pushed to Docker Hub"
            }
        }

        stage('11. Configure AWS CLI') {
            steps {
                withCredentials([[$class: 'AmazonWebServicesCredentialsBinding', credentialsId: 'aws-creds']]) {
                    sh "aws configure set region ${AWS_REGION}"
                    echo " AWS CLI configured"
                }
            }
        }

        stage('12. Connect to Amazon EKS') {
            steps {
                withCredentials([[$class: 'AmazonWebServicesCredentialsBinding', credentialsId: 'aws-creds']]) {
                    sh "aws eks update-kubeconfig --region ${AWS_REGION} --name ${EKS_CLUSTER}"
                    sh "kubectl get nodes"
                    echo " Connected to EKS"
                }
            }
        }

        stage('13. Deploy to Kubernetes') {
            steps {
                sh "sed -i 's|IMAGE_TAG|${IMAGE_TAG}|g' k8s/deployment.yaml"
                sh "kubectl apply -f k8s/deployment.yaml"
                sh "kubectl apply -f k8s/service.yaml"
                echo " Kubernetes manifests applied"
            }
        }

        stage('14. Verify Rollout') {
            steps {
                sh "kubectl rollout status deployment/cicd-react-app --timeout=120s"
                echo " Rollout verified"
            }
        }

        stage('15. Health Check') {
            steps {
                sh "kubectl get pods -l app=cicd-react-app"
                sh "kubectl get svc cicd-react-app-service"
                echo " Health check passed"
            }
        }
    }

    post {
        success { echo " Pipeline completed successfully!" }
        failure { echo " Pipeline failed. Check logs above." }
        always  { sh "docker rmi ${DOCKER_HUB_REPO}:${IMAGE_TAG} || true" }
    }
}
