import { BrowserRouter, Navigate, Route, Routes, useLocation } from "react-router-dom";
import { AppProviders } from "./providers/AppProviders.jsx";
import { useAuth } from "./providers/AuthProvider.jsx";
import { AppLayout } from "./components/AppLayout.jsx";
import { consumePostAuthRedirect, storePostAuthRedirect } from "./lib/auth.js";
import { HomePage } from "./pages/HomePage.jsx";
import { UniversitiesPage } from "./pages/UniversitiesPage.jsx";
import { UniversityDetailsPage } from "./pages/UniversityDetailsPage.jsx";
import { CollegeDetailsPage } from "./pages/CollegeDetailsPage.jsx";
import { RecommendationsPage } from "./pages/RecommendationsPage.jsx";
import { FavoritesPage } from "./pages/FavoritesPage.jsx";
import { LoginPage } from "./pages/LoginPage.jsx";
import { RegisterPage } from "./pages/RegisterPage.jsx";
import { AccountPage } from "./pages/AccountPage.jsx";
import { NotFoundPage } from "./pages/NotFoundPage.jsx";

const RequireAuth = ({ children }) => {
  const { isAuthenticated } = useAuth();
  const location = useLocation();

  if (!isAuthenticated) {
    storePostAuthRedirect(`${location.pathname}${location.search}`);
    return <Navigate to="/auth/login" replace />;
  }

  return children;
};

export const AppRoutes = () => {
  const { isAuthenticated } = useAuth();

  return (
    <AppLayout>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/universities" element={<UniversitiesPage />} />
        <Route path="/universities/:id" element={<UniversityDetailsPage />} />
        <Route path="/colleges/:id" element={<CollegeDetailsPage />} />
        <Route
          path="/recommendations"
          element={
            <RequireAuth>
              <RecommendationsPage />
            </RequireAuth>
          }
        />
        <Route
          path="/favorites"
          element={
            <RequireAuth>
              <FavoritesPage />
            </RequireAuth>
          }
        />
        <Route
          path="/account"
          element={
            <RequireAuth>
              <AccountPage />
            </RequireAuth>
          }
        />
        <Route
          path="/auth/login"
          element={
            isAuthenticated ? (
              <Navigate to={consumePostAuthRedirect() || "/recommendations"} replace />
            ) : (
              <LoginPage />
            )
          }
        />
        <Route
          path="/auth/register"
          element={
            isAuthenticated ? (
              <Navigate to={consumePostAuthRedirect() || "/recommendations"} replace />
            ) : (
              <RegisterPage />
            )
          }
        />
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </AppLayout>
  );
};

const App = () => {
  return (
    <AppProviders>
      <BrowserRouter>
        <AppRoutes />
      </BrowserRouter>
    </AppProviders>
  );
};

export default App;
