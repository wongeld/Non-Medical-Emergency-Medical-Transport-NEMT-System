"use client"

import type React from "react"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Checkbox } from "@/components/ui/checkbox"
import { UserIcon, CarIcon, ImageIcon, XIcon } from "lucide-react"

interface AddDriverModalProps {
  isOpen: boolean
  onClose: () => void
  onSuccess: () => void
}

export function AddDriverModal({ isOpen, onClose, onSuccess }: AddDriverModalProps) {
  const [formData, setFormData] = useState({
    full_name: "",
    email: "",
    phone: "",
    license_number: "",
    address: "",
    vehicle_make: "",
    vehicle_model: "",
    vehicle_year: "",
    vehicle_plate: "",
    wheelchair_accessible: true,
  })
  const [driverImage, setDriverImage] = useState<File | null>(null)
  const [vehicleImage, setVehicleImage] = useState<File | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState("")

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSubmitting(true)
    setError("")

    try {
      const formDataToSend = new FormData()

      // Add all form fields
      Object.entries(formData).forEach(([key, value]) => {
        formDataToSend.append(key, value.toString())
      })

      // Add images if selected
      if (driverImage) {
        formDataToSend.append("driver_image", driverImage)
      }
      if (vehicleImage) {
        formDataToSend.append("vehicle_image", vehicleImage)
      }

      const token = localStorage.getItem("adminToken")
      const response = await fetch("/api/admin/drivers/add", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
        },
        body: formDataToSend,
      })

      const result = await response.json()

      if (response.ok) {
        onSuccess()
        onClose()
        // Reset form
        setFormData({
          full_name: "",
          email: "",
          phone: "",
          license_number: "",
          address: "",
          vehicle_make: "",
          vehicle_model: "",
          vehicle_year: "",
          vehicle_plate: "",
          wheelchair_accessible: true,
        })
        setDriverImage(null)
        setVehicleImage(null)
      } else {
        setError(result.error || "Failed to add driver")
      }
    } catch (error) {
      setError("An error occurred. Please try again.")
    } finally {
      setIsSubmitting(false)
    }
  }

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-lg max-w-4xl w-full max-h-[90vh] overflow-y-auto">
        <Card className="border-0">
          <CardHeader className="border-b">
            <div className="flex justify-between items-center">
              <CardTitle className="flex items-center gap-2">
                <UserIcon className="h-5 w-5" />
                Add New Driver
              </CardTitle>
              <Button variant="ghost" size="sm" onClick={onClose}>
                <XIcon className="h-4 w-4" />
              </Button>
            </div>
            <CardDescription>Register a new driver with their vehicle information</CardDescription>
          </CardHeader>
          <CardContent className="p-6">
            <form onSubmit={handleSubmit} className="space-y-8">
              {/* Driver Information */}
              <div className="space-y-4">
                <h3 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
                  <UserIcon className="h-5 w-5" />
                  Driver Information
                </h3>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="full_name">Full Name *</Label>
                    <Input
                      id="full_name"
                      type="text"
                      required
                      value={formData.full_name}
                      onChange={(e) => setFormData({ ...formData, full_name: e.target.value })}
                      placeholder="Enter driver's full name"
                    />
                  </div>

                  <div>
                    <Label htmlFor="email">Email Address *</Label>
                    <Input
                      id="email"
                      type="email"
                      required
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      placeholder="Enter email address"
                    />
                  </div>

                  <div>
                    <Label htmlFor="phone">Phone Number *</Label>
                    <Input
                      id="phone"
                      type="tel"
                      required
                      value={formData.phone}
                      onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                      placeholder="Enter phone number"
                    />
                  </div>

                  <div>
                    <Label htmlFor="license_number">License Number *</Label>
                    <Input
                      id="license_number"
                      type="text"
                      required
                      value={formData.license_number}
                      onChange={(e) => setFormData({ ...formData, license_number: e.target.value })}
                      placeholder="Enter license number"
                    />
                  </div>
                </div>

                <div>
                  <Label htmlFor="address">Address</Label>
                  <Textarea
                    id="address"
                    value={formData.address}
                    onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                    placeholder="Enter driver's address"
                    rows={2}
                  />
                </div>

                <div>
                  <Label htmlFor="driver_image" className="flex items-center gap-2">
                    <ImageIcon className="h-4 w-4" />
                    Driver Photo
                  </Label>
                  <Input
                    id="driver_image"
                    type="file"
                    accept="image/*"
                    onChange={(e) => setDriverImage(e.target.files?.[0] || null)}
                    className="file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
                  />
                  {driverImage && <p className="text-sm text-gray-600 mt-1">Selected: {driverImage.name}</p>}
                </div>
              </div>

              {/* Vehicle Information */}
              <div className="space-y-4">
                <h3 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
                  <CarIcon className="h-5 w-5" />
                  Vehicle Information
                </h3>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="vehicle_make">Vehicle Make *</Label>
                    <Input
                      id="vehicle_make"
                      type="text"
                      required
                      value={formData.vehicle_make}
                      onChange={(e) => setFormData({ ...formData, vehicle_make: e.target.value })}
                      placeholder="e.g., Ford, Toyota, Honda"
                    />
                  </div>

                  <div>
                    <Label htmlFor="vehicle_model">Vehicle Model *</Label>
                    <Input
                      id="vehicle_model"
                      type="text"
                      required
                      value={formData.vehicle_model}
                      onChange={(e) => setFormData({ ...formData, vehicle_model: e.target.value })}
                      placeholder="e.g., Transit, Sienna, Odyssey"
                    />
                  </div>

                  <div>
                    <Label htmlFor="vehicle_year">Year *</Label>
                    <Input
                      id="vehicle_year"
                      type="number"
                      required
                      min="2000"
                      max={new Date().getFullYear() + 1}
                      value={formData.vehicle_year}
                      onChange={(e) => setFormData({ ...formData, vehicle_year: e.target.value })}
                      placeholder="e.g., 2022"
                    />
                  </div>

                  <div>
                    <Label htmlFor="vehicle_plate">License Plate *</Label>
                    <Input
                      id="vehicle_plate"
                      type="text"
                      required
                      value={formData.vehicle_plate}
                      onChange={(e) => setFormData({ ...formData, vehicle_plate: e.target.value.toUpperCase() })}
                      placeholder="e.g., ABC-1234"
                    />
                  </div>
                </div>

                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="wheelchair_accessible"
                    checked={formData.wheelchair_accessible}
                    onCheckedChange={(checked) =>
                      setFormData({ ...formData, wheelchair_accessible: checked as boolean })
                    }
                  />
                  <Label htmlFor="wheelchair_accessible">Vehicle is wheelchair accessible</Label>
                </div>

                <div>
                  <Label htmlFor="vehicle_image" className="flex items-center gap-2">
                    <ImageIcon className="h-4 w-4" />
                    Vehicle Photo
                  </Label>
                  <Input
                    id="vehicle_image"
                    type="file"
                    accept="image/*"
                    onChange={(e) => setVehicleImage(e.target.files?.[0] || null)}
                    className="file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
                  />
                  {vehicleImage && <p className="text-sm text-gray-600 mt-1">Selected: {vehicleImage.name}</p>}
                </div>
              </div>

              <div className="flex gap-4 pt-4">
                <Button type="button" variant="outline" onClick={onClose} className="flex-1">
                  Cancel
                </Button>
                <Button type="submit" disabled={isSubmitting} className="flex-1">
                  {isSubmitting ? "Adding Driver..." : "Add Driver"}
                </Button>
              </div>

              {error && <div className="p-4 bg-red-50 text-red-800 border border-red-200 rounded-md">{error}</div>}
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
