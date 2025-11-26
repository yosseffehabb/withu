import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { Button } from "../components/ui/button";
import {
  UserCircle,
  Map,
  Calendar,
  BarChart,
  MessageSquare,
} from "lucide-react";
import { useEffect } from "react";
import { useAuth } from "../../context/authContext";


const DashboardPage = () => {
  const navigate = useNavigate();
 

 const{initialState} =useAuth()

 

  const widgets = [
    {
      title: "Submit ",
      icon: <Calendar size={28} className="text-primary" />,
      path: "/app/upload",
    },
    {
      title: "Calendar",
      icon: <Calendar size={28} className="text-emerald-500" />,
      path: "/app/calender",
    },
    {
      title: "Profile",
      icon: <UserCircle size={28} className="text-blue-500" />,
      path: "/app/profile",
    },
    {
      title: "Find Doctors",
      icon: <Map size={28} className="text-amber-500" />,
      path: "/app/findDoctors",
    },
    {
      title: "Health Stats",
      icon: <BarChart size={28} className="text-violet-500" />,
      path: "/app/stats",
    },
    {
      title: "Chatbot",
      icon: <MessageSquare size={28} className="text-cyan-500" />,
      path: "/app/chatbot",
    },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 py-12">
      <div className="container mx-auto h-full max-w-6xl px-4">
        {/* Animated Card Wrapper */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="h-full rounded-2xl border border-gray-100 bg-white p-6 shadow-xl md:p-8"
        >
          <h1 className="mb-2 text-center text-3xl font-bold text-primary">
            Welcome to WithYou
          </h1>
          <p className="mb-8 text-center text-gray-500">
            Your personal health companion
          </p>

          {/* Grid Layout */}
          <div className="grid h-full grid-cols-1 gap-4 md:grid-cols-3 md:gap-6">
            {/* First Row */}
            {widgets.slice(0, 3).map((widget, index) => (
              <motion.div
                key={widget.title}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, delay: index * 0.1 }}
              >
                <Button
                  variant="outline"
                  className="flex h-40 w-full flex-col items-center justify-center gap-3 rounded-xl border-gray-200 bg-white text-gray-700 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-primary hover:bg-primary/5 hover:text-primary hover:shadow-md"
                  onClick={() => navigate(widget.path)}
                >
                  <div className="mb-1 rounded-full bg-gray-50 p-3">
                    {widget.icon}
                  </div>
                  <span className="text-lg font-normal">{widget.title}</span>
                </Button>
              </motion.div>
            ))}

            {/* Second Row - Full Width */}
            <motion.div
              className="col-span-1 md:col-span-3"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: 0.3 }}
            >
              <Button
                variant="outline"
                className="flex h-40 w-full flex-col items-center justify-center gap-3 rounded-xl border-primary/20 bg-gradient-to-r from-primary/5 to-primary/10 text-gray-700 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-primary hover:bg-primary/15 hover:text-primary hover:shadow-md"
                onClick={() => navigate(widgets[3].path)}
              >
                <div className="mb-1 rounded-full bg-white p-3">
                  {widgets[3].icon}
                </div>
                <span className="text-lg font-normal">{widgets[3].title}</span>
              </Button>
            </motion.div>

            {/* Third Row - Two Equal Columns */}
            <div className="col-span-1 grid grid-cols-1 gap-4 md:col-span-3 md:grid-cols-2 md:gap-6">
              {widgets.slice(4).map((widget, index) => (
                <motion.div
                  key={widget.title}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3, delay: 0.4 + index * 0.1 }}
                >
                  <Button
                    variant="outline"
                    className="flex h-40 w-full flex-col items-center justify-center gap-3 rounded-xl border-gray-200 bg-white text-gray-700 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-primary hover:bg-primary/5 hover:text-primary hover:shadow-md"
                    onClick={() => navigate(widget.path)}
                  >
                    <div className="mb-1 rounded-full bg-gray-50 p-3">
                      {widget.icon}
                    </div>
                    <span className="text-lg font-normal">{widget.title}</span>
                  </Button>
                </motion.div>
              ))}
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default DashboardPage;
