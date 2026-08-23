import { Navigate } from "react-router-dom";

function TutorProtectedRoute({ children }) {
  return sessionStorage.getItem("tutorToken") ? children : <Navigate to="/tutor/login" replace />;
}

export default TutorProtectedRoute;
