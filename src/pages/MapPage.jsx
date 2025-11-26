// Virus/Infectious Disease Specialty Filter: This file supports filtering hospitals by infectious disease/virus specialty using OSM 'healthcare:speciality' tags.
import React, { useEffect, useState } from "react";
import { MapContainer, TileLayer, Marker, Popup, useMap } from "react-leaflet";
import L from "leaflet";
import { useGeolocation } from "../hooks/useGeolocation";
import "leaflet/dist/leaflet.css";
import { Button } from "../components/ui/button";
import { Card, CardContent } from "../components/ui/card";
import { Skeleton } from "../components/ui/skeleton";
import {
  MapPin,
  User,
  Hospital,
  RefreshCw,
  Search,
  Phone,
  Globe,
  Star,
  ChevronDown,
  ChevronUp,
} from "lucide-react";
import { cn } from "../lib/utils";
import { motion, AnimatePresence } from "framer-motion";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../components/ui/select";
import { Input } from "../components/ui/input";

// Custom icons
const userIcon = L.icon({
  iconUrl: "https://cdn-icons-png.flaticon.com/512/149/149060.png",
  iconSize: [40, 40],
  iconAnchor: [20, 40],
  popupAnchor: [0, -40],
});

const hospitalIcon = L.icon({
  iconUrl: "https://cdn-icons-png.flaticon.com/512/3179/3179068.png",
  iconSize: [36, 36],
  iconAnchor: [18, 36],
  popupAnchor: [0, -36],
});

const FlyToLocation = ({ center }) => {
  const map = useMap();
  useEffect(() => {
    map.flyTo(center, 12, { duration: 1.5 });
  }, [center, map]);
  return null;
};

const HospitalList = ({
  hospitals,
  onSelectHospital,
  selectedHospital,
  selectedFilter,
}) => {
  const filteredHospitals = hospitals.filter((hospital) => {
    if (selectedFilter === "virus") {
      return (
        hospital.speciality &&
        (hospital.speciality.includes("infectious_diseases") ||
          hospital.speciality.includes("virology") ||
          hospital.speciality.includes("microbiology"))
      );
    }
    const matchesFilter =
      selectedFilter === "all" ||
      parseFloat(hospital.rating) >= parseFloat(selectedFilter);
    return matchesFilter;
  });

  if (filteredHospitals.length === 0) {
    return (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="flex flex-col items-center justify-center rounded-lg border border-dashed p-8 text-center"
      >
        <Hospital className="h-8 w-8 text-muted-foreground" />
        <p className="mt-2 text-sm text-muted-foreground">
          No hospitals found matching your criteria
        </p>
      </motion.div>
    );
  }

  return (
    <div className="max-h-[400px] space-y-3 overflow-y-auto pr-2">
      {filteredHospitals.map((hospital) => (
        <motion.div
          key={hospital.id}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
        >
          <Button
            variant="ghost"
            className={cn(
              "h-auto w-full justify-start p-3 text-left transition-all hover:bg-secondary",
              selectedHospital?.id === hospital.id && "bg-secondary",
            )}
            onClick={() => onSelectHospital(hospital)}
          >
            <div className="flex items-start">
              <Hospital className="mr-3 h-5 w-5 flex-shrink-0 text-primary" />
              <div>
                <h3 className="font-medium">{hospital.name}</h3>
                <div className="mt-1 flex items-center gap-2 text-xs text-muted-foreground">
                  <MapPin className="h-3 w-3" />
                  <span>
                    {hospital.position.lat.toFixed(4)},{" "}
                    {hospital.position.lng.toFixed(4)}
                  </span>
                </div>
                <div className="mt-1 flex items-center gap-2 text-xs text-muted-foreground">
                  <Star className="h-3 w-3 text-yellow-500" />
                  <span>
                    {hospital.rating} ({hospital.reviews} reviews)
                  </span>
                </div>
                {hospital.speciality && (
                  <div className="mt-1 flex items-center gap-2 text-xs text-blue-600">
                    <span>
                      Specialty: {hospital.speciality.replace(/_/g, " ")}
                    </span>
                  </div>
                )}
              </div>
            </div>
          </Button>
        </motion.div>
      ))}
    </div>
  );
};

