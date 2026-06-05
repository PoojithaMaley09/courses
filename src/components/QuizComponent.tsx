'use client';

import { useState } from 'react';
import { QuizQuestion } from '@/types/course';
import { Icon } from './Icons';

interface QuizComponentProps {
  questions: QuizQuestion[];
  lessonTitle: string;
  lessonId?: string;
}

export default function QuizComponent({ questions, lessonTitle, lessonId }: QuizComponentProps) {
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState<Record<number, number>>({});
  const [showResults, setShowResults] = useState(false);
  const [showExplanation, setShowExplanation] = useState<number | null>(null);

  const handleSelectAnswer = (questionIndex: number, answerIndex: number) => {
    if (showResults) return;
    setSelectedAnswers((prev) => ({
      ...prev,
      [questionIndex]: answerIndex,
    }));
    setShowExplanation(questionIndex);
  };

  const handleSubmitQuiz = () => {
    setShowResults(true);
    if (lessonId) {
      const score = getScore();
      fetch('/api/progress/event', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          eventType: 'quiz_submitted',
          lessonId,
          quizScore: score,
          completionStatus: 'completed',
        }),
      }).catch(() => undefined);
    }
  };

  const handleResetQuiz = () => {
    setSelectedAnswers({});
    setShowResults(false);
    setShowExplanation(null);
    setCurrentQuestion(0);
  };

  const getScore = () => {
    let correct = 0;
    questions.forEach((q, index) => {
      if (selectedAnswers[index] === q.correctAnswer) {
        correct++;
      }
    });
    return correct;
  };

  const question = questions[currentQuestion];
  const isAnswered = selectedAnswers[currentQuestion] !== undefined;
  const isCorrect = selectedAnswers[currentQuestion] === question?.correctAnswer;

  if (questions.length === 0) {
    return (
      <div className="bg-gray-800 rounded-lg p-6">
        <p className="text-gray-400">No quiz questions available for this lesson.</p>
      </div>
    );
  }

  return (
    <div className="bg-gray-800 rounded-lg p-6">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-xl font-bold text-gray-900 flex items-center gap-2">
          <Icon.ClipboardCheck className="w-4 h-4 text-emerald-600" /> Quiz: {lessonTitle}
        </h3>
        {showResults && (
          <div className="flex items-center gap-4">
            <span className="text-lg font-semibold text-emerald-600">
              Score: {getScore()}/{questions.length}
            </span>
            <button
              onClick={handleResetQuiz}
              className="px-4 py-2 bg-blue-600 hover:bg-blue-700 rounded-lg text-gray-900 text-sm"
            >
              Retry Quiz
            </button>
          </div>
        )}
      </div>

      {/* Progress indicators */}
      <div className="flex gap-2 mb-6">
        {questions.map((_, index) => (
          <button
            key={index}
            onClick={() => setCurrentQuestion(index)}
            className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium transition-colors ${
              currentQuestion === index
                ? 'bg-blue-600 text-gray-900'
                : showResults
                ? selectedAnswers[index] === questions[index].correctAnswer
                  ? 'bg-green-600 text-gray-900'
                  : selectedAnswers[index] !== undefined
                  ? 'bg-red-600 text-gray-900'
                  : 'bg-gray-700 text-gray-300'
                : selectedAnswers[index] !== undefined
                ? 'bg-blue-500/50 text-gray-900'
                : 'bg-gray-700 text-gray-300'
            }`}
          >
            {index + 1}
          </button>
        ))}
      </div>

      {/* Question */}
      <div className="mb-6">
        <p className="text-lg text-gray-900 mb-4">
          <span className="text-blue-600 font-semibold">Q{currentQuestion + 1}:</span>{' '}
          {question.question}
        </p>

        <div className="space-y-3">
          {question.options.map((option, index) => {
            const isSelected = selectedAnswers[currentQuestion] === index;
            const isCorrectOption = index === question.correctAnswer;
            
            let optionClass = 'bg-gray-700 hover:bg-gray-600 border-gray-600';
            
            if (showResults || (isAnswered && showExplanation === currentQuestion)) {
              if (isCorrectOption) {
                optionClass = 'bg-emerald-50 border-green-500';
              } else if (isSelected && !isCorrectOption) {
                optionClass = 'bg-red-50 border-red-500';
              }
            } else if (isSelected) {
              optionClass = 'bg-blue-50 border-blue-500';
            }

            return (
              <button
                key={index}
                onClick={() => handleSelectAnswer(currentQuestion, index)}
                disabled={showResults}
                className={`w-full p-4 rounded-lg border-2 text-left transition-all ${optionClass} ${
                  showResults ? 'cursor-default' : 'cursor-pointer'
                }`}
              >
                <span className="flex items-center gap-3">
                  <span className="w-6 h-6 rounded-full bg-gray-600 flex items-center justify-center text-sm font-medium">
                    {String.fromCharCode(65 + index)}
                  </span>
                  <span className="text-gray-900">{option}</span>
                  {(showResults || (isAnswered && showExplanation === currentQuestion)) && isCorrectOption && (
                    <span className="ml-auto text-emerald-600 flex items-center gap-1">
                      <Icon.CheckCircle className="w-4 h-4" /> Correct
                    </span>
                  )}
                  {(showResults || (isAnswered && showExplanation === currentQuestion)) && isSelected && !isCorrectOption && (
                    <span className="ml-auto text-red-600 flex items-center gap-1">
                      <Icon.TimesCircle className="w-4 h-4" /> Incorrect
                    </span>
                  )}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Explanation */}
      {(showResults || (isAnswered && showExplanation === currentQuestion)) && (
        <div className={`p-4 rounded-lg mb-6 ${isCorrect ? 'bg-emerald-50' : 'bg-amber-50'}`}>
          <p className="text-sm font-medium mb-1 text-amber-600 flex items-center gap-1">
            <Icon.Lightbulb className="w-4 h-4" /> Explanation:
          </p>
          <p className="text-gray-300">{question.explanation}</p>
        </div>
      )}

      {/* Navigation */}
      <div className="flex justify-between">
        <button
          onClick={() => setCurrentQuestion((prev) => Math.max(0, prev - 1))}
          disabled={currentQuestion === 0}
          className="px-4 py-2 bg-gray-700 hover:bg-gray-600 disabled:opacity-50 disabled:cursor-not-allowed rounded-lg text-gray-900"
        >
          <span className="flex items-center gap-2">
            <Icon.ArrowLeft className="w-3.5 h-3.5" /> Previous
          </span>
        </button>

        {currentQuestion === questions.length - 1 ? (
          !showResults && (
            <button
              onClick={handleSubmitQuiz}
              disabled={Object.keys(selectedAnswers).length !== questions.length}
              className="px-6 py-2 bg-green-600 hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed rounded-lg text-gray-900 font-medium"
            >
              Submit Quiz
            </button>
          )
        ) : (
          <button
            onClick={() => setCurrentQuestion((prev) => Math.min(questions.length - 1, prev + 1))}
            className="px-4 py-2 bg-gray-700 hover:bg-gray-600 rounded-lg text-gray-900"
          >
            <span className="flex items-center gap-2">
              Next <Icon.ArrowRight className="w-3.5 h-3.5" />
            </span>
          </button>
        )}
      </div>
    </div>
  );
}
