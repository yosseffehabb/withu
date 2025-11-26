import React, { useEffect, useRef, useState } from "react";
import {
  User,
  AtSign,
  Mail,
  CheckCircle,
  XCircle,
  Clock,
  FileText,
  Image,
  Download,
  Search,
  ChevronDown,
  ChevronUp,
  AlertCircle,
} from "lucide-react";
import { Card } from "../components/ui/card";
import { Separator } from "../components/ui/separator";
import { Avatar, AvatarFallback, AvatarImage } from "../components/ui/avatar";
import { Badge } from "../components/ui/badge";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "../components/ui/popover";
import {
  Dialog,
  DialogContent,
  DialogOverlay,
  DialogPortal,
  DialogTitle,
  DialogDescription,
} from "../components/ui/dialog";
import { VisuallyHidden } from "@radix-ui/react-visually-hidden";

import { format } from "date-fns";
import { Skeleton } from "../components/ui/skeleton";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
  TooltipProvider,
} from "../components/ui/tooltip";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../components/ui/select";
import { motion, AnimatePresence } from "framer-motion";
import { useAuth } from "../../context/authContext";

const userData = {
  email: "yossefehab@gmail.com",
  password: "1234", // This would normally not be displayed in the UI

  name: "Yossef",
  age: 56,
  gender: "male",

  previousSubmits: [
    {
      id: "1",
      submitImg: "https://placehold.co/800x600/png",
      report:
        "The patient shows signs of mild gastritis. Recommend diet adjustment and follow-up in 2 weeks.",
      timestamp: "2024-02-28T12:00:00Z",
    },
    {
      id: "2",
      submitImg: "https://placehold.co/800x600/png",
      report:
        "Follow-up examination reveals improvement in gastric symptoms. Continue current treatment plan with reduced medication dosage.",
      timestamp: "2024-03-15T14:30:00Z",
    },
    {
      id: "3",
      submitImg: "https://placehold.co/800x600/e8f4ff/808080/png",
      report:
        "No significant symptoms remain. Patient reports feeling well with normal appetite and no discomfort. Recommend routine check-up in 6 months.",
      timestamp: "2024-04-02T09:15:00Z",
    },
    {
      id: "4",
      submitImg: "https://placehold.co/800x600/e8f4ff/808080/png",
      report:
        "No significant symptoms remain. Patient reports feeling well with normal appetite and no discomfort. Recommend routine check-up in 6 months.",
      timestamp: "2024-04-02T09:15:00Z",
    },
  ],

  events: [
    {
      id: "1",
      date: "22/1/2026",
      periorty: "high",
    },
  ],
};

