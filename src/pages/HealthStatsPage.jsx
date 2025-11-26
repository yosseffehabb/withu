import { useState, useEffect, useMemo } from "react";
import { Card } from "../components/ui/card";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";
import { Button } from "../components/ui/button";
import { AlertTriangle, Loader2 } from "lucide-react";
import { useAuth } from "../../context/authContext";

// Memoize the tooltip component
const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload || !payload.length) return null;

  const userValue = payload[0].value;
  const normalValue = payload[1].value;
  const isWorse = userValue > 20;

  return (
    <div className="rounded-lg border bg-white p-3 shadow-lg">
      <p className="font-medium">{label}</p>
      <p className={`text-sm ${isWorse ? "text-red-500" : "text-primary"}`}>
        Your Health Grade: {userValue.toFixed(2)}
        {isWorse && <AlertTriangle className="ml-1 inline h-4 w-4" />}
      </p>
      <p className="text-sm text-gray-500">
        Normal Grade: {normalValue.toFixed(2)}
      </p>
      <p className="mt-1 text-xs text-gray-400">
        {userValue <= 10 ? "Normal" : userValue <= 20 ? "Elevated" : "High"}
      </p>
    </div>
  );
};

const HealthStatsPage = () => {
  const { state } = useAuth();
  const [graphData, setGraphData] = useState([]);
  const [timeRange, setTimeRange] = useState("6m");
  const [healthStatus, setHealthStatus] = useState({
    status: "normal",
    message: "",
  });
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  // Fetch data from the backend
  useEffect(() => {
    const fetchHealthData = async () => {
      if (!state.user?.id) {
        setError("Please log in to view your health statistics");
        setIsLoading(false);
        return;
      }

      setIsLoading(true);
      setError(null);

      try {
        const months =
          timeRange === "3m"
            ? 3
            : timeRange === "6m"
              ? 6
              : timeRange === "1y"
                ? 12
                : 24;
        const response = await fetch(
          `http://localhost:3000/api/files/health-grades/${state.user.id}?months=${months}`,
        );

        if (!response.ok) {
          const errorData = await response.json();
          throw new Error(errorData.error || "Failed to fetch health data");
        }

        const result = await response.json();

        if (!result.data || result.data.length === 0) {
          setGraphData([]);
          setHealthStatus({
            status: "normal",
            message:
              "No health data available. Upload your first medical report to get started.",
          });
        } else {
          setGraphData(result.data);
        }
      } catch (err) {
        console.error("Error fetching health data:", err);
        setError(
          err.message || "Failed to load health data. Please try again later.",
        );
        setHealthStatus({
          status: "error",
          message: "Unable to fetch your health data. Please try again later.",
        });
      } finally {
        setIsLoading(false);
      }
    };

    fetchHealthData();
  }, [timeRange, state.user?.id]);

  // Memoize the stats calculation
  const stats = useMemo(() => {
    if (!graphData || graphData.length === 0) return null;

    const userValues = graphData.map((d) => d.userValue);
    const avgValue = userValues.reduce((a, b) => a + b, 0) / userValues.length;
    const maxValue = Math.max(...userValues);
    const minValue = Math.min(...userValues);

    // Calculate health status based on grade values
    const lastThreeValues = userValues.slice(-3);
    const isWorsening = lastThreeValues.every(
      (val, i, arr) => i === 0 || val > arr[i - 1],
    );
    const isSignificantlyHigh = lastThreeValues.some((val) => val > 20);

    let status = "normal";
    let message = "";

    if (isWorsening && isSignificantlyHigh) {
      status = "critical";
      message =
        "Your health grade is showing concerning trends. Please consult a healthcare provider.";
    } else if (isWorsening) {
      status = "warning";
      message =
        "Your health grade is trending upward. Consider taking preventive measures.";
    } else if (isSignificantlyHigh) {
      status = "caution";
      message =
        "Your health grade is higher than normal. Monitor your condition closely.";
    } else {
      status = "normal";
      message = "Your health grades are within normal range.";
    }

    setHealthStatus({ status, message });

    return {
      average: avgValue.toFixed(2),
      max: maxValue.toFixed(2),
      min: minValue.toFixed(2),
    };
  }, [graphData]);

  const getStatusColor = (status) => {
    const colors = {
      critical: "text-red-500",
      warning: "text-orange-500",
      caution: "text-yellow-500",
      normal: "text-green-500",
    };
    return colors[status] || colors.normal;
  };

  return (
    <div className="container mx-auto max-w-6xl px-4 py-8">
      <h1 className="mb-8 text-center text-3xl font-bold text-primary">
        Health Statistics
      </h1>

      <div className="mb-6 flex justify-center gap-2">
        {["3m", "6m", "1y", "all"].map((range) => (
          <Button
            key={range}
            variant={timeRange === range ? "default" : "outline"}
            onClick={() => setTimeRange(range)}
          >
            {range === "3m"
              ? "3 Months"
              : range === "6m"
                ? "6 Months"
                : range === "1y"
                  ? "1 Year"
                  : "All Time"}
          </Button>
        ))}
      </div>

      <Card className="mb-8 border-2 border-primary/20 p-6">
        <div className="mb-6">
          <h2 className="text-2xl font-bold text-primary">
            Overall Health Index
          </h2>
        </div>

        {error && (
          <div className="mb-6 rounded-lg border border-red-200 bg-red-50 p-4 text-red-600">
            <p>{error}</p>
          </div>
        )}

        {healthStatus.message && (
          <div
            className={`mb-6 rounded-lg border p-4 ${getStatusColor(healthStatus.status)}`}
          >
            <div className="flex items-center gap-2">
              <AlertTriangle className="h-5 w-5" />
              <p className="font-medium">{healthStatus.message}</p>
            </div>
          </div>
        )}

        {stats && (
          <div className="mb-6 grid grid-cols-2 gap-4 md:grid-cols-3">
            <div className="rounded-lg border p-4">
              <p className="text-sm text-muted-foreground">Average</p>
              <p
                className={`text-2xl font-bold ${parseFloat(stats.average) > 3 ? "text-red-500" : "text-primary"}`}
              >
                {stats.average}
              </p>
            </div>
            <div className="rounded-lg border p-4">
              <p className="text-sm text-muted-foreground">Highest</p>
              <p
                className={`text-2xl font-bold ${stats.max > 3 ? "text-red-500" : "text-primary"}`}
              >
                {stats.max}
              </p>
            </div>
            <div className="rounded-lg border p-4">
              <p className="text-sm text-muted-foreground">Lowest</p>
              <p className="text-2xl font-bold text-primary">{stats.min}</p>
            </div>
          </div>
        )}

        <div className="h-[400px] w-full">
          {isLoading ? (
            <div className="flex h-full items-center justify-center">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
              <p className="ml-2 text-lg text-gray-500">
                Loading health data...
              </p>
            </div>
          ) : graphData.length === 0 ? (
            <div className="flex h-full items-center justify-center">
              <p className="text-lg text-gray-500">
                Upload your first medical report to get started
              </p>
            </div>
          ) : (
            <ResponsiveContainer>
              <LineChart data={graphData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis
                  dataKey="month"
                  tick={{ fill: "#666" }}
                  axisLine={{ stroke: "#666" }}
                />
                <YAxis
                  tick={{ fill: "#666" }}
                  axisLine={{ stroke: "#666" }}
                  domain={[0, 25]}
                  ticks={[0, 5, 10, 15, 20, 25]}
                />
                <Tooltip content={<CustomTooltip />} />
                <Legend />
                <Line
                  type="monotone"
                  dataKey="userValue"
                  stroke="#8884d8"
                  name="Your Health Grade"
                  strokeWidth={2}
                  dot={{ r: 4 }}
                  activeDot={{ r: 6 }}
                />
                <Line
                  type="monotone"
                  dataKey="normalValue"
                  stroke="#82ca9d"
                  name="Normal Grade"
                  strokeDasharray="5 5"
                  opacity={0.5}
                  dot={{ r: 4 }}
                />
              </LineChart>
            </ResponsiveContainer>
          )}
        </div>
        <p className="mt-4 text-sm text-gray-500">
          Your health grade over time. A grade above 20 indicates potential
          health concerns that require attention. Normal range is 0–10.
        </p>
      </Card>
    </div>
  );
};

export default HealthStatsPage;
