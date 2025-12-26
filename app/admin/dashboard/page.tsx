"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  UsersIcon,
  CarIcon,
  MapPinIcon,
  CalendarIcon,
  LogOutIcon,
  PlusIcon,
  CheckIcon,
  LockIcon,
} from "lucide-react";
import { AddDriverModal } from "@/components/add-driver-modal";
import { Notifications } from "@/components/notifications";
import { PasswordResetModal } from "@/components/password-reset-modal";

export default function AdminDashboard() {
  const [rides, setRides] = useState<any[]>([]);
  const [drivers, setDrivers] = useState<any[]>([]);
  const [stats, setStats] = useState({
    totalRides: 0,
    pendingRides: 0,
    activeDrivers: 0,
  });
  const [isLoading, setIsLoading] = useState(true);
  const router = useRouter();
  const [showAddDriverModal, setShowAddDriverModal] = useState(false);
  const [highlightedRide, setHighlightedRide] = useState<string | null>(null);
  const [rideFilter, setRideFilter] = useState<
    "all" | "upcoming" | "completed"
  >("all");
  const [showPasswordModal, setShowPasswordModal] = useState(false);

  useEffect(() => {
    const token = localStorage.getItem("adminToken");
    if (!token) {
      router.push("/admin/login");
      return;
    }

    fetchData(token);
  }, [router]);

  const fetchData = async (token: string) => {
    try {
      const [ridesRes, driversRes, statsRes] = await Promise.all([
        fetch("/api/admin/rides", {
          headers: { Authorization: `Bearer ${token}` },
        }),
        fetch("/api/admin/drivers", {
          headers: { Authorization: `Bearer ${token}` },
        }),
        fetch("/api/admin/stats", {
          headers: { Authorization: `Bearer ${token}` },
        }),
      ]);

      if (ridesRes.ok && driversRes.ok && statsRes.ok) {
        const [ridesData, driversData, statsData] = await Promise.all([
          ridesRes.json(),
          driversRes.json(),
          statsRes.json(),
        ]);

        setRides(ridesData);
        setDrivers(driversData);
        setStats(statsData);
      } else {
        router.push("/admin/login");
      }
    } catch (error) {
      console.error("Error fetching data:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const assignDriver = async (rideId: string, driverId: string) => {
    const token = localStorage.getItem("adminToken");
    try {
      const response = await fetch("/api/admin/rides/assign", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ rideId, driverId }),
      });

      if (response.ok) {
        fetchData(token!);
      }
    } catch (error) {
      console.error("Error assigning driver:", error);
    }
  };

  const approveDriver = async (driverId: string) => {
    const token = localStorage.getItem("adminToken");
    try {
      const response = await fetch("/api/admin/drivers/approve", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ driverId }),
      });

      if (response.ok) {
        fetchData(token!);
      }
    } catch (error) {
      console.error("Error approving driver:", error);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("adminToken");
    router.push("/admin/login");
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "pending":
        return "bg-yellow-100 text-yellow-800";
      case "assigned":
        return "bg-orange-100 text-orange-800";
      case "accepted":
        return "bg-blue-100 text-blue-800";
      case "completed":
        return "bg-green-100 text-green-800";
      case "rejected":
        return "bg-red-100 text-red-800";
      case "cancelled":
        return "bg-gray-100 text-gray-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const handleRideRejected = (rideReference: string) => {
    setHighlightedRide(rideReference);
    // Remove highlight after 5 seconds
    setTimeout(() => setHighlightedRide(null), 5000);
  };

  const getFilteredRides = () => {
    switch (rideFilter) {
      case "upcoming":
        return rides.filter((ride) => ride.status !== "completed");
      case "completed":
        return rides.filter((ride) => ride.status === "completed");
      default:
        return rides;
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <h1 className="text-2xl font-bold text-blue-600">
              Admin Dashboard
            </h1>
            <div className="flex items-center space-x-4">
              <Notifications onRideRejected={handleRideRejected} />
              <Button
                variant="outline"
                size="sm"
                onClick={() => setShowPasswordModal(true)}
              >
                <LockIcon className="h-4 w-4 mr-2" />
                Reset Password
              </Button>
              <Button variant="outline" onClick={handleLogout}>
                <LogOutIcon className="h-4 w-4 mr-2" />
                Logout
              </Button>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center">
                <CalendarIcon className="h-8 w-8 text-blue-600" />
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600">
                    Total Rides
                  </p>
                  <p className="text-2xl font-bold text-gray-900">
                    {stats.totalRides}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center">
                <MapPinIcon className="h-8 w-8 text-yellow-600" />
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600">
                    Pending Rides
                  </p>
                  <p className="text-2xl font-bold text-gray-900">
                    {stats.pendingRides}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center">
                <UsersIcon className="h-8 w-8 text-green-600" />
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600">
                    Active Drivers
                  </p>
                  <p className="text-2xl font-bold text-gray-900">
                    {stats.activeDrivers}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Main Content */}
        <Tabs defaultValue="rides" className="space-y-6">
          <TabsList>
            <TabsTrigger value="rides">Rides Management</TabsTrigger>
            <TabsTrigger value="drivers">Drivers Management</TabsTrigger>
          </TabsList>

          <TabsContent value="rides">
            <Card>
              <CardHeader>
                <div className="flex justify-between items-center">
                  <div>
                    <CardTitle>Rides Management</CardTitle>
                    <CardDescription>
                      View and manage all ride bookings, assign drivers to
                      pending rides
                    </CardDescription>
                  </div>
                  <div className="flex items-center gap-2">
                    <Select
                      value={rideFilter}
                      onValueChange={(value: any) => setRideFilter(value)}
                    >
                      <SelectTrigger className="w-40">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">All Rides</SelectItem>
                        <SelectItem value="upcoming">Upcoming</SelectItem>
                        <SelectItem value="completed">Completed</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                {getFilteredRides().length === 0 ? (
                  <div className="text-center py-8">
                    <p className="text-gray-500">
                      {rideFilter === "all"
                        ? "No rides found"
                        : rideFilter === "upcoming"
                        ? "No upcoming rides"
                        : "No completed rides"}
                    </p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {getFilteredRides().map((ride) => (
                      <div
                        key={ride.reference_number}
                        className={`border rounded-lg p-4 transition-all duration-300 ${
                          highlightedRide === ride.reference_number
                            ? "border-red-300 bg-red-50 shadow-lg"
                            : ""
                        }`}
                      >
                        <div className="flex justify-between items-start mb-4">
                          <div>
                            <h3 className="font-semibold">
                              Ref: {ride.reference_number}
                            </h3>
                            <p className="text-sm text-gray-600">
                              {ride.user_full_name} • {ride.user_phone}
                            </p>
                            <Badge className={getStatusColor(ride.status)}>
                              {ride.status.charAt(0).toUpperCase() +
                                ride.status.slice(1)}
                            </Badge>
                          </div>
                          {ride.status === "pending" && (
                            <div className="flex items-center gap-2">
                              <Select
                                onValueChange={(value) =>
                                  assignDriver(ride.reference_number, value)
                                }
                              >
                                <SelectTrigger className="w-48">
                                  <SelectValue placeholder="Assign Driver" />
                                </SelectTrigger>
                                <SelectContent>
                                  {drivers
                                    .filter((d) => d.approved)
                                    .map((driver) => (
                                      <SelectItem
                                        key={driver.id}
                                        value={driver.id.toString()}
                                      >
                                        {driver.full_name}
                                      </SelectItem>
                                    ))}
                                </SelectContent>
                              </Select>
                            </div>
                          )}
                          {ride.status === "assigned" && (
                            <div className="text-sm">
                              <p className="font-medium text-orange-600">
                                Assigned to:
                              </p>
                              <p className="text-gray-600">
                                {ride.driver_name}
                              </p>
                              <p className="text-xs text-orange-600">
                                Awaiting driver response
                              </p>
                            </div>
                          )}
                          {ride.status === "accepted" && ride.driver_name && (
                            <div className="text-sm">
                              <p className="font-medium text-blue-600">
                                Accepted by:
                              </p>
                              <p className="text-gray-600">
                                {ride.driver_name}
                              </p>
                            </div>
                          )}
                          {ride.status === "completed" && ride.driver_name && (
                            <div className="text-sm">
                              <p className="font-medium text-green-600">
                                Completed by:
                              </p>
                              <p className="text-gray-600">
                                {ride.driver_name}
                              </p>
                            </div>
                          )}
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div>
                            <h4 className="font-medium mb-2">Trip Details</h4>
                            <div className="space-y-1 text-sm">
                              <div className="flex items-center gap-2">
                                <CalendarIcon className="h-4 w-4 text-gray-500" />
                                <span>
                                  {new Date(ride.pickup_time).toLocaleString()}
                                </span>
                              </div>
                              {ride.return_trip && (
                                <div className="flex items-center gap-2">
                                  <CalendarIcon className="h-4 w-4 text-purple-500" />
                                  <span>
                                    Return:{" "}
                                    {new Date(
                                      ride.return_time
                                    ).toLocaleString()}
                                  </span>
                                </div>
                              )}
                            </div>
                          </div>

                          <div>
                            <h4 className="font-medium mb-2">Locations</h4>
                            <div className="space-y-1 text-sm">
                              <div className="flex items-start gap-2">
                                <MapPinIcon className="h-4 w-4 text-green-500 mt-0.5" />
                                <span className="text-gray-600">
                                  {ride.pickup_location}
                                </span>
                              </div>
                              <div className="flex items-start gap-2">
                                <MapPinIcon className="h-4 w-4 text-red-500 mt-0.5" />
                                <span className="text-gray-600">
                                  {ride.dropoff_location}
                                </span>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="drivers">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center justify-between">
                  <span>Drivers Management</span>
                  <Button onClick={() => setShowAddDriverModal(true)}>
                    <PlusIcon className="h-4 w-4 mr-2" />
                    Add Driver
                  </Button>
                </CardTitle>
                <CardDescription>
                  Manage driver registrations, approvals, and vehicle
                  information
                </CardDescription>
              </CardHeader>
              <CardContent>
                {drivers.length === 0 ? (
                  <div className="text-center py-8">
                    <p className="text-gray-500">No drivers registered</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {drivers.map((driver) => (
                      <div key={driver.id} className="border rounded-lg p-4">
                        <div className="flex justify-between items-start mb-4">
                          <div>
                            <h3 className="font-semibold">
                              {driver.full_name}
                            </h3>
                            <p className="text-sm text-gray-600">
                              {driver.email} • {driver.phone}
                            </p>
                            <p className="text-sm text-gray-600">
                              License: {driver.license_number}
                            </p>
                            <Badge
                              className={
                                driver.approved
                                  ? "bg-green-100 text-green-800"
                                  : "bg-yellow-100 text-yellow-800"
                              }
                            >
                              {driver.approved
                                ? "Approved"
                                : "Pending Approval"}
                            </Badge>
                          </div>
                          {!driver.approved && (
                            <Button
                              size="sm"
                              onClick={() =>
                                approveDriver(driver.id.toString())
                              }
                              className="bg-green-600 hover:bg-green-700"
                            >
                              <CheckIcon className="h-4 w-4 mr-2" />
                              Approve
                            </Button>
                          )}
                        </div>

                        {driver.vehicle_make && (
                          <div className="bg-gray-50 p-3 rounded-lg">
                            <h4 className="font-medium mb-2 flex items-center gap-2">
                              <CarIcon className="h-4 w-4" />
                              Vehicle Information
                            </h4>
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                              <div>
                                <p className="font-medium">Make & Model</p>
                                <p className="text-gray-600">
                                  {driver.vehicle_make} {driver.vehicle_model}
                                </p>
                              </div>
                              <div>
                                <p className="font-medium">Year & Plate</p>
                                <p className="text-gray-600">
                                  {driver.vehicle_year} • {driver.vehicle_plate}
                                </p>
                              </div>
                              <div>
                                <p className="font-medium">Accessibility</p>
                                <Badge className="bg-blue-100 text-blue-800">
                                  Wheelchair Accessible
                                </Badge>
                              </div>
                            </div>
                          </div>
                        )}

                        {driver.address && (
                          <div className="mt-3">
                            <p className="text-sm font-medium">Address</p>
                            <p className="text-sm text-gray-600">
                              {driver.address}
                            </p>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
        {/* Add Driver Modal */}
        <AddDriverModal
          isOpen={showAddDriverModal}
          onClose={() => setShowAddDriverModal(false)}
          onSuccess={() => {
            const token = localStorage.getItem("adminToken");
            if (token) fetchData(token);
          }}
        />
        <PasswordResetModal
          isOpen={showPasswordModal}
          onClose={() => setShowPasswordModal(false)}
        />
      </main>
    </div>
  );
}
