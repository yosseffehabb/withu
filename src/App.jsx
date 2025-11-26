import { BrowserRouter, Routes, Route } from "react-router-dom"; // ✅ Fixed import
import AppLayout from "./components/layout/AppLayout";
import DashboardPage from "./pages/DashboardPage";
import UploadPage from "./pages/UploadPage";
import CalendarPage from "./pages/CalendarPage";
import ProfilePage from "./pages/ProfilePage";
import MapPage from "./pages/MapPage";
import ChatbotPage from "./pages/ChatbotPage";
import HealthStatsPage from "./pages/HealthStatsPage";

import HomePage from "./pages/home/HomePage";
import LoginPage from "./pages/LoginPage";
import SignUpPage from "./pages/SignupPage";
import { AuthProvider } from "../context/authContext";

function App() {
  return (
  
      <AuthProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/signup" element={<SignUpPage />} />
            <Route path="/app" element={<AppLayout />}>
              <Route index element={<DashboardPage />} />
              <Route path="/app/upload" element={<UploadPage />} />
              <Route path="/app/calender" element={<CalendarPage />} />
              <Route path="/app/profile" element={<ProfilePage />} />
              <Route path="/app/findDoctors" element={<MapPage />} />
              <Route path="/app/stats" element={<HealthStatsPage />} />
              <Route path="/app/chatbot" element={<ChatbotPage />} />
            </Route>
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    
  );
}

export default App;

const userData = {
  email: "yossefehab@gmail.com",
  password: "1234", // This would normally not be displayed in the UI
  // avatar: "https://i.pravatar.cc/100?u=zz",
  name: "Yossef",
  age: 56,
  gender: "male",
  medHistory: {
    epigastricPain: false,
    jaundice: true,
    boneAche: false,
    diarrhea: false,
    headache: false,
    nausea: false,
    fever: false,
  },
  previousSubmits: [
    {
      id: "1",
      submitImg: "https://placehold.co/800x600/png",
      report:
        "The patient shows signs of mild gastritis. Recommend diet adjustment and follow-up in 2 weeks.",
      timestamp: "2024-02-28T12:00:00Z",
      healthstats: "low",
    },
    {
      id: "2",
      submitImg: "https://placehold.co/800x600/png",
      report:
        "Follow-up examination reveals improvement in gastric symptoms. Continue current treatment plan with reduced medication dosage.",
      timestamp: "2024-03-15T14:30:00Z",
      healthstats: "low",
    },
    {
      id: "3",
      submitImg: "https://placehold.co/800x600/e8f4ff/808080/png",
      report:
        "No significant symptoms remain. Patient reports feeling well with normal appetite and no discomfort. Recommend routine check-up in 6 months.",
      timestamp: "2024-04-02T09:15:00Z",
      healthstats: "low",
    },
    {
      id: "4",
      submitImg: "https://placehold.co/800x600/e8f4ff/808080/png",
      report:
        "No significant symptoms remain. Patient reports feeling well with normal appetite and no discomfort. Recommend routine check-up in 6 months.",
      timestamp: "2024-04-02T09:15:00Z",
      healthstats: "low",
    },
  ],

  events: [
    { id: 1, date: "1/12/2025", priorty: "high" },
    { id: 2, date: "2/12/2025", priorty: "low" },
    { id: 3, date: "3/12/2025", priorty: "medium" },
    { id: 4, date: "4/12/2025", priorty: "low" },
  ],
};
