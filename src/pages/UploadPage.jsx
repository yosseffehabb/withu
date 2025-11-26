import { useState, useRef, useEffect } from "react";
import { Button } from "../components/ui/button";
import { Card } from "../components/ui/card";
import { Link } from "react-router-dom";
import { File, Upload, X, AlertCircle, CheckCircle } from "lucide-react";
import { cn } from "../lib/utils";
import { useAuth } from "../../context/authContext";

function UploadPage() {
  const [file, setFile] = useState(null);
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef(null);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [analysisResult, setAnalysisResult] = useState(null);
  const [error, setError] = useState(null);
  const { state } = useAuth();

  // Access userId from state.userId which is explicitly set in the reducer
  const userId = state?.userId;
  console.log("Current userId:", userId, "Full auth state:", state);

  const handleDragOver = (e) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      const droppedFile = e.dataTransfer.files[0];
      handleFile(droppedFile);
    }
  };

  const handleFileInput = (e) => {
    if (e.target.files && e.target.files.length > 0) {
      const selectedFile = e.target.files[0];
      handleFile(selectedFile);
    }
  };

  const handleFile = (selectedFile) => {
    const validTypes = [
      "application/pdf",
      "application/msword",
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      "image/jpeg",
      "image/png",
    ];

    if (!validTypes.includes(selectedFile.type)) {
      setError("Please upload a PDF, DOC, DOCX, JPG, or PNG file");
      return;
    }

    if (selectedFile.size > 10 * 1024 * 1024) {
      setError("File size exceeds 10MB limit");
      return;
    }

    setFile(selectedFile);
    setError(null);
  };

  const removeFile = () => {
    setFile(null);
    setError(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const openFileSelector = () => {
    if (fileInputRef.current) {
      fileInputRef.current.click();
    }
  };

  const handleSubmit = async () => {
    if (!file) {
      setError("Please select a file to upload");
      return;
    }

    // Fix: Check if userId is available and valid
    if (!userId || isNaN(parseInt(userId))) {
      console.error("Invalid userId:", userId);
      setError(
        "User not authenticated or invalid user ID. Please log in again.",
      );
      return;
    }

    setIsSubmitting(true);
    setError(null);

    try {
      console.log("Starting file upload:", {
        fileName: file.name,
        fileSize: file.size,
        fileType: file.type,
        userId: userId,
      });

      const formData = new FormData();
      formData.append("userId", userId);
      formData.append("file", file);

      console.log("Sending request to backend...");

      const response = await fetch("http://localhost:3000/api/files/upload", {
        method: "POST",
        body: formData,
      });

      console.log("Response received:", {
        status: response.status,
        statusText: response.statusText,
      });

      const responseText = await response.text();
      console.log("Raw response:", responseText);

      let result;
      try {
        result = JSON.parse(responseText);
        console.log("Parsed response:", result);
      } catch (parseError) {
        console.error("Failed to parse response:", parseError);
        throw new Error("Invalid response format from server");
      }

      if (!result.success) {
        throw new Error(result.error || "Unknown error occurred");
      }

      // Check if we have the required fields
      if (!result.aiFeedback) {
        console.warn("Response missing aiFeedback:", result);
        result.aiFeedback = "Unable to generate AI feedback. Please try again.";
      }

      setAnalysisResult(result);
      setSubmitted(true);
    } catch (error) {
      console.error("Upload error:", {
        message: error.message,
        stack: error.stack,
        file: {
          name: file?.name,
          size: file?.size,
          type: file?.type,
        },
      });

      setError(error.message || "Failed to process file. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const resetForm = () => {
    setFile(null);
    setSubmitted(false);
    setAnalysisResult(null);
    setError(null);

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  // Fix: Add loading state while userId is being set
  if (!userId && state?.user) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="text-center">
          <p>Loading...</p>
        </div>
      </div>
    );
  }

  // Fix: Add user authentication check
  if (!userId) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <Card className="w-full max-w-md p-6 text-center">
          <AlertCircle className="mx-auto mb-4 h-12 w-12 text-red-500" />
          <h2 className="mb-2 text-xl font-semibold">
            Authentication Required
          </h2>
          <p className="mb-4 text-muted-foreground">
            Please log in to upload medical documents.
          </p>
          <Link to="/login">
            <Button>Go to Login</Button>
          </Link>
        </Card>
      </div>
    );
  }

  if (submitted && analysisResult) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gradient-to-b from-primary/10 to-background p-4">
        <Card className="w-full max-w-4xl space-y-6 p-8">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-green-100">
            <CheckCircle className="h-8 w-8 text-green-600" />
          </div>

          <div className="text-center">
            <h2 className="text-2xl font-bold tracking-tight">
              Analysis Complete!
            </h2>
            <p className="mt-2 text-muted-foreground">
              Your medical document has been successfully analyzed.
            </p>
            <p className="mt-2 font-bold text-muted-foreground">
              You will receive an email on the next submission date.
            </p>
          </div>

          {/* AI Feedback Section */}
          <Card className="border-blue-200 bg-blue-50">
            <div className="p-6">
              <h3 className="mb-4 text-lg font-semibold text-blue-900">
                تحليل الكبد
              </h3>
              <div className="prose prose-sm max-w-none">
                <p
                  className="text-right leading-relaxed text-blue-800"
                  style={{ direction: "rtl" }}
                >
                  {analysisResult.aiFeedback}
                </p>
              </div>
            </div>
          </Card>

          {/* Extracted Values Section */}
          {analysisResult.values &&
            Object.keys(analysisResult.values).length > 0 && (
              <Card className="border-gray-200">
                <div className="p-6">
                  <h3 className="mb-4 text-lg font-semibold">
                    القيم المستخرجة
                  </h3>
                  <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
                    {Object.entries(analysisResult.values)
                      .filter(([key]) => key === "alt" || key === "ast")
                      .map(([key, value]) => (
                        <div key={key} className="rounded-lg bg-gray-50 p-3">
                          <div className="text-right text-sm font-medium uppercase text-gray-600">
                            {key === "alt" ? "ALT إنزيم" : "AST إنزيم"}
                          </div>
                          <div className="text-right text-lg font-semibold text-gray-900">
                            {value !== null ? `${value} U/L` : "غير متوفر"}
                          </div>
                        </div>
                      ))}
                  </div>
                </div>
              </Card>
            )}

          {/* File Info Section */}
          <Card className="border-primary/20 bg-primary/5">
            <div className="p-6">
              <h3 className="mb-4 font-semibold">Submission Details</h3>
              <div className="space-y-2 text-sm">
                <p>
                  <span className="font-medium">File:</span> {file?.name}
                </p>
                <p>
                  <span className="font-medium">Analysis ID:</span>{" "}
                  {analysisResult.analysisId}
                </p>
                <p>
                  <span className="font-medium">Status:</span>{" "}
                  {analysisResult.message}
                </p>
              </div>
            </div>
          </Card>

          <div className="flex gap-4">
            <Button onClick={resetForm} variant="outline" className="flex-1">
              Upload Another Document
            </Button>
            <Link to="/app" className="flex-1">
              <Button className="w-full">Return to Home</Button>
            </Link>
          </div>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-primary/10 to-background p-4 md:p-8">
      <div className="mx-auto max-w-4xl">
        <div className="mb-8">
          <h1 className="text-center text-3xl font-bold tracking-tight text-primary">
            Medical Document Analysis
          </h1>
          <p className="mt-2 text-center text-muted-foreground">
            Upload your medical documents for AI-powered analysis and insights.
          </p>
        </div>

        <div className="space-y-8">
          <Card className="border-primary/20">
            <div className="p-6">
              <h2 className="mb-4 text-xl font-semibold tracking-tight">
                Upload Medical Documents
              </h2>

              {error && (
                <div className="mb-4 flex items-center gap-2 rounded-lg bg-red-50 p-3 text-red-700">
                  <AlertCircle className="h-4 w-4" />
                  <span className="text-sm">{error}</span>
                </div>
              )}

              <div
                className={cn(
                  "rounded-lg border-2 border-dashed p-8 transition-colors duration-200",
                  isDragging
                    ? "border-primary bg-primary/5"
                    : "border-muted hover:border-primary/50",
                  "cursor-pointer",
                )}
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
                onClick={file ? undefined : openFileSelector}
              >
                {file ? (
                  <div className="flex items-center justify-between rounded-lg bg-primary/5 p-4">
                    <div className="flex items-center space-x-4">
                      <File className="h-8 w-8 text-primary" />
                      <div>
                        <p className="max-w-xs truncate font-medium md:max-w-md">
                          {file.name}
                        </p>
                        <p className="text-sm text-muted-foreground">
                          {(file.size / 1024 / 1024).toFixed(2)} MB
                        </p>
                      </div>
                    </div>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={(e) => {
                        e.stopPropagation();
                        removeFile();
                      }}
                      className="text-muted-foreground hover:text-foreground"
                    >
                      <X className="h-4 w-4" />
                    </Button>
                  </div>
                ) : (
                  <div className="text-center">
                    <Upload className="mx-auto h-12 w-12 text-muted-foreground" />
                    <h3 className="mt-4 text-lg font-medium">
                      Drag and drop your medical documents
                    </h3>
                    <p className="mt-1 text-sm text-muted-foreground">
                      JPG or PNG (max 10MB)
                    </p>
                    <Button type="button" className="mt-4">
                      Browse Files
                    </Button>
                  </div>
                )}
              </div>

              <input
                ref={fileInputRef}
                type="file"
                className="hidden"
                onChange={handleFileInput}
                accept=".pdf,.doc,.docx,.jpg,.jpeg,.png"
              />
            </div>
          </Card>

          <div className="flex items-center justify-between">
            {!file && (
              <p className="text-sm text-destructive">
                * Please select a file before submitting
              </p>
            )}
            <Button
              onClick={handleSubmit}
              disabled={!file || isSubmitting}
              className="ml-auto min-w-[120px]"
            >
              {isSubmitting ? "Analyzing..." : "Analyze Document"}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default UploadPage;
