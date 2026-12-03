import { lazy } from 'react'
import { HashRouter, Route, Routes } from 'react-router'
import { ProtectedRoute } from './components/ProtectedRoute'
import { RootLayout } from './components/RootLayout'
import HomePage from './pages/HomePage'
import NotFoundPage from './pages/NotFoundPage'

// Pages that are loaded only when they are opened
const AboutPage = lazy(() => import('./pages/AboutPage'))
const QuestionsPage = lazy(() => import('./pages/QuestionsPage'))
const QuestionDetailsPage = lazy(() => import('./pages/QuestionDetailsPage'))
const AskQuestionPage = lazy(() => import('./pages/AskQuestionPage'))
const DashboardPage = lazy(() => import('./pages/DashboardPage'))
const BookmarksPage = lazy(() => import('./pages/BookmarksPage'))
const LoginPage = lazy(() => import('./pages/LoginPage'))
const SignupPage = lazy(() => import('./pages/SignupPage'))
const OfflinePage = lazy(() => import('./pages/OfflinePage'))
const ProfileLayout = lazy(() => import('./pages/ProfileLayout'))
const ProfilePage = lazy(() => import('./pages/ProfilePage'))
const MyAnswersPage = lazy(() => import('./pages/MyAnswersPage'))

export function App() {
  return (
    <HashRouter>
      <Routes>
        <Route element={<RootLayout />}>
          <Route index element={<HomePage />} />
          <Route path="about" element={<AboutPage />} />
          <Route path="questions">
            <Route index element={<QuestionsPage />} />
            <Route path=":id" element={<QuestionDetailsPage />} />
            <Route element={<ProtectedRoute />}>
              <Route path="ask" element={<AskQuestionPage />} />
            </Route>
          </Route>
          <Route path="dashboard" element={<DashboardPage />} />
          <Route path="bookmarks" element={<BookmarksPage />} />
          <Route path="login" element={<LoginPage />} />
          <Route path="signup" element={<SignupPage />} />
          <Route path="offline" element={<OfflinePage />} />
          <Route element={<ProtectedRoute />}>
            <Route path="profile" element={<ProfileLayout />}>
              <Route index element={<ProfilePage />} />
              <Route path="answers" element={<MyAnswersPage />} />
            </Route>
          </Route>
          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Routes>
    </HashRouter>
  )
}
