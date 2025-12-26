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
import {
  MapPinIcon,
  CalendarIcon,
  PhoneIcon,
  UserIcon,
  LogOutIcon,
  CarIcon,
  LockIcon,
  CheckIcon,
  XIcon,
} from "lucide-react";
import { DriverPasswordResetModal } from "@/components/driver-password-reset-modal";

export default function DriverDashboard() {
  const [driver, setDriver] = useState<any>(null);
  const [rides, setRides] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [confirmReject, setConfirmReject] = useState<string | null>(null);
  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [updatingRide, setUpdatingRide] = useState<string | null>(null);
  const router = useRouter();

  useEffect(() => {
    const token = localStorage.getItem("driverToken");
    if (!token) {
      router.push("/driver/login");
      return;
    }

    fetchDriverData(token);
    fetchRides(token);
  }, [router]);

  const fetchDriverData = async (token: string) => {
    try {
      const response = await fetch("/api/driver/profile", {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (response.ok) {
        const data = await response.json();
        setDriver(data);
      } else {
        router.push("/driver/login");
      }
    } catch (error) {
      console.error("Error fetching driver data:", error);
    }
  };

  const fetchRides = async (token: string) => {
    try {
      const response = await fetch("/api/driver/rides", {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (response.ok) {
        const data = await response.json();
        setRides(data);
      }
    } catch (error) {
      console.error("Error fetching rides:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const updateRideStatus = async (rideId: string, status: string) => {
    // Show confirmation for rejection
    if (status === "rejected") {
      setConfirmReject(rideId);
      return;
    }

    setUpdatingRide(rideId);
    const token = localStorage.getItem("driverToken");

    try {
      const response = await fetch("/api/driver/rides/update", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ rideId, status }),
      });

      if (response.ok) {
        await fetchRides(token!);
      } else {
        const error = await response.json();
        alert(`Error: ${error.error || "Failed to update ride status"}`);
      }
    } catch (error) {
      console.error("Error updating ride status:", error);
      alert("An error occurred while updating the ride status");
    } finally {
      setUpdatingRide(null);
    }
  };

  const confirmRejection = async (rideId: string) => {
    setUpdatingRide(rideId);
    const token = localStorage.getItem("driverToken");

    try {
      const response = await fetch("/api/driver/rides/update", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ rideId, status: "rejected" }),
      });

      if (response.ok) {
        await fetchRides(token!);
        setConfirmReject(null);
      } else {
        const error = await response.json();
        alert(`Error: ${error.error || "Failed to reject ride"}`);
      }
    } catch (error) {
      console.error("Error rejecting ride:", error);
      alert("An error occurred while rejecting the ride");
    } finally {
      setUpdatingRide(null);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("driverToken");
    router.push("/driver/login");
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
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case "pending":
        return "Awaiting Assignment";
      case "assigned":
        return "Awaiting Your Response";
      case "accepted":
        return "Accepted";
      case "completed":
        return "Completed";
      case "rejected":
        return "Rejected";
      default:
        return status.charAt(0).toUpperCase() + status.slice(1);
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
              Driver Dashboard
            </h1>
            <div className="flex items-center space-x-4">
              <span className="text-gray-600">
                Welcome, {driver?.full_name}
              </span>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setShowPasswordModal(true)}
              >
                <LockIcon className="h-4 w-4 mr-2" />
                Change Password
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
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Driver Profile */}
          <div className="lg:col-span-1">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <UserIcon className="h-5 w-5" />
                  Driver Profile
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <p className="font-medium">{driver?.full_name}</p>
                  <p className="text-sm text-gray-600">{driver?.email}</p>
                  <p className="text-sm text-gray-600">{driver?.phone}</p>
                </div>
                <div>
                  <p className="text-sm font-medium">License Number</p>
                  <p className="text-sm text-gray-600">
                    {driver?.license_number}
                  </p>
                </div>
                <div>
                  <p className="text-sm font-medium">Status</p>
                  <Badge
                    className={
                      driver?.approved
                        ? "bg-green-100 text-green-800"
                        : "bg-yellow-100 text-yellow-800"
                    }
                  >
                    {driver?.approved ? "Approved" : "Pending Approval"}
                  </Badge>
                </div>
                {driver?.vehicle && (
                  <div>
                    <p className="text-sm font-medium flex items-center gap-2">
                      <CarIcon className="h-4 w-4" />
                      Vehicle
                    </p>
                    <p className="text-sm text-gray-600">
                      {driver.vehicle.make} {driver.vehicle.model} (
                      {driver.vehicle.year})
                    </p>
                    <p className="text-sm text-gray-600">
                      Plate: {driver.vehicle.plate_number}
                    </p>
                    <Badge className="bg-blue-100 text-blue-800">
                      Wheelchair Accessible
                    </Badge>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Assigned Rides */}
          <div className="lg:col-span-2">
            <Card>
              <CardHeader>
                <CardTitle>Assigned Rides</CardTitle>
                <CardDescription>
                  Manage your assigned rides and update their status
                </CardDescription>
              </CardHeader>
              <CardContent>
                {rides.length === 0 ? (
                  <div className="text-center py-8">
                    <p className="text-gray-500">No rides assigned yet</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {rides.map((ride) => (
                      <div
                        key={ride.reference_number}
                        className="border rounded-lg p-4"
                      >
                        <div className="flex justify-between items-start mb-4">
                          <div>
                            <h3 className="font-semibold">
                              Ref: {ride.reference_number}
                            </h3>
                            <Badge className={getStatusColor(ride.status)}>
                              {getStatusText(ride.status)}
                            </Badge>
                          </div>

                          {/* Action Buttons */}
                          <div className="flex items-center gap-2">
                            {ride.status === "assigned" && (
                              <>
                                <Button
                                  size="sm"
                                  onClick={() =>
                                    updateRideStatus(
                                      ride.reference_number,
                                      "accepted"
                                    )
                                  }
                                  disabled={
                                    updatingRide === ride.reference_number
                                  }
                                  className="bg-green-600 hover:bg-green-700"
                                >
                                  {updatingRide === ride.reference_number ? (
                                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                                  ) : (
                                    <>
                                      <CheckIcon className="h-4 w-4 mr-1" />
                                      Accept
                                    </>
                                  )}
                                </Button>
                                <Button
                                  size="sm"
                                  variant="outline"
                                  onClick={() =>
                                    updateRideStatus(
                                      ride.reference_number,
                                      "rejected"
                                    )
                                  }
                                  disabled={
                                    updatingRide === ride.reference_number
                                  }
                                  className="border-red-600 text-red-600 hover:bg-red-50"
                                >
                                  <XIcon className="h-4 w-4 mr-1" />
                                  Reject
                                </Button>
                              </>
                            )}

                            {ride.status === "accepted" && (
                              <Button
                                size="sm"
                                onClick={() =>
                                  updateRideStatus(
                                    ride.reference_number,
                                    "completed"
                                  )
                                }
                                disabled={
                                  updatingRide === ride.reference_number
                                }
                                className="bg-blue-600 hover:bg-blue-700"
                              >
                                {updatingRide === ride.reference_number ? (
                                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                                ) : (
                                  <>
                                    <CheckIcon className="h-4 w-4 mr-1" />
                                    Mark Complete
                                  </>
                                )}
                              </Button>
                            )}

                            {ride.status === "completed" && (
                              <Badge className="bg-green-100 text-green-800">
                                ✅ Completed
                              </Badge>
                            )}
                          </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div>
                            <h4 className="font-medium mb-2">Passenger</h4>
                            <div className="space-y-1 text-sm">
                              <div className="flex items-center gap-2">
                                <UserIcon className="h-4 w-4 text-gray-500" />
                                <span>{ride.user_full_name}</span>
                              </div>
                              <div className="flex items-center gap-2">
                                <PhoneIcon className="h-4 w-4 text-gray-500" />
                                <span>{ride.user_phone}</span>
                              </div>
                            </div>
                          </div>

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
                        </div>

                        <div className="mt-4 space-y-2">
                          <div className="flex items-start gap-2">
                            <MapPinIcon className="h-4 w-4 text-green-500 mt-1" />
                            <div>
                              <p className="text-sm font-medium">Pickup</p>
                              <p className="text-sm text-gray-600">
                                {ride.pickup_location}
                              </p>
                            </div>
                          </div>
                          <div className="flex items-start gap-2">
                            <MapPinIcon className="h-4 w-4 text-red-500 mt-1" />
                            <div>
                              <p className="text-sm font-medium">Drop-off</p>
                              <p className="text-sm text-gray-600">
                                {ride.dropoff_location}
                              </p>
                            </div>
                          </div>
                        </div>

                        {/* Status-specific messages */}
                        {ride.status === "assigned" && (
                          <div className="mt-4 p-3 bg-orange-50 border border-orange-200 rounded-md">
                            <p className="text-sm text-orange-800">
                              📋 This ride has been assigned to you. Please
                              accept or reject it.
                            </p>
                          </div>
                        )}

                        {ride.status === "accepted" && (
                          <div className="mt-4 p-3 bg-blue-50 border border-blue-200 rounded-md">
                            <p className="text-sm text-blue-800">
                              ✅ You've accepted this ride. The customer has
                              been notified with your contact details. Mark as
                              complete when finished.
                            </p>
                          </div>
                        )}

                        {ride.status === "completed" && (
                          <div className="mt-4 p-3 bg-green-50 border border-green-200 rounded-md">
                            <p className="text-sm text-green-800">
                              🎉 Ride completed! The customer has been notified
                              and thanked for using our service.
                            </p>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </main>

      <DriverPasswordResetModal
        isOpen={showPasswordModal}
        onClose={() => setShowPasswordModal(false)}
        onSuccess={() => {
          // Optionally refresh driver data or show success message
        }}
      />

      {/* Confirmation Dialog */}
      {confirmReject && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg max-w-md w-full p-6">
            <h3 className="text-lg font-semibold mb-4">Confirm Rejection</h3>
            <p className="text-gray-600 mb-6">
              Are you sure you want to reject this ride? The admin will be
              notified and will need to assign it to another driver.
            </p>
            <div className="flex gap-4">
              <Button
                variant="outline"
                onClick={() => setConfirmReject(null)}
                className="flex-1"
                disabled={updatingRide === confirmReject}
              >
                Cancel
              </Button>
              <Button
                onClick={() => confirmRejection(confirmReject)}
                className="flex-1 bg-red-600 hover:bg-red-700"
                disabled={updatingRide === confirmReject}
              >
                {updatingRide === confirmReject ? (
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                ) : (
                  "Reject Ride"
                )}
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
