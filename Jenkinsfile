// Test -> build -> push to GHCR -> deploy to minikube.
// Expects the Jenkins controller from ci/jenkins (docker CLI, kubectl, kustomize); setup is in docs/deployment.md.
pipeline {
    agent any

    options {
        disableConcurrentBuilds()
        buildDiscarder(logRotator(numToKeepStr: '20'))
    }

    environment {
        BACKEND_IMAGE = 'ghcr.io/tyih985/campus_explorer-backend'
        FRONTEND_IMAGE = 'ghcr.io/tyih985/campus_explorer-frontend'
    }

    stages {
        stage('Test') {
            steps {
                // Each Dockerfile's "test" stage type-checks, lints and runs the tests.
                // type=cacheonly runs the stage without leaving an untagged image behind on every build.
                sh 'docker build --progress=plain --target test --output type=cacheonly .'
                sh 'docker build --progress=plain --target test --output type=cacheonly frontend'
            }
        }

        stage('Build') {
            steps {
                script {
                    env.TAG = "sha-${env.GIT_COMMIT.take(7)}"
                }
                sh '''
                    docker build -t "$BACKEND_IMAGE:$TAG" -t "$BACKEND_IMAGE:latest" .
                    docker build -t "$FRONTEND_IMAGE:$TAG" -t "$FRONTEND_IMAGE:latest" frontend
                '''
            }
        }

        stage('Push') {
            steps {
                withCredentials([usernamePassword(credentialsId: 'ghcr-creds', usernameVariable: 'GHCR_USER', passwordVariable: 'GHCR_TOKEN')]) {
                    sh '''
                        echo "$GHCR_TOKEN" | docker login ghcr.io -u "$GHCR_USER" --password-stdin
                        for image in "$BACKEND_IMAGE" "$FRONTEND_IMAGE"; do
                            docker push "$image:$TAG"
                            docker push "$image:latest"
                        done
                    '''
                }
            }
        }

        stage('Deploy') {
            steps {
                withCredentials([file(credentialsId: 'jenkins-kubeconfig-file', variable: 'KUBECONFIG')]) {
                    // Pin this build's tag in the manifests and apply once. Applying ":latest" and then running
                    // `kubectl set image` would roll out twice, because apply resets the image to what the file says.
                    dir('k8s') {
                        sh '''
                            kustomize edit set image "$BACKEND_IMAGE:$TAG" "$FRONTEND_IMAGE:$TAG"
                            kubectl apply -k .
                            kubectl rollout status deployment/backend --timeout=2m
                            kubectl rollout status deployment/frontend --timeout=2m
                        '''
                    }
                }
            }
        }
    }

    post {
        always {
            // Builds share the host's Docker daemon: drop this build's sha tags (":latest" stays) and the registry login.
            sh '''
                docker image rm "$BACKEND_IMAGE:$TAG" "$FRONTEND_IMAGE:$TAG" 2>/dev/null || true
                docker logout ghcr.io || true
            '''
        }
    }
}
