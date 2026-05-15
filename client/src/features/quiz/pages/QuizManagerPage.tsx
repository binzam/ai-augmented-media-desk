import { useParams } from "react-router-dom";
import { QuizEditor } from "../components/QuizEditor";
import { useDraftQuizzes, useGenerateQuiz } from "../hooks/use-quiz";

export const QuizManagerPage = () => {
  const { draftId } = useParams<{ draftId: string }>();

  if (!draftId) {
    return (
      <div className="p-6 text-red-500">Error: No Draft ID specified.</div>
    );
  }

  return <QuizManager draftId={draftId} />;
};

export const QuizManager = ({ draftId }: { draftId: string }) => {
  const { data: quizzes, isLoading } = useDraftQuizzes(draftId);
  const { mutate: generateQuiz, isPending: isGenerating } = useGenerateQuiz();

  return (
    <div className="mt-8 border-t pt-6">
      <div className="flex justify-between items-center mb-4">
        <h3 className="text-xl font-bold text-gray-800">Associated Quiz</h3>
        {(!quizzes || quizzes.length === 0) && (
          <button
            onClick={() => generateQuiz(draftId)}
            disabled={isGenerating}
            className="bg-purple-600 text-white px-4 py-2 rounded-md font-medium hover:bg-purple-700 disabled:opacity-50"
          >
            {isGenerating ? "Generating..." : "✨ Generate AI Quiz"}
          </button>
        )}
      </div>

      {isLoading && <p className="animate-pulse">Loading quizzes...</p>}

      {quizzes?.map((quiz) => (
        <QuizEditor key={quiz._id} quiz={quiz} />
      ))}
    </div>
  );
};