const Profile = () => {
  const sectionRef1 = useRef(null);
  const sectionRef2 = useRef(null);
  const sectionRef3 = useRef(null);
  const sectionRef4 = useRef(null);
  const sectionRefs = [sectionRef1, sectionRef2, sectionRef3, sectionRef4];

  const [selectedSubmission, setSelectedSubmission] = useState(null);
  const [overlayType, setOverlayType] = useState("image");
  const [isOverlayOpen, setIsOverlayOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [submissions, setSubmissions] = useState([]);
  const [filteredSubmissions, setFilteredSubmissions] = useState([]);
  const [currentReport, setCurrentReport] = useState(null);
  const [selectedFilter, setSelectedFilter] = useState("all");
  const [expandedSections, setExpandedSections] = useState({
    personal: true,
    contact: true,
    medical: true,
    submissions: true,
  });
  const { state } = useAuth();

  useEffect(() => {
    // Simulate loading with a more realistic delay
    const timer = setTimeout(() => {
      setIsLoading(false);
    }, 1500);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    async function fetchSubmissions() {
      try {
        if (!state.user?.id) return;

        const response = await fetch(
          `http://localhost:3000/api/files/history/${state.user.id}`,
        );
        if (!response.ok) throw new Error("Failed to fetch submissions");

        const data = await response.json();
        if (!data.success) {
          throw new Error(data.error || "Failed to fetch submissions");
        }

        // Debug the received data
        console.log("Received submissions data:", {
          success: data.success,
          analysesCount: data.analyses.length,
          firstAnalysis: data.analyses[0],
        });

        // Transform the analyses into the submission format
        const transformedSubmissions = data.analyses.map((analysis) => ({
          id: analysis.customId,
          fileName: analysis.fileName,
          timestamp: analysis.createdAt,
          values: {
            alb: analysis.alb,
            alp: analysis.alp,
            che: analysis.che,
            bil: analysis.bil,
            ast: analysis.ast,
            alt: analysis.alt,
            chol: analysis.chol,
            crea: analysis.crea,
            ggt: analysis.ggt,
            prot: analysis.prot,
          },
        }));

        console.log("Transformed submissions:", {
          count: transformedSubmissions.length,
          firstSubmission: transformedSubmissions[0],
        });

        setSubmissions(transformedSubmissions);
        setFilteredSubmissions(transformedSubmissions);
      } catch (error) {
        console.error("Failed to fetch submissions:", error);
      }
    }

    fetchSubmissions();
  }, [state.user?.id]);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("visible");
          }
        });
      },
      { threshold: 0.1 },
    );

    sectionRefs.forEach((ref) => {
      if (ref.current) {
        observer.observe(ref.current);
      }
    });

    return () => {
      sectionRefs.forEach((ref) => {
        if (ref.current) {
          observer.unobserve(ref.current);
        }
      });
    };
  }, [sectionRefs]);

  const filterSubmissions = React.useCallback(() => {
    let filtered = [...submissions];

    if (searchQuery) {
      filtered = filtered.filter((submission) =>
        submission.fileName.toLowerCase().includes(searchQuery.toLowerCase()),
      );
    }

    if (selectedFilter !== "all") {
      filtered = filtered.filter((submission) =>
        submission.timestamp.includes(selectedFilter),
      );
    }

    setFilteredSubmissions(filtered);
  }, [searchQuery, selectedFilter, submissions]);

  useEffect(() => {
    filterSubmissions();
  }, [filterSubmissions]);

  const handleOpenSubmission = async (submission, type) => {
    try {
      if (type === "report") {
        const response = await fetch(
          `http://localhost:3000/api/files/report/${state.user.id}/${submission.id}`,
        );
        if (!response.ok) throw new Error("Failed to fetch report");

        const data = await response.json();
        if (!data.success)
          throw new Error(data.error || "Failed to fetch report");

        setCurrentReport({
          ...submission,
          report: data.content,
          reportFileName: data.fileName,
        });
      }

      // For image type, construct the static URL directly
      // Note: submission.fileName already includes the customId prefix
      const imageUrl =
        type === "image"
          ? `http://localhost:3000/uploads/user_${state.user.id}/submissions/${encodeURIComponent(submission.fileName)}`
          : null;

      // Debug information about the URL construction
      console.log("Image URL construction:", {
        userId: state.user.id,
        submissionId: submission.id,
        fileName: submission.fileName,
        encodedFileName: encodeURIComponent(submission.fileName),
        fullUrl: imageUrl,
      });

      setSelectedSubmission({
        ...submission,
        submitImg: imageUrl,
        report: type === "report" ? currentReport?.report : null,
      });
      setOverlayType(type);
      setIsOverlayOpen(true);
    } catch (error) {
      console.error("Error opening submission:", error);
      alert(`Failed to open ${type}: ${error.message}`);
    }
  };

  const handleDownloadReport = async (submission) => {
    try {
      const response = await fetch(
        `http://localhost:3000/api/files/report/${state.user.id}/${submission.id}`,
      );
      if (!response.ok) throw new Error("Failed to fetch report");

      const data = await response.json();
      if (!data.success)
        throw new Error(data.error || "Failed to fetch report");

      const element = document.createElement("a");
      const file = new Blob([data.content], { type: "text/plain" });
      element.href = URL.createObjectURL(file);
      element.download = data.fileName || `medical_report_${submission.id}.txt`;
      document.body.appendChild(element);
      element.click();
      document.body.removeChild(element);
    } catch (error) {
      console.error("Error downloading report:", error);
    }
  };

  const LoadingSkeleton = () => (
    <div className="space-y-4">
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.5 }}
      >
        <Skeleton className="h-32 w-full" />
        <Skeleton className="h-24 w-full" />
        <Skeleton className="h-24 w-full" />
        <Skeleton className="h-24 w-full" />
      </motion.div>
    </div>
  );

  const toggleSection = (section) => {
    setExpandedSections((prev) => ({
      ...prev,
      [section]: !prev[section],
    }));
  };

  const InfoItem = ({ icon, label, value, tooltip }) => (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger asChild>
          <div className="flex items-center space-x-4 rounded-lg p-4 transition-all hover:bg-secondary/50">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10">
              {icon}
            </div>
            <div>
              <p className="text-sm font-medium text-muted-foreground">
                {label}
              </p>
              <p className="text-base font-semibold">{value}</p>
            </div>
          </div>
        </TooltipTrigger>
        {tooltip && (
          <TooltipContent>
            <p>{tooltip}</p>
          </TooltipContent>
        )}
      </Tooltip>
    </TooltipProvider>
  );

  const MedicalHistoryItem = ({ condition, status }) => (
    <motion.div
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.3 }}
      className="flex items-center justify-between border-b p-3 transition-all duration-200 last:border-0 hover:bg-secondary/20"
    >
      <p className="text-sm font-medium">{condition}</p>
      {status ? (
        <Badge
          variant="destructive"
          className="flex animate-pulse items-center gap-1"
        >
          <CheckCircle className="h-3.5 w-3.5" /> Yes
        </Badge>
      ) : (
        <Badge
          variant="outline"
          className="flex items-center gap-1 text-muted-foreground"
        >
          <XCircle className="h-3.5 w-3.5" /> No
        </Badge>
      )}
    </motion.div>
  );

  const formatCondition = (condition) => {
    return condition
      .replace(/([A-Z])/g, " $1") // Add space before capital letters
      .replace(/^./, (str) => str.toUpperCase()); // Capitalize first letter
  };

  const SubmissionOverlay = ({ isOpen, onClose, submission, type }) => {
    if (!submission) return null;

    return (
      <Dialog open={isOpen} onOpenChange={onClose}>
        <DialogPortal>
          <DialogOverlay className="backdrop-blur-sm" />
          <DialogContent
            className={`max-h-[calc(100vh-2rem)] w-[calc(100%-2rem)] max-w-4xl overflow-hidden p-0 ${
              type === "image" ? "border-0 bg-transparent shadow-none" : ""
            }`}
          >
            <VisuallyHidden>
              <DialogTitle>
                {type === "image"
                  ? "Medical Analysis Image"
                  : "Medical Analysis Report"}
              </DialogTitle>
              <DialogDescription>
                {type === "image"
                  ? `Viewing medical analysis image from ${format(new Date(submission.timestamp), "MMMM d, yyyy")}`
                  : `Viewing medical analysis report from ${format(new Date(submission.timestamp), "MMMM d, yyyy")}`}
              </DialogDescription>
            </VisuallyHidden>

            {type === "image" ? (
              <div className="relative bg-black/90 p-4">
                {submission.submitImg && (
                  <img
                    src={submission.submitImg}
                    alt={`Medical Analysis ${submission.id}`}
                    className="mx-auto h-auto max-h-[80vh] w-auto object-contain"
                    onError={(e) => {
                      console.error("Original image failed to load:", {
                        originalSrc: e.target.src,
                      });
                      e.target.onerror = null;
                      e.target.src = "/pexels-karolina-grabowska-4021775.jpg";
                    }}
                  />
                )}
                <button
                  onClick={onClose}
                  className="absolute right-2 top-2 rounded-full bg-white/10 p-1 text-white transition-colors hover:bg-white/20"
                >
                  <XCircle className="h-5 w-5" />
                </button>
              </div>
            ) : (
              <div className="max-h-[80vh] overflow-y-auto p-6">
                <div className="mb-4 flex items-center gap-2">
                  <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary/10">
                    <FileText className="h-4 w-4 text-primary" />
                  </div>
                  <h2 className="text-lg font-semibold">
                    Medical Analysis Report
                  </h2>
                </div>

                <div className="mb-6 flex items-center gap-2 text-sm text-muted-foreground">
                  <Clock className="h-4 w-4" />
                  <span>
                    {format(new Date(submission.timestamp), "MMMM d, yyyy")}
                  </span>
                </div>

                {/* Display medical values in a grid */}
                <div className="mb-4 grid grid-cols-2 gap-2 rounded-lg bg-secondary/20 p-4 sm:grid-cols-5">
                  {Object.entries(submission.values).map(
                    ([key, value], index) =>
                      value !== null && (
                        <div
                          key={`${submission.id}-${key}`}
                          className="flex flex-col items-center rounded-md bg-background/80 p-2"
                        >
                          <span className="text-xs font-medium uppercase">
                            {key}
                          </span>
                          <span className="text-sm">{value}</span>
                        </div>
                      ),
                  )}
                </div>

                <div className="rounded-lg bg-secondary/20 p-4">
                  <p className="whitespace-pre-line text-right">
                    {currentReport?.report}
                  </p>
                </div>

                <button
                  onClick={onClose}
                  className="absolute right-4 top-4 rounded-full p-1 transition-colors hover:bg-secondary/80"
                >
                  <XCircle className="h-5 w-5" />
                </button>
              </div>
            )}
          </DialogContent>
        </DialogPortal>
      </Dialog>
    );
  };

  const SubmissionCard = ({ submission }) => (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="rounded-lg border border-border/50 bg-secondary/10 p-4 transition-all duration-200 hover:bg-secondary/20"
    >
      <div className="mb-2 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="flex h-6 w-6 items-center justify-center rounded-full bg-primary/10">
            <FileText className="h-3.5 w-3.5 text-primary/70" />
          </div>
          <span className="text-sm font-medium">{submission.fileName}</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1 text-xs text-muted-foreground">
            <Clock className="h-3.5 w-3.5" />
            <span>{format(new Date(submission.timestamp), "MMM d, yyyy")}</span>
          </div>
        </div>
      </div>

      <div className="mt-3 flex justify-end gap-2">
        <Popover>
          <PopoverTrigger asChild>
            <Button
              variant="outline"
              size="sm"
              className="bg-primary/5 transition-all duration-200 hover:bg-primary/10"
            >
              View Options
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-fit p-0" align="end">
            <div className="flex flex-col divide-y">
              <button
                onClick={() => handleOpenSubmission(submission, "image")}
                className="flex items-center gap-2 p-3 text-sm transition-colors hover:bg-secondary"
              >
                <Image className="h-4 w-4" />
                View Image
              </button>
              <button
                onClick={() => handleOpenSubmission(submission, "report")}
                className="flex items-center gap-2 p-3 text-sm transition-colors hover:bg-secondary"
              >
                <FileText className="h-4 w-4" />
                View Report
              </button>
              <button
                onClick={() => handleDownloadReport(submission)}
                className="flex items-center gap-2 p-3 text-sm transition-colors hover:bg-secondary"
              >
                <Download className="h-4 w-4" />
                Download Report
              </button>
            </div>
          </PopoverContent>
        </Popover>
      </div>
    </motion.div>
  );

  return (
    <div className="animate-fade-in min-h-screen bg-gradient-to-b from-background to-secondary/20 px-4 py-12 sm:px-6">
      {isLoading ? (
        <LoadingSkeleton />
      ) : (
        <div className="mx-auto max-w-3xl space-y-8">
          <header className="flex items-center justify-between">
            <a
              href="/app"
              className="flex items-center gap-2 text-sm font-medium text-muted-foreground transition-colors transition-transform hover:translate-x-[-2px] hover:text-foreground"
            >
              <span className="text-lg">←</span> Back to Home
            </a>
          </header>

          <Card className="animate-scale-in overflow-hidden border-0 bg-card/50 shadow-lg backdrop-blur-md">
            <motion.div
              ref={sectionRefs[0]}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="profile-section from-green-/5 flex flex-col items-center gap-6 bg-gradient-to-r to-primary/10 p-8 sm:flex-row"
            >
              <div className="avatar-container rounded-full">
                <Avatar className="h-28 w-28 border-4 border-background shadow-xl">
                  <AvatarImage src={userData.avatar} alt={userData.name} />
                  <AvatarFallback className="bg-gradient-to-br from-primary/20 to-primary/40 text-2xl">
                    {state.user?.name
                      .split(" ")
                      .map((n) => n[0])
                      .join("")}
                  </AvatarFallback>
                </Avatar>
              </div>
              <div className="text-center sm:text-left">
                <div className="mb-2 inline-flex items-center rounded-full bg-primary/10 px-3 py-1 text-xs font-medium">
                  <span className="relative mr-2 flex h-2 w-2">
                    <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-primary/40 opacity-75"></span>
                    <span className="relative inline-flex h-2 w-2 rounded-full bg-green-400"></span>
                  </span>
                  Profile
                </div>
                <h2 className="text-2xl font-bold tracking-tight">
                  {state.user.name}
                </h2>
                <p className="mt-1 text-muted-foreground">
                  {state.user.gender.charAt(0).toUpperCase() +
                    state.user.gender.slice(1)}
                </p>
              </div>
            </motion.div>

            <Separator className="my-0" />

            <div ref={sectionRefs[1]} className="profile-section p-6">
              <div
                className="flex cursor-pointer items-center justify-between"
                onClick={() => toggleSection("personal")}
              >
                <h3 className="mb-4 flex items-center gap-2 text-lg font-medium">
                  <User className="h-5 w-5 text-primary/70" />
                  Personal Information
                </h3>
                {expandedSections.personal ? (
                  <ChevronUp className="h-5 w-5" />
                ) : (
                  <ChevronDown className="h-5 w-5" />
                )}
              </div>
              <AnimatePresence>
                {expandedSections.personal && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.3 }}
                    className="overflow-hidden"
                  >
                    <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                      <InfoItem
                        icon={<User className="h-5 w-5 text-primary/70" />}
                        label="Age"
                        value={state.user.age}
                        tooltip="Patient's age"
                      />
                      <InfoItem
                        icon={<AtSign className="h-5 w-5 text-primary/70" />}
                        label="Username"
                        value={state.user.name.toLowerCase()}
                        tooltip="Patient's username"
                      />
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            <Separator className="my-0" />

            <div ref={sectionRefs[2]} className="profile-section p-6">
              <div
                className="flex cursor-pointer items-center justify-between"
                onClick={() => toggleSection("contact")}
              >
                <h3 className="mb-4 flex items-center gap-2 text-lg font-medium">
                  <Mail className="h-5 w-5 text-primary/70" />
                  Contact Information
                </h3>
                {expandedSections.contact ? (
                  <ChevronUp className="h-5 w-5" />
                ) : (
                  <ChevronDown className="h-5 w-5" />
                )}
              </div>
              <AnimatePresence>
                {expandedSections.contact && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.3 }}
                    className="overflow-hidden"
                  >
                    <InfoItem
                      icon={<Mail className="h-5 w-5 text-primary/70" />}
                      label="Email Address"
                      value={state.user.email}
                      tooltip="Patient's contact email"
                    />
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            <Separator className="my-0" />

            <div ref={sectionRefs[3]} className="profile-section p-6">
              {/* <div
                className="flex cursor-pointer items-center justify-between"
                onClick={() => toggleSection("medical")}
              >
                <h3 className="mb-4 flex items-center gap-2 text-lg font-medium">
                  <CheckCircle className="h-5 w-5 text-primary/70" />
                  Medical History
                </h3>
                {expandedSections.medical ? (
                  <ChevronUp className="h-5 w-5" />
                ) : (
                  <ChevronDown className="h-5 w-5" />
                )}
              </div> */}
              {/* <AnimatePresence nce>
                {expandedSections.medical && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.3 }}
                    className="overflow-hidden"
                  >
                    <div className="overflow-hidden rounded-lg bg-secondary/10 shadow-inner">
                      {Object.entries(userData.medHistory).map(
                        ([condition, status]) => (
                          <MedicalHistoryItem
                            key={condition}
                            condition={formatCondition(condition)}
                            status={status}
                          />
                        ),
                      )}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence> */}

              <Separator className="my-0" />
              <Separator className="my-0" />

              {submissions.length > 0 && (
                <div className="mt-6">
                  <div
                    className="flex cursor-pointer items-center justify-between"
                    onClick={() => toggleSection("submissions")}
                  >
                    <div className="mb-4 flex items-center justify-between">
                      <h3 className="mb-4 flex items-center gap-2 text-lg font-medium">
                        <FileText className="h-5 w-5 text-primary/70" />
                        Previous Submissions
                      </h3>
                    </div>
                    {expandedSections.submissions ? (
                      <ChevronUp className="h-5 w-5" />
                    ) : (
                      <ChevronDown className="h-5 w-5" />
                    )}
                  </div>
                  <AnimatePresence>
                    {expandedSections.submissions && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.3 }}
                        className="overflow-hidden"
                      >
                        <div className="mb-4 flex items-center gap-2">
                          <div className="relative flex-1">
                            <Search className="absolute left-2 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                            <Input
                              placeholder="Search reports..."
                              value={searchQuery}
                              onChange={(e) => setSearchQuery(e.target.value)}
                              className="pl-8"
                            />
                          </div>
                          <Select
                            value={selectedFilter}
                            onValueChange={setSelectedFilter}
                          >
                            <SelectTrigger className="w-[180px]">
                              <SelectValue placeholder="Filter by date" />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="all">All Time</SelectItem>
                              <SelectItem value="2024">2024</SelectItem>
                              <SelectItem value="2023">2023</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                        <div className="space-y-3">
                          {filteredSubmissions.length === 0 ? (
                            <motion.div
                              initial={{ opacity: 0 }}
                              animate={{ opacity: 1 }}
                              className="flex flex-col items-center justify-center rounded-lg border border-dashed p-8 text-center"
                            >
                              <AlertCircle className="h-8 w-8 text-muted-foreground" />
                              <p className="mt-2 text-sm text-muted-foreground">
                                No submissions found matching your search
                                criteria
                              </p>
                            </motion.div>
                          ) : (
                            filteredSubmissions.map((submission) => (
                              <SubmissionCard
                                key={submission.id}
                                submission={submission}
                              />
                            ))
                          )}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              )}
            </div>
          </Card>
        </div>
      )}

      {selectedSubmission && (
        <SubmissionOverlay
          isOpen={isOverlayOpen}
          onClose={() => setIsOverlayOpen(false)}
          submission={selectedSubmission}
          type={overlayType}
        />
      )}
    </div>
  );
};

export default Profile;
