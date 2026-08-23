import { BrowserRouter, Routes, Route } from "react-router-dom";

import Home from "./pages/Home";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";
import BrowseUsers from "./pages/BrowseUsers";
import UserProfile from "./pages/UserProfile";
import EditProfile from "./pages/EditProfile";
import MyRequests from "./pages/MyRequests";
import NotFound from "./pages/NotFound";
import PrivateRoute from "./components/PrivateRoute";
import CompleteProfile from "./pages/CompleteProfile";
import BrowseSkills from "./pages/BrowseSkills";
import HowItWorks from "./pages/HowItWorks";
import Benefits from "./pages/Benefits";
import Tutorials from "./pages/Tutorials";
import FAQs from "./pages/FAQs";
import Contact from "./pages/Contact";
import AdminLogin from "./admin/AdminLogin";
import AdminDashboard from "./admin/AdminDashboard";
import ManageUsers from "./admin/ManageUsers";
import ManageSwaps from "./admin/ManageSwaps";
import ManageTutorials from "./admin/ManageTutorials";
import ManageReviews from "./admin/ManageReviews";
import AdminLayout from "./admin/AdminLayout";
import AdminProtectedRoute from "./admin/AdminProtectedRoute";
import MatchedProfiles from "./pages/MatchedProfiles";
import ActiveSwap from "./pages/ActiveSwap";
import LearningPlan from "./pages/LearningPlan";
import Sessions from "./pages/Sessions";
import Chat from "./pages/Chat";
import Progress from "./pages/Progress";
import Rating from "./pages/Rating";
import MyProfile from "./pages/MyProfile";
import "./pages/Journey.css";
import AboutUs from "./pages/AboutUs";
import Premium from "./pages/Premium";
import LearningSessions from "./pages/LearningSessions";
import TutorLogin from "./tutor/TutorLogin";
import TutorPanel from "./tutor/TutorPanel";
import TutorProtectedRoute from "./tutor/TutorProtectedRoute";
import ManageTutors from "./admin/ManageTutors";
import LearningAcademy from "./pages/LearningAcademy";
import LiveSessions from "./pages/LiveSessions";
import TutorLiveSessions from "./tutor/TutorLiveSessions";
import TutorShell from "./tutor/TutorShell";
import TutorDashboard from "./tutor/TutorDashboard";
import TutorEnrolledLearners from "./tutor/TutorEnrolledLearners";
import Notifications from "./pages/Notifications";
import CompanyLogin from "./company/CompanyLogin";
import CompanyDashboard from "./company/CompanyDashboard";
import CompanyProtectedRoute from "./company/CompanyProtectedRoute";

function App() {
  return (
    <BrowserRouter>
      <Routes>

        {/* Public Routes */}
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/browse-users" element={<BrowseUsers />} />

        {/* Protected Routes */}
        <Route
          path="/dashboard"
          element={
            <PrivateRoute>
              <Dashboard />
            </PrivateRoute>
          }
        />

        <Route
          path="/user/:id"
          element={
            <PrivateRoute>
              <UserProfile />
            </PrivateRoute>
          }
        />
        <Route path="/complete-profile" element={<CompleteProfile />} />

        <Route
          path="/profile"
          element={
            <PrivateRoute>
              <MyProfile />
            </PrivateRoute>
          }
        />

        <Route
  path="/profile/edit"
  element={
    <PrivateRoute>
      <EditProfile />
    </PrivateRoute>
  }
/>

        <Route
          path="/requests"
          element={
            <PrivateRoute>
              <MyRequests />
            </PrivateRoute>
          }
        />


        <Route path="/browse-skills" element={<BrowseSkills />} />
        <Route path="/how-it-works" element={<HowItWorks />} />
        <Route path="/benefits" element={<Benefits />} />
        <Route path="/tutorials" element={<Tutorials />} />
        <Route path="/about" element={<AboutUs />} />
        <Route path="/faqs" element={<FAQs />} />
        <Route path="/contact" element={<Contact />} />

        <Route path="/premium" element={<PrivateRoute><Premium /></PrivateRoute>} />
        <Route path="/learning-sessions" element={<PrivateRoute><LearningSessions /></PrivateRoute>} />
        <Route path="/learning-sessions/:sessionId" element={<PrivateRoute><LearningSessions /></PrivateRoute>} />
        <Route path="/academy" element={<PrivateRoute><LearningAcademy /></PrivateRoute>} />
        <Route path="/academy/courses/:courseId" element={<PrivateRoute><LearningAcademy view="course" /></PrivateRoute>} />
        <Route path="/academy/my-learning" element={<PrivateRoute><LearningAcademy view="mine" /></PrivateRoute>} />
        <Route path="/academy/my-learning/:courseId" element={<PrivateRoute><LearningAcademy view="learning" /></PrivateRoute>} />
        <Route path="/academy/live-sessions" element={<PrivateRoute><LiveSessions /></PrivateRoute>} />
        <Route path="/academy/notifications" element={<PrivateRoute><Notifications /></PrivateRoute>} />
        <Route path="/tutor/login" element={<TutorLogin />} />
        <Route path="/company/login" element={<CompanyLogin />} />
        <Route path="/company/dashboard" element={<CompanyProtectedRoute><CompanyDashboard /></CompanyProtectedRoute>} />
        <Route path="/tutor/dashboard" element={<TutorProtectedRoute><TutorShell><TutorDashboard /></TutorShell></TutorProtectedRoute>} />
        <Route path="/tutor/panel" element={<TutorProtectedRoute><TutorShell><TutorPanel /></TutorShell></TutorProtectedRoute>} />
        <Route path="/tutor/learners" element={<TutorProtectedRoute><TutorShell><TutorEnrolledLearners /></TutorShell></TutorProtectedRoute>} />
        <Route path="/tutor/live-sessions" element={<TutorProtectedRoute><TutorShell><TutorLiveSessions /></TutorShell></TutorProtectedRoute>} />

        <Route
          path="/admin/login"
          element={<AdminLogin />}
        />

        <Route
          path="/admin"
          element={
            <AdminProtectedRoute>
              <AdminLayout />
            </AdminProtectedRoute>
          }
        >


          <Route
            path="dashboard"
            element={<AdminDashboard />}
          />


          <Route
            path="users"
            element={<ManageUsers />}
          />


          <Route
            path="swaps"
            element={<ManageSwaps />}
          />


          <Route
            path="tutorials"
            element={<ManageTutorials />}
          />


          <Route
            path="reviews"
            element={<ManageReviews />}
          />

          <Route
            path="tutors"
            element={<ManageTutors />}
          />


        </Route>

        <Route
          path="/active-swap/:swapId"
          element={<ActiveSwap />}
        />

        <Route
          path="/learning-plan/:swapId"
          element={<LearningPlan />}
        />

        <Route
          path="/sessions/:swapId"
          element={<Sessions />}
        />

        <Route
          path="/chat/:swapId"
          element={<Chat />}
        />

        <Route
          path="/progress/:swapId"
          element={<Progress />}
        />

        <Route
          path="/rating/:swapId"
          element={<PrivateRoute><Rating /></PrivateRoute>}
        />

        <Route
          path="/matches"
          element={
            <PrivateRoute>
              <MatchedProfiles />
            </PrivateRoute>
          }
        />

        <Route path="*" element={<NotFound />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
