import { Navigate, Route, Routes } from "react-router-dom";
import Dashboard from "./features/dashboard/pages/Dashboard";
import LoadingScreen from "./components/LoadingScreen";
import { Suspense } from "react";
import MainLayout from "./layouts/MainLayout";
import RssFeedPage from "./features/rss-feed/pages/RssFeedPage";
import DraftsPage from "./features/drafts/pages/DraftsPage";
// import { QuizManager, QuizManagerPage } from "./features/quiz/pages/QuizManagerPage";

function App() {
  return (
    <Suspense fallback={<LoadingScreen />}>
      <Routes>
        <Route path="/" element={<MainLayout />}>
          <Route index element={<Dashboard />} />
          <Route path="/rss-feed" element={<RssFeedPage />} />
          <Route path="/leaderboard" element={<Dashboard />} />
          <Route path="/settings" element={<Dashboard />} />
          <Route path="/drafts" element={<DraftsPage />} />
          {/* <Route path="/quizzes" element={<QuizManager />} /> */}
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Suspense>
  );
}

export default App;
