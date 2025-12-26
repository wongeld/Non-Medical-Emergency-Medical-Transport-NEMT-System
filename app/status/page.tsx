"use client"

import type React from "react"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { SearchIcon, MapPinIcon, CalendarIcon, UserIcon, PhoneIcon, CarIcon } from "lucide-react"
import Link from "next/link"

export default function StatusPage() {
  const [referenceNumber, setReferenceNumber] = useState("")
  const [rideData, setRideData] = useState<any>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState("")

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    setError("")
    setRideData(null)

    try {
      const response = await fetch(`/api/rides/status?ref=${encodeURIComponent(referenceNumber)}`)
      const result = await response.json()

      if (response.ok) {
        setRideData(result)
      } else {
        setError(result.error || "Ride not found")
      }
    } catch (error) {
      setError("An error occurred. Please try again.")
    } finally {
      setIsLoading(false)
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case "pending":
        return "bg-yellow-100 text-yellow-800"
      case "accepted":
        return "bg-blue-100 text-blue-800"
      case "completed":
        return "bg-green-100 text-green-800"
      case "rejected":
        return "bg-red-100 text-red-800"
      case "cancelled":
        return "bg-gray-100 text-gray-800"
      default:
        return "bg-gray-100 text-gray-800"
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <Link href="/" className="flex items-center">
              <h1 className="text-2xl font-bold text-blue-600">Assured Ride</h1>
              <span className="ml-2 text-sm text-gray-600">Wheelchair Accessible Transportation</span>
            </Link>
            <nav className="flex space-x-4">
              <Link href="/" className="text-gray-600 hover:text-blue-600">
                Book Ride
              </Link>
              <Link href="/driver/login" className="text-gray-600 hover:text-blue-600">
                Driver Login
              </Link>
              <Link href="/admin/login" className="text-gray-600 hover:text-blue-600">
                Admin
              </Link>
            </nav>
          </div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="text-center mb-12">
          <h2 className="text-4xl font-bold text-gray-900 mb-4">Check Your Ride Status</h2>
          <p className="text-xl text-gray-600">Enter your reference number to view your ride details and status</p>
        </div>

        <Card className="max-w-md mx-auto mb-8">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <SearchIcon className="h-5 w-5" />
              Search Ride
            </CardTitle>
            <CardDescription>Enter your reference number to check your ride status</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSearch} className="space-y-4">
              <div>
                <Label htmlFor="reference">Reference Number</Label>
                <Input
                  id="reference"
                  type="text"
                  required
                  value={referenceNumber}
                  onChange={(e) => setReferenceNumber(e.target.value)}
                  placeholder="AR-XXXXXXXXX"
                  className="uppercase"
                />
              </div>
              <Button type="submit" disabled={isLoading} className="w-full">
                {isLoading ? "Searching..." : "Check Status"}
              </Button>
            </form>

            {error && <div className="mt-4 p-4 bg-red-50 text-red-800 border border-red-200 rounded-md">{error}</div>}
          </CardContent>
        </Card>

        {rideData && (
          <Card className="max-w-2xl mx-auto">
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                <span>Ride Details</span>
                <Badge className={getStatusColor(rideData.status)}>
                  {rideData.status.charAt(0).toUpperCase() + rideData.status.slice(1)}
                </Badge>
              </CardTitle>
              <CardDescription>Reference: {rideData.reference_number}</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Passenger Information */}
              <div>
                <h3 className="text-lg font-semibold mb-3">Passenger Information</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="flex items-center gap-2">
                    <UserIcon className="h-4 w-4 text-gray-500" />
                    <span>{rideData.user_full_name}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <PhoneIcon className="h-4 w-4 text-gray-500" />
                    <span>{rideData.user_phone}</span>
                  </div>
                </div>
              </div>

              {/* Trip Information */}
              <div>
                <h3 className="text-lg font-semibold mb-3">Trip Information</h3>
                <div className="space-y-3">
                  <div className="flex items-start gap-2">
                    <MapPinIcon className="h-4 w-4 text-green-500 mt-1" />
                    <div>
                      <p className="font-medium">Pickup Location</p>
                      <p className="text-gray-600">{rideData.pickup_location}</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-2">
                    <MapPinIcon className="h-4 w-4 text-red-500 mt-1" />
                    <div>
                      <p className="font-medium">Drop-off Location</p>
                      <p className="text-gray-600">{rideData.dropoff_location}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <CalendarIcon className="h-4 w-4 text-blue-500" />
                    <div>
                      <p className="font-medium">Pickup Time</p>
                      <p className="text-gray-600">{new Date(rideData.pickup_time).toLocaleString()}</p>
                    </div>
                  </div>
                  {rideData.return_trip && rideData.return_time && (
                    <div className="flex items-center gap-2">
                      <CalendarIcon className="h-4 w-4 text-purple-500" />
                      <div>
                        <p className="font-medium">Return Time</p>
                        <p className="text-gray-600">{new Date(rideData.return_time).toLocaleString()}</p>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Driver Information */}
              {rideData.driver && (
                <div>
                  <h3 className="text-lg font-semibold mb-3">Assigned Driver</h3>
                  <div className="bg-gray-50 p-4 rounded-lg">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="flex items-center gap-2">
                        <UserIcon className="h-4 w-4 text-gray-500" />
                        <span className="font-medium">{rideData.driver.full_name}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <PhoneIcon className="h-4 w-4 text-gray-500" />
                        <span>{rideData.driver.phone}</span>
                      </div>
                      {rideData.vehicle && (
                        <div className="flex items-center gap-2 md:col-span-2">
                          <CarIcon className="h-4 w-4 text-gray-500" />
                          <span>
                            {rideData.vehicle.make} {rideData.vehicle.model} ({rideData.vehicle.year}) -{" "}
                            {rideData.vehicle.plate_number}
                          </span>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              )}

              {rideData.status === "pending" && (
                <div className="bg-yellow-50 border border-yellow-200 p-4 rounded-lg">
                  <p className="text-yellow-800">
                    Your ride is pending assignment. We'll notify you once a driver is assigned.
                  </p>
                </div>
              )}
            </CardContent>
          </Card>
        )}
      </main>
    </div>
  )
}
