import React from 'react'
import {
  DragDropContext,
  Droppable,
  Draggable,
  DropResult,
} from 'react-beautiful-dnd'
import { Button, Card, Space, Typography } from 'antd'
import { DeleteOutlined } from '@ant-design/icons'
import styles from './index.module.scss'

const { Text } = Typography

export interface Question {
  id?: string
  sequence?: number
  question?: string
  answerId?: string // 正确答案的ID
}

export interface Answer {
  id?: string
  content?: string
  selectedQuestionId?: string
}

export interface DragAndDropQuizProps {
  questions: Question[]
  answers: Answer[]
  isShowingResults: boolean
  onAnswerChange: (changedAnswers: Answer[], answers: Answer[]) => void
}

const DragAndDropQuiz: React.FC<DragAndDropQuizProps> = ({
  questions,
  answers,
  isShowingResults,
  onAnswerChange,
}) => {
  const onDragStart = (start: any) => {
    console.log('Drag started:', {
      draggableId: start.draggableId,
      source: start.source,
    })
  }

  const onDragEnd = (result: DropResult) => {
    const { destination, source, draggableId } = result

    console.log('Drag ended:', {
      draggableId,
      source,
      destination,
    })

    // If dropped outside a droppable area
    if (!destination) {
      console.log('Answer dropped outside droppable area - no action taken')
      return
    }

    // If dropped in the same position
    if (
      destination.droppableId === source.droppableId &&
      destination.index === source.index
    ) {
      console.log('Answer dropped in same position - no action taken')
      return
    }

    const answerId = draggableId
    const changedAnswers: Answer[] = []

    // If dragged from answers to a question
    if (
      source.droppableId === 'answers' &&
      destination.droppableId.startsWith('question-')
    ) {
      const questionId = destination.droppableId.replace('question-', '')

      console.log(`Answer ${answerId} placed to question ${questionId}`)

      // Find if destination question already has an answer
      const existingAnswer = answers.find(
        (answer) => answer.selectedQuestionId === questionId,
      )

      // If destination question has an answer, release it back to answers list
      if (existingAnswer) {
        console.log(
          `Releasing existing answer ${existingAnswer.id} from question ${questionId}`,
        )
        changedAnswers.push({
          ...existingAnswer,
          selectedQuestionId: undefined,
        })
      }

      // Add the new answer to the question
      const draggedAnswer = answers.find((a) => a.id === answerId)
      if (draggedAnswer) {
        changedAnswers.push({
          ...draggedAnswer,
          selectedQuestionId: questionId,
        })
      }
    }

    // If dragged from a question back to answers
    if (
      source.droppableId.startsWith('question-') &&
      destination.droppableId === 'answers'
    ) {
      const questionId = source.droppableId.replace('question-', '')

      console.log(`Question ${questionId} answer cancelled`)

      const draggedAnswer = answers.find((a) => a.id === answerId)
      if (draggedAnswer) {
        changedAnswers.push({
          ...draggedAnswer,
          selectedQuestionId: undefined,
        })
      }
    }

    // If dragged from one question to another
    if (
      source.droppableId.startsWith('question-') &&
      destination.droppableId.startsWith('question-')
    ) {
      const sourceQuestionId = source.droppableId.replace('question-', '')
      const destQuestionId = destination.droppableId.replace('question-', '')

      console.log(
        `Answer ${answerId} moved from question ${sourceQuestionId} to question ${destQuestionId}`,
      )

      // Find if destination question already has an answer
      const existingAnswer = answers.find(
        (answer) => answer.selectedQuestionId === destQuestionId,
      )

      if (existingAnswer) {
        // Case 1: Destination question has an answer
        console.log(
          `Destination question ${destQuestionId} has answer ${existingAnswer.id}, releasing it`,
        )

        // Release the existing answer from destination question
        changedAnswers.push({
          ...existingAnswer,
          selectedQuestionId: undefined,
        })
      }

      // Move the source answer to destination question
      const draggedAnswer = answers.find((a) => a.id === answerId)
      if (draggedAnswer) {
        changedAnswers.push({
          ...draggedAnswer,
          selectedQuestionId: destQuestionId,
        })
      }
    }

    // Apply all changes at once
    if (changedAnswers.length > 0) {
      console.log('Applying changes:', changedAnswers)
      onAnswerChange(changedAnswers, answers)
    }
  }

  const handleDeleteAnswer = (questionId: string) => {
    console.log(`Delete answer for question ${questionId}`)

    // Find the answer that is selected for this question
    const selectedAnswer = answers.find(
      (answer) => answer.selectedQuestionId === questionId,
    )

    if (selectedAnswer) {
      const changedAnswers = [
        {
          ...selectedAnswer,
          selectedQuestionId: undefined,
        },
      ]

      onAnswerChange(changedAnswers, answers)
    }
  }

  const getAnswerById = (answerId: string) => {
    return answers.find((answer) => answer.id === answerId)
  }

  const getAnswerColor = (
    correctAnswerId: string,
    selectedAnswerId: string,
  ) => {
    if (!isShowingResults) return ''

    // Compare the correct answer ID with the selected answer ID
    const isCorrect = correctAnswerId === selectedAnswerId

    return isCorrect ? styles.correct : styles.incorrect
  }

  const renderQuestion = (question: Question) => {
    const selectedAnswer = answers.find(
      (answer) => answer.selectedQuestionId === question.id,
    )

    // Check if question has an answer selected
    const hasAnswer = !!selectedAnswer

    return (
      <Card
        key={question.id}
        className={`${styles.questionCard} ${hasAnswer ? styles.questionAnswered : ''}`}
        size="small"
      >
        <div className={styles.questionContent}>
          <div className={styles.questionText}>
            <Text strong>
              {question.sequence}. {question.question}
            </Text>
          </div>

          <Droppable droppableId={`question-${question.id}`}>
            {(provided, snapshot) => (
              <div
                ref={provided.innerRef}
                {...provided.droppableProps}
                className={`${styles.dropZone} ${
                  snapshot.isDraggingOver ? styles.dropZoneActive : ''
                }`}
              >
                {selectedAnswer ? (
                  <Draggable
                    key={selectedAnswer.id}
                    draggableId={selectedAnswer.id?.toString() ?? ''}
                    index={0}
                    isDragDisabled={isShowingResults}
                  >
                    {(provided, snapshot) => (
                      <div
                        ref={provided.innerRef}
                        {...provided.draggableProps}
                        {...provided.dragHandleProps}
                        className={`${styles.answerContainer} ${
                          snapshot.isDragging ? styles.answerItemDragging : ''
                        }`}
                      >
                        <Card
                          size="small"
                          className={`${styles.selectedAnswer} ${
                            isShowingResults
                              ? getAnswerColor(
                                  question.answerId ?? '',
                                  selectedAnswer.id ?? '',
                                )
                              : ''
                          }`}
                        >
                          <div className={styles.selectedAnswerContent}>
                            <div className={styles.selectedAnswerText}>
                              <Text>{selectedAnswer.content}</Text>
                            </div>
                            {!isShowingResults && (
                              <Button
                                type="text"
                                size="small"
                                icon={<DeleteOutlined />}
                                onClick={() =>
                                  handleDeleteAnswer(question.id ?? '')
                                }
                                className={styles.deleteButton}
                              />
                            )}
                          </div>
                        </Card>
                      </div>
                    )}
                  </Draggable>
                ) : (
                  <div className={styles.emptyDropZone}>
                    <Text type="secondary">Drop answer here</Text>
                  </div>
                )}
                {provided.placeholder}
              </div>
            )}
          </Droppable>
        </div>
      </Card>
    )
  }

  const renderQuestionsInRows = () => {
    const rows = []
    for (let i = 0; i < questions.length; i += 2) {
      const question1 = questions[i]
      const question2 = questions[i + 1]

      if (question2) {
        // Two questions in a row
        rows.push(
          <div key={`row-${i}`} className={styles.questionsRow}>
            {renderQuestion(question1)}
            {renderQuestion(question2)}
          </div>,
        )
      } else {
        // Single question in a row
        rows.push(
          <div key={`row-${i}`} className={styles.questionsRowSingle}>
            {renderQuestion(question1)}
          </div>,
        )
      }
    }
    return rows
  }

  return (
    <div className={styles.container}>
      <DragDropContext onDragStart={onDragStart} onDragEnd={onDragEnd}>
        {/* Questions Section */}
        <div className={styles.questionsSection}>
          {/* <div className={styles.questionsHeader}>
            <Text strong className={styles.sectionTitle}>
              Questions
            </Text>
          </div> */}
          <div className={styles.questionsList}>{renderQuestionsInRows()}</div>
        </div>

        {/* Answers Section or Results Section */}
        {isShowingResults ? (
          <div className={styles.resultsSection}>
            <div className={styles.resultsContent}>
              <div className={styles.scoreDisplay}>
                <Text strong className={styles.scoreTitle}>
                  Results
                </Text>
                <div className={styles.scoreStats}>
                  <div className={styles.scoreItem}>
                    <Text className={styles.scoreLabel}>Correct:</Text>
                    <Text className={styles.scoreValue}>
                      {
                        questions.filter((question) => {
                          const selectedAnswer = answers.find(
                            (answer) =>
                              answer.selectedQuestionId === question.id,
                          )
                          return (
                            selectedAnswer &&
                            selectedAnswer.id === question.answerId
                          )
                        }).length
                      }
                    </Text>
                  </div>
                  <div className={styles.scoreItem}>
                    <Text className={styles.scoreLabel}>Total:</Text>
                    <Text className={styles.scoreValue}>
                      {questions.length}
                    </Text>
                  </div>
                  <div className={styles.scoreItem}>
                    <Text className={styles.scoreLabel}>Accuracy:</Text>
                    <Text className={styles.scorePercentage}>
                      {Math.round(
                        (questions.filter((question) => {
                          const selectedAnswer = answers.find(
                            (answer) =>
                              answer.selectedQuestionId === question.id,
                          )
                          return (
                            selectedAnswer &&
                            selectedAnswer.id === question.answerId
                          )
                        }).length /
                          questions.length) *
                          100,
                      )}
                      %
                    </Text>
                  </div>
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div className={styles.answersSection}>
            {/* <div className={styles.answersHeader}>
              <Text strong className={styles.sectionTitle}>
                Answers
              </Text>
            </div> */}
            <Droppable droppableId="answers" direction="horizontal">
              {(provided, snapshot) => (
                <div
                  ref={provided.innerRef}
                  {...provided.droppableProps}
                  className={`${styles.answersList} ${
                    snapshot.isDraggingOver ? styles.answersListActive : ''
                  }`}
                >
                  {answers
                    .filter((answer) => !answer.selectedQuestionId)
                    .map((answer, index) => (
                      <Draggable
                        key={answer.id}
                        draggableId={answer.id?.toString() ?? ''}
                        index={index}
                      >
                        {(provided, snapshot) => (
                          <div
                            ref={provided.innerRef}
                            {...provided.draggableProps}
                            {...provided.dragHandleProps}
                            className={`${styles.answerItem} ${
                              snapshot.isDragging
                                ? styles.answerItemDragging
                                : ''
                            }`}
                          >
                            <Card size="small" className={styles.answerCard}>
                              <Text>{answer.content}</Text>
                            </Card>
                          </div>
                        )}
                      </Draggable>
                    ))}
                  {provided.placeholder}
                </div>
              )}
            </Droppable>
          </div>
        )}
      </DragDropContext>
    </div>
  )
}

export default DragAndDropQuiz
