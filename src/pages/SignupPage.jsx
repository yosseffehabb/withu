import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/authContext";
import { Button } from "../components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "../components/ui/card";
import { Input } from "../components/ui/input";
import { Label } from "../components/ui/label";
import { Link } from "react-router-dom";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../components/ui/select";
import { Checkbox } from "../components/ui/checkbox";
import AlertPopup from "../components/layout/AlertPopup";
import { motion } from "framer-motion";
import { Eye, EyeOff } from "lucide-react";

const SignUpPage = () => {
  const { signup } = useAuth();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    email: "",
    password: "",
    confirmPassword: "",
    name: "",
    gender: "",
    age: "",
    acceptTerms: false,
  });

  const [error, setError] = useState(null);
  const [successMessage, setSuccessMessage] = useState(null);
  const [showPopup, setShowPopup] = useState(false);
  const [popupVariant, setPopupVariant] = useState("error");
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleGenderChange = (value) => {
    setFormData((prev) => ({ ...prev, gender: value }));
  };

  const handleCheckboxChange = (checked) => {
    setFormData((prev) => ({ ...prev, acceptTerms: checked }));
  };

  const handlePopupClose = () => {
    setShowPopup(false);
    if (popupVariant === "success") {
      navigate("/");
    }
  };

  const showErrorPopup = () => {
    setPopupVariant("error");
    setShowPopup(true);
    setLoading(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setSuccessMessage(null);
    setShowPopup(false);
    setLoading(true);

    if (formData.password !== formData.confirmPassword) {
      setError("Passwords do not match.");
      showErrorPopup();
      return;
    }

    if (!formData.gender) {
      setError("Please select your gender.");
      showErrorPopup();
      return;
    }

    const age = parseInt(formData.age);
    if (isNaN(age) || age <= 0) {
      setError("Please enter a valid age.");
      showErrorPopup();
      return;
    }

    try {
      await signup(
        formData.email,
        formData.password,
        formData.name,
        age,
        formData.gender,
      );

      setSuccessMessage("Signup successful! You can now continue.");
      setPopupVariant("success");
      setShowPopup(true);
    } catch (err) {
      const errorMessage = err.message || "An error occurred during signup.";
      if (errorMessage.includes("email-already-in-use")) {
        setError("The email address is already in use.");
      } else if (errorMessage.includes("weak-password")) {
        setError("The password is too weak.");
      } else {
        setError(errorMessage);
      }
      showErrorPopup();
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-sage-50/30 flex min-h-screen items-center justify-center p-4 py-8 sm:px-6 lg:px-8">
      {showPopup && (
        <AlertPopup
          title={popupVariant === "error" ? "Error" : "Success"}
          message={error || successMessage}
          onClose={handlePopupClose}
          variant={popupVariant}
        />
      )}

      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: 30 }}
        transition={{ duration: 0.5, ease: "easeOut" }}
      >
        <Card className="mx-auto w-full max-w-md">
          <CardHeader className="space-y-1 p-4 sm:p-6">
            <CardTitle className="text-xl font-bold text-primary sm:text-2xl">
              Create an account
            </CardTitle>
            <CardDescription className="text-sm sm:text-base">
              Enter your information to create your account
            </CardDescription>
          </CardHeader>
          <CardContent className="p-4 sm:p-6">
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="name">Your name</Label>
                <Input
                  id="name"
                  name="name"
                  placeholder="John"
                  value={formData.name}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  name="email"
                  type="email"
                  placeholder="m@example.com"
                  value={formData.email}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="gender">Gender</Label>
                  <Select
                    onValueChange={handleGenderChange}
                    value={formData.gender}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select gender" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="male">Male</SelectItem>
                      <SelectItem value="female">Female</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="age">Age</Label>
                  <Input
                    id="age"
                    name="age"
                    type="number"
                    value={formData.age}
                    onChange={handleChange}
                    required
                  />
                </div>
              </div>

              <div className="relative space-y-2">
                <Label htmlFor="password">Password</Label>
                <Input
                  id="password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  value={formData.password}
                  onChange={handleChange}
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  className="absolute right-3 top-9 z-10 p-1 text-gray-500 hover:text-gray-700 focus:outline-none"
                  tabIndex={-1}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? (
                    <EyeOff className="h-5 w-5" />
                  ) : (
                    <Eye className="h-5 w-5" />
                  )}
                </button>
              </div>

              <div className="relative space-y-2">
                <Label htmlFor="confirmPassword">Confirm Password</Label>
                <Input
                  id="confirmPassword"
                  name="confirmPassword"
                  type={showConfirmPassword ? "text" : "password"}
                  value={formData.confirmPassword}
                  onChange={handleChange}
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword((v) => !v)}
                  className="absolute right-3 top-9 z-10 p-1 text-gray-500 hover:text-gray-700 focus:outline-none"
                  tabIndex={-1}
                  aria-label={
                    showConfirmPassword ? "Hide password" : "Show password"
                  }
                >
                  {showConfirmPassword ? (
                    <EyeOff className="h-5 w-5" />
                  ) : (
                    <Eye className="h-5 w-5" />
                  )}
                </button>
              </div>

              <div className="flex items-center space-x-2 text-xs sm:text-sm">
                <Checkbox
                  id="terms"
                  checked={formData.acceptTerms}
                  onCheckedChange={handleCheckboxChange}
                  required
                />
                <label htmlFor="terms" className="text-sm text-gray-600">
                  I accept the{" "}
                  <Link to="/terms" className="text-primary hover:underline">
                    terms and conditions
                  </Link>
                </label>
              </div>

              <Button
                type="submit"
                className="w-full"
                disabled={!formData.acceptTerms || loading}
              >
                {loading ? "Creating Account..." : "Create Account"}
              </Button>

              <div className="mt-4 text-center text-xs sm:text-sm">
                <Link to="/" className="text-primary hover:underline">
                  Already have an account? Sign in
                </Link>
              </div>
            </form>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
};

export default SignUpPage;
