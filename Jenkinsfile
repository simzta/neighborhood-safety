pipeline {
     agent any

     tools {nodejs "node"}
     
     stages { 
         stage('Build') { 
            steps { 
                script {
                        sh 'npm install'
                        sh 'npm run build'
                        sh 'npm run export'
                    }
            }
        }
         stage('Deploy') {
              steps {
                script {
                    withCredentials([aws(credentialsId: 'jenkins-main', accessKeyVariable: 'AWS_ACCESS_KEY_ID', secretKeyVariable: 'AWS_SECRET_ACCESS_KEY')]) {
                        sh "aws s3 cp out/ s3://<INSERT_PROD_DNS>.org/ --recursive"
                    }
                }
              }
         }
     }
    post { 
        always { 
            script {
                def googleChatWebhook = "https://chat.googleapis.com/v1/spaces/AAAAoUs72D8/messages?key=AIzaSyDdI0hCZtE6vySjMm-WEfRq3CPzqKqqsHI'&'token=CsfmN3hotP5Vom1RAN9nD4AF1OdO_AqWeHEehdR1tRA"

                String buildResult = currentBuild.currentResult
                def statusIcons = [SUCCESS: 'https://emojis.slackmojis.com/emojis/images/1643514331/3045/jenkins-party.gif?1643514331', UNSTABLE: 'https://emojis.slackmojis.com/emojis/images/1643511247/47419/jenkins-is-fine.gif?1643511247', FAILURE: 'https://emojis.slackmojis.com/emojis/images/1659520601/60442/old_man_yells_at_jenkins.png?1659520601']
                def colors = [SUCCESS: '#5DBCD2', UNSTABLE: '#aca620', FAILURE: '#ff0000']

                String cardTitle = "`${env.JOB_NAME}` has completed runtime"

                def buildStatusIcon = statusIcons[buildResult] ?: 'https://emojis.slackmojis.com/emojis/images/1643508777/51026/jenkins-worried.gif?1643508777'
                def buildStatusTitle = "<b>${currentBuild.currentResult}</b>"

                String buildDetails = currentBuild.resultIsWorseOrEqualTo("UNSTABLE") ? "\nLast commit author: *${env.GIT_LAST_AUTHOR}*\n ```${env.GIT_LAST_COMMIT}```": '';

                String buildAuthor = "Last Commit Author: <b>${env.GIT_LAST_AUTHOR}</b>"
                String buildCommit = "Commit Description: <code>${env.GIT_LAST_COMMIT}</code>"
                String buildRuntime = "Build number ${env.BUILD_ID} took ${currentBuild.durationString}"

                sh """
                curl -X POST -H 'Content-Type: application/json' -d '{
                    "cardsV2": [
                        {
                            "card": {
                                "header": {
                                    "title": "${cardTitle} - ${buildStatusTitle}",
                                    "imageUrl": "${buildStatusIcon}"
                                },
                                "sections": [
                                    {
                                        "header": "Runtime Information",
                                        "widgets": [
                                            {
                                                "textParagraph": {
                                                    "text": "${buildAuthor}"
                                                }
                                            },
                                            {
                                                "textParagraph": {
                                                    "text": "${buildCommit}"
                                                }
                                            },
                                            {
                                                "textParagraph": {
                                                    "text": "${buildRuntime}"
                                                }
                                            }
                                        ]
                                    }
                                ]
                            }
                        }
                    ],
                    "accessoryWidgets": [
                        {
                            "buttonList": {
                                "buttons": [
                                    {
                                        "text": "Build Details",
                                        "icon": {
                                            "materialIcon": {
                                                "name": "link"
                                            }
                                        },
                                        "onClick": {
                                            "openLink": {
                                                "url": "${env.BUILD_URL}"
                                            }
                                        }
                                    }
                                ]
                            }
                        }
                    ]
                }' ${googleChatWebhook}

                """ 
            }
            cleanWs()
        }
    }
}