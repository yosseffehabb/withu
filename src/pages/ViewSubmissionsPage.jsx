import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { format } from "date-fns";
import {
  FileText,
  Image as ImageIcon,
  Download,
  Search,
  ChevronDown,
  ChevronUp,
  AlertCircle,
  Clock,
  XCircle,
} from "lucide-react";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { Card } from "../components/ui/card";
import { Badge } from "../components/ui/badge";
import { Skeleton } from "../components/ui/skeleton";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogOverlay,
  DialogPortal,
} from "../components/ui/dialog";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
  TooltipProvider,
} from "../components/ui/tooltip";

// Mock data - replace with actual API calls
const mockSubmissions = [
  {
    id: "1",
    submitImg: "https://placehold.co/800x600/png",
    report:
      "The patient shows signs of mild gastritis. Recommend diet adjustment and follow-up in 2 weeks.",
    timestamp: "2024-02-28T12:00:00Z",
    status: "completed",
    type: "medical report",
  },
  {
    id: "2",
    submitImg: "https://placehold.co/800x600/png",
    report:
      "Follow-up examination reveals improvement in gastric symptoms. Continue current treatment plan with reduced medication dosage.",
    timestamp: "2024-03-15T14:30:00Z",
    status: "completed",
    type: "lab results",
  },
  {
    id: "3",
    submitImg: "https://placehold.co/800x600/e8f4ff/808080/png",
    report:
      "No significant symptoms remain. Patient reports feeling well with normal appetite and no discomfort. Recommend routine check-up in 6 months.",
    timestamp: "2024-04-02T09:15:00Z",
    status: "pending",
    type: "medical report",
  },
];

const ViewSubmissionsPage = () => {
  //fetching submissions from the database and but it in setSubmissions
  const [submissions, setSubmissions] = useState(mockSubmissions);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedFilter, setSelectedFilter] = useState("all");
  const [selectedSubmission, setSelectedSubmission] = useState(null);
  const [isOverlayOpen, setIsOverlayOpen] = useState(false);
  const [overlayType, setOverlayType] = useState("image");
  const [expandedFilters, setExpandedFilters] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => {
      setIsLoading(false);
    }, 1500);
    return () => clearTimeout(timer);
  }, []);

  const handleDownloadReport = (submission) => {
    const element = document.createElement("a");
    const file = new Blob([submission.report], { type: "text/plain" });
    element.href = URL.createObjectURL(file);
    element.download = `medical_report_${submission.id}.txt`;
    document.body.appendChild(element);
    element.click();
  };

  const handleOpenSubmission = (submission, type) => {
    setSelectedSubmission(submission);
    setOverlayType(type);
    setIsOverlayOpen(true);
  };

  const filteredSubmissions = submissions.filter((submission) => {
    const matchesSearch = submission.report
      .toLowerCase()
      .includes(searchQuery.toLowerCase());
    const matchesFilter =
      selectedFilter === "all" || submission.status === selectedFilter;
    return matchesSearch && matchesFilter;
  });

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
          <span className="text-sm font-medium">
            Submission #{submission.id}
          </span>
          <Badge
            variant={
              submission.status === "completed" ? "default" : "secondary"
            }
            className="ml-2"
          >
            {submission.status}
          </Badge>
        </div>
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1 text-xs text-muted-foreground">
            <Clock className="h-3.5 w-3.5" />
            <span>{format(new Date(submission.timestamp), "MMM d, yyyy")}</span>
          </div>
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => handleDownloadReport(submission)}
                  className="h-8 w-8"
                >
                  <Download className="h-4 w-4" />
                </Button>
              </TooltipTrigger>
              <TooltipContent>
                <p>Download Report</p>
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
        </div>
      </div>
      <p className="line-clamp-2 text-sm text-muted-foreground">
        {submission.report}
      </p>
      <div className="mt-3 flex items-center justify-between">
        <Badge variant="outline" className="text-xs">
          {submission.type}
        </Badge>
        <div className="flex gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => handleOpenSubmission(submission, "image")}
            className="flex items-center gap-2"
          >
            <ImageIcon className="h-4 w-4" />
            View Image
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => handleOpenSubmission(submission, "report")}
            className="flex items-center gap-2"
          >
            <FileText className="h-4 w-4" />
            View Report
          </Button>
        </div>
      </div>
    </motion.div>
  );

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
            {type === "image" ? (
              <div className="relative">
                <img
                  src={submission.submitImg}
                  alt={`Submission #${submission.id}`}
                  className="h-auto max-h-[80vh] w-full object-contain"
                />
                <button
                  onClick={onClose}
                  className="absolute right-2 top-2 rounded-full bg-black/50 p-1 text-white transition-colors hover:bg-black/70"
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
                    Medical Report #{submission.id}
                  </h2>
                </div>

                <div className="mb-6 flex items-center gap-2 text-sm text-muted-foreground">
                  <Clock className="h-4 w-4" />
                  <span>
                    {format(new Date(submission.timestamp), "MMMM d, yyyy")}
                  </span>
                </div>

                <div className="rounded-lg bg-secondary/20 p-4">
                  <p className="whitespace-pre-line">{submission.report}</p>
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

  return (
    <div className="container mx-auto min-h-screen max-w-6xl px-4 py-8">
      <header className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-primary">
            Medical Submissions
          </h1>
          <p className="mt-2 text-muted-foreground">
            View and manage your medical reports and documents
          </p>
        </div>
      </header>

      <Card className="p-6">
        <div className="mb-6 flex cursor-pointer items-center justify-between">
          <h2 className="text-xl font-semibold">Filters</h2>
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setExpandedFilters(!expandedFilters)}
          >
            {expandedFilters ? (
              <ChevronUp className="h-5 w-5" />
            ) : (
              <ChevronDown className="h-5 w-5" />
            )}
          </Button>
        </div>

        <AnimatePresence>
          {expandedFilters && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.3 }}
              className="mb-6 space-y-4 overflow-hidden"
            >
              <div className="flex gap-4">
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
                    <SelectValue placeholder="Filter by status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Status</SelectItem>
                    <SelectItem value="completed">Completed</SelectItem>
                    <SelectItem value="pending">Pending</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {isLoading ? (
          <div className="space-y-4">
            {[...Array(3)].map((_, i) => (
              <Skeleton key={i} className="h-32 w-full" />
            ))}
          </div>
        ) : filteredSubmissions.length === 0 ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="flex flex-col items-center justify-center rounded-lg border border-dashed p-8 text-center"
          >
            <AlertCircle className="h-8 w-8 text-muted-foreground" />
            <p className="mt-2 text-sm text-muted-foreground">
              No submissions found matching your search criteria
            </p>
          </motion.div>
        ) : (
          <div className="space-y-4">
            {filteredSubmissions.map((submission) => (
              <SubmissionCard key={submission.id} submission={submission} />
            ))}
          </div>
        )}
      </Card>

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

export default ViewSubmissionsPage;