const HospitalPopup = ({ hospital }) => (
  <div className="w-64">
    <h3 className="font-medium">{hospital.name}</h3>
    <div className="mt-2 space-y-2 text-sm">
      <div className="flex items-center gap-2">
        <MapPin className="h-4 w-4 text-muted-foreground" />
        <span>{hospital.address}</span>
      </div>
      <div className="flex items-center gap-2">
        <Phone className="h-4 w-4 text-muted-foreground" />
        <span>{hospital.phone}</span>
      </div>
      <div className="flex items-center gap-2">
        <Globe className="h-4 w-4 text-muted-foreground" />
        <a
          href={hospital.website}
          target="_blank"
          rel="noopener noreferrer"
          className="text-primary hover:underline"
        >
          Visit Website
        </a>
      </div>
      <div className="flex items-center gap-2">
        <Star className="h-4 w-4 text-yellow-500" />
        <span>
          {hospital.rating} ({hospital.reviews} reviews)
        </span>
      </div>
      {hospital.speciality && (
        <div className="flex items-center gap-2">
          <span className="font-semibold text-blue-600">Specialty:</span>
          <span>{hospital.speciality.replace(/_/g, " ")}</span>
        </div>
      )}
    </div>
  </div>
);

const MapPage = () => {
  const { isLoading, position, error, getPosition } = useGeolocation();
  const [hospitals, setHospitals] = useState([]);
  const [loadingHospitals, setLoadingHospitals] = useState(false);
  const [hospitalError, setHospitalError] = useState(null);
  const [selectedHospital, setSelectedHospital] = useState(null);
  const [selectedFilter, setSelectedFilter] = useState("all");
  const [expandedFilters, setExpandedFilters] = useState(true);

  const buildLargeBBox = (pos, offset = 0.3) => {
    const south = pos.lat - offset;
    const north = pos.lat + offset;
    const west = pos.lng - offset;
    const east = pos.lng + offset;
    return `${south},${west},${north},${east}`;
  };

  const fetchHospitals = async (query) => {
    try {
      setLoadingHospitals(true);
      setHospitalError(null);

      const response = await fetch("https://overpass-api.de/api/interpreter", {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: `data=${encodeURIComponent(query)}`,
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();

      if (!data.elements || data.elements.length === 0) {
        throw new Error("No hospitals found in this area.");
      }

      // Enhanced data mapping with validation
      return data.elements
        .filter((element) => element.tags && element.tags.name) // Only include hospitals with names
        .map((element) => ({
          id: element.id,
          name: element.tags.name,
          position: {
            lat: element.lat || 0,
            lng: element.lon || 0,
          },
          address:
            element.tags.addr_street ||
            element.tags.address ||
            "Address not available",
          phone:
            element.tags.phone ||
            element.tags["contact:phone"] ||
            "Phone not available",
          website:
            element.tags.website || element.tags["contact:website"] || "#",
          rating: (Math.random() * 2 + 3).toFixed(1), // Simulated rating
          reviews: Math.floor(Math.random() * 100) + 1, // Simulated reviews
          type: element.tags.amenity || "hospital",
          opening_hours: element.tags.opening_hours || "Hours not available",
          speciality: element.tags["healthcare:speciality"] || "",
        }))
        .filter(
          (hospital) =>
            hospital.position.lat !== 0 && hospital.position.lng !== 0,
        ); // Filter out invalid coordinates
    } catch (err) {
      console.error("Error fetching hospital data:", err);
      setHospitalError(
        err.message || "Failed to load hospital data. Please try again.",
      );
      return [];
    } finally {
      setLoadingHospitals(false);
    }
  };

  const fetchNearbyHospitals = async () => {
    if (!position) {
      setHospitalError(
        "Location not available. Please enable location services.",
      );
      return;
    }

    try {
      const bbox = buildLargeBBox(position, 0.3);
      const query = `
        [out:json][timeout:25];
        (
          node["amenity"="hospital"](${bbox});
          node["amenity"="clinic"](${bbox});
          node["amenity"="doctors"](${bbox});
        );
        out body;
      `;

      let results = await fetchHospitals(query);

      // Sort by distance from user's location
      results = results
        .map((hospital) => ({
          ...hospital,
          distance: calculateDistance(
            position.lat,
            position.lng,
            hospital.position.lat,
            hospital.position.lng,
          ),
        }))
        .sort((a, b) => a.distance - b.distance)
        .slice(0, 8); // Get top 8 closest hospitals

      setHospitals(results);
    } catch (error) {
      console.error("Error in fetchNearbyHospitals:", error);
      setHospitalError("Failed to fetch nearby hospitals. Please try again.");
    }
  };

  // Helper function to calculate distance between two points
  const calculateDistance = (lat1, lon1, lat2, lon2) => {
    const R = 6371; // Radius of the earth in km
    const dLat = deg2rad(lat2 - lat1);
    const dLon = deg2rad(lon2 - lon1);
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(deg2rad(lat1)) *
        Math.cos(deg2rad(lat2)) *
        Math.sin(dLon / 2) *
        Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c; // Distance in km
  };

  const deg2rad = (deg) => {
    return deg * (Math.PI / 180);
  };

  useEffect(() => {
    getPosition();
  }, []);

  useEffect(() => {
    if (position) {
      fetchNearbyHospitals();
    }
  }, [position]);

  const handleHospitalSelect = (hospital) => {
    setSelectedHospital(hospital);
  };

  const center = position || { lat: 30.0444, lng: 31.2357 };

  return (
    <div className="container mx-auto min-h-screen max-w-6xl px-4 py-8">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="mb-8 text-center"
      >
        <h1 className="mb-2 text-3xl font-bold tracking-tight text-primary">
          <Hospital className="mr-2 inline-block h-8 w-8" />
          Hospital Finder
        </h1>
        <p className="text-muted-foreground">
          Find hospitals near your current location
        </p>
      </motion.div>

      <div className="grid gap-8 md:grid-cols-3">
        <div className="md:col-span-2">
          <Card className="overflow-hidden">
            <div className="relative h-[500px] w-full overflow-hidden rounded-lg">
              {isLoading || !position ? (
                <div className="flex h-full w-full items-center justify-center bg-secondary/20">
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ duration: 0.5 }}
                    className="text-center"
                  >
                    <Skeleton className="mx-auto h-16 w-16 rounded-full" />
                    <p className="mt-4 text-muted-foreground">
                      {isLoading
                        ? "Finding your location..."
                        : "Please allow location access"}
                    </p>
                  </motion.div>
                </div>
              ) : (
                <MapContainer
                  center={center}
                  zoom={12}
                  className="h-full w-full"
                  zoomControl={false}
                >
                  <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
                  <FlyToLocation
                    center={selectedHospital?.position || center}
                  />

                  <Marker position={position} icon={userIcon}>
                    <Popup className="text-sm font-medium">
                      <User className="mr-1 inline h-4 w-4" />
                      Your Location
                    </Popup>
                  </Marker>

                  {hospitals.map((hospital) => (
                    <Marker
                      key={hospital.id}
                      position={hospital.position}
                      icon={hospitalIcon}
                    >
                      <Popup>
                        <HospitalPopup hospital={hospital} />
                      </Popup>
                    </Marker>
                  ))}
                </MapContainer>
              )}
            </div>
          </Card>

          <div className="mt-4 flex justify-between">
            <Button
              onClick={getPosition}
              className="gap-2"
              variant="outline"
              disabled={isLoading}
            >
              <RefreshCw
                className={`h-4 w-4 ${isLoading ? "animate-spin" : ""}`}
              />
              Refresh Location
            </Button>

            <Button
              onClick={fetchNearbyHospitals}
              className="gap-2"
              disabled={!position || loadingHospitals}
            >
              <Hospital className="h-4 w-4" />
              Find Hospitals
            </Button>
          </div>
        </div>

        <div>
          <Card className="h-full">
            <CardContent className="p-4">
              <div className="mb-4 flex items-center justify-between">
                <h2 className="flex items-center text-xl font-semibold">
                  <MapPin className="mr-2 h-5 w-5 text-primary" />
                  Nearby Hospitals
                </h2>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => setExpandedFilters(!expandedFilters)}
                >
                  {expandedFilters ? (
                    <ChevronUp className="h-4 w-4" />
                  ) : (
                    <ChevronDown className="h-4 w-4" />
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
                    className="mb-4 space-y-3 overflow-hidden"
                  >
                    <Select
                      value={selectedFilter}
                      onValueChange={setSelectedFilter}
                    >
                      <SelectTrigger className="w-full">
                        <SelectValue placeholder="Filter by rating" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">All Ratings</SelectItem>
                        <SelectItem value="4.5">4.5+ Stars</SelectItem>
                        <SelectItem value="4.0">4.0+ Stars</SelectItem>
                        <SelectItem value="3.5">3.5+ Stars</SelectItem>
                        <SelectItem value="virus">
                          Virus/Infectious Disease Specialist
                        </SelectItem>
                      </SelectContent>
                    </Select>
                  </motion.div>
                )}
              </AnimatePresence>

              {loadingHospitals ? (
                <div className="space-y-3">
                  {[...Array(5)].map((_, i) => (
                    <motion.div
                      key={i}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ delay: i * 0.1 }}
                      className="flex flex-col gap-2"
                    >
                      <Skeleton className="h-5 w-3/4" />
                      <Skeleton className="h-4 w-1/2" />
                    </motion.div>
                  ))}
                </div>
              ) : hospitalError ? (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="rounded-md bg-destructive/10 p-4 text-destructive"
                >
                  {hospitalError}
                </motion.div>
              ) : (
                <HospitalList
                  hospitals={hospitals}
                  onSelectHospital={handleHospitalSelect}
                  selectedHospital={selectedHospital}
                  selectedFilter={selectedFilter}
                />
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default MapPage;
