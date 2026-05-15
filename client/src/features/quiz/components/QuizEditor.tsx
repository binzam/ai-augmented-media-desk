import { useState } from "react";
import { useUpdateQuiz, useRewriteQuiz, usePostQuiz } from "../hooks/use-quiz";
import type { Quiz } from "../types/quiz-types";

export const QuizEditor = ({ quiz }: { quiz: Quiz }) => {
  const [editedQuiz, setEditedQuiz] = useState<Quiz>(quiz);
  const [rewriteInstructions, setRewriteInstructions] = useState("");

  const { mutate: updateQuiz, isPending: isUpdating } = useUpdateQuiz();
  const { mutate: rewriteQuiz, isPending: isRewriting } = useRewriteQuiz();
  const { mutate: postQuiz, isPending: isPosting } = usePostQuiz();

  const handleSave = () => updateQuiz({ id: quiz._id, data: editedQuiz });

  const handleOptionChange = (index: number, value: string) => {
    const newOptions = [...editedQuiz.options];
    newOptions[index] = value;
    setEditedQuiz({ ...editedQuiz, options: newOptions });
  };

  if (quiz.status === "published") {
    return (
      <div className="bg-white p-6 rounded-xl border border-green-200 shadow-sm mt-4">
        <div className="flex justify-between items-center mb-3">
          <span className="bg-green-100 text-green-800 text-xs px-2 py-1 rounded-full font-semibold">
            Published to Channel
          </span>
          <span className="text-sm font-medium text-gray-500">
            Total Votes: {quiz.totalVoterCount || 0}
          </span>
        </div>

        <h4 className="font-bold text-lg mb-4">{quiz.question}</h4>

        {/* Statistics View */}
        <div className="space-y-3 mb-2">
          {quiz.options.map((opt, idx) => {
            const votes = quiz.optionStats?.[idx] || 0;
            const percentage =
              quiz.totalVoterCount > 0
                ? Math.round((votes / quiz.totalVoterCount) * 100)
                : 0;
            const isCorrect = idx === quiz.correctOptionIndex;

            return (
              <div
                key={idx}
                className="relative bg-gray-50 border border-gray-200 rounded p-3 overflow-hidden"
              >
                {/* Progress bar background */}
                <div
                  className={`absolute top-0 left-0 h-full opacity-20 transition-all duration-500 ${isCorrect ? "bg-green-500" : "bg-blue-500"}`}
                  style={{ width: `${percentage}%` }}
                />

                <div className="relative flex justify-between items-center z-10">
                  <span
                    className={`font-medium ${isCorrect ? "text-green-800" : "text-gray-700"}`}
                  >
                    {opt} {isCorrect && "✅"}
                  </span>
                  <span className="text-sm font-bold text-gray-600">
                    {percentage}% ({votes})
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  }
  return (
    <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm mt-4 space-y-4">
      {/* Rewrite Section */}
      <div className="flex gap-2">
        <input
          type="text"
          placeholder="AI Rewrite instructions (e.g. Make it harder)"
          value={rewriteInstructions}
          onChange={(e) => setRewriteInstructions(e.target.value)}
          className="flex-1 p-2 border rounded-md text-sm"
        />
        <button
          onClick={() =>
            rewriteQuiz({ id: quiz._id, instructions: rewriteInstructions })
          }
          disabled={isRewriting || !rewriteInstructions}
          className="bg-indigo-100 text-indigo-700 px-4 py-2 rounded-md font-medium text-sm hover:bg-indigo-200 disabled:opacity-50"
        >
          {isRewriting ? "Rewriting..." : "🔄 AI Rewrite"}
        </button>
      </div>

      {/* Editor Form */}
      <div>
        <label className="block text-sm font-bold text-gray-700 mb-1">
          Question
        </label>
        <textarea
          value={editedQuiz.question}
          onChange={(e) =>
            setEditedQuiz({ ...editedQuiz, question: e.target.value })
          }
          className="w-full p-2 border rounded-md"
          rows={2}
        />
      </div>

      <div className="grid gap-3">
        <label className="block text-sm font-bold text-gray-700">
          Options (Select Correct Answer)
        </label>
        {editedQuiz.options.map((opt, index) => (
          <div key={index} className="flex items-center gap-3">
            <input
              type="radio"
              name={`correct-option-${quiz._id}`}
              checked={editedQuiz.correctOptionIndex === index}
              onChange={() =>
                setEditedQuiz({ ...editedQuiz, correctOptionIndex: index })
              }
              className="h-5 w-5 text-purple-600"
            />
            <input
              type="text"
              value={opt}
              onChange={(e) => handleOptionChange(index, e.target.value)}
              className="flex-1 p-2 border rounded-md"
            />
          </div>
        ))}
      </div>

      <div className="flex justify-between items-center pt-4 border-t">
        <button
          onClick={handleSave}
          disabled={isUpdating}
          className="text-gray-600 bg-gray-100 px-4 py-2 rounded-md hover:bg-gray-200"
        >
          {isUpdating ? "Saving..." : "💾 Save Edits"}
        </button>
        <button
          onClick={() => postQuiz(quiz._id)}
          disabled={isPosting}
          className="bg-blue-600 text-white px-6 py-2 rounded-md font-bold hover:bg-blue-700"
        >
          {isPosting ? "Posting..." : "🚀 Post Poll to Group"}
        </button>
      </div>
    </div>
  );
};
