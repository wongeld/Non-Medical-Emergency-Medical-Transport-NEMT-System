"use client";

import type React from "react";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import {
  CalendarIcon,
  MapPinIcon,
  PhoneIcon,
  UserIcon,
  MailIcon,
  CheckCircleIcon,
  ShieldCheckIcon,
  ClockIcon,
  StarIcon,
  ArrowRightIcon,
  HeartIcon,
  AccessibilityIcon,
} from "lucide-react";
import Link from "next/link";

export default function HomePage() {
  const [showBookingForm, setShowBookingForm] = useState(false);
  const [formData, setFormData] = useState({
    user_full_name: "",
    user_email: "",
    user_phone: "",
    pickup_location: "",
    dropoff_location: "",
    pickup_time: "",
    return_trip: false,
    return_time: "",
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [message, setMessage] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setMessage("");

    try {
      const response = await fetch("/api/rides/book", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      const result = await response.json();

      if (response.ok) {
        setMessage(
          `Booking successful! Your reference number is: ${result.referenceNumber}. Check your email for confirmation.`
        );
        setFormData({
          user_full_name: "",
          user_email: "",
          user_phone: "",
          pickup_location: "",
          dropoff_location: "",
          pickup_time: "",
          return_trip: false,
          return_time: "",
        });
      } else {
        setMessage(result.error || "Booking failed. Please try again.");
      }
    } catch (error) {
      setMessage("An error occurred. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const features = [
    {
      icon: AccessibilityIcon,
      title: "Wheelchair Accessible",
      description:
        "All our vehicles are fully equipped with wheelchair accessibility features",
    },
    {
      icon: ShieldCheckIcon,
      title: "Licensed & Insured",
      description:
        "Professional drivers with proper licensing and comprehensive insurance coverage",
    },
    {
      icon: ClockIcon,
      title: "Reliable Scheduling",
      description:
        "We work with your schedule to provide timely transportation",
    },
    {
      icon: HeartIcon,
      title: "Compassionate Care",
      description:
        "Our drivers are trained to provide caring and respectful assistance",
    },
  ];

  const testimonials = [
    {
      name: "Sarah Johnson",
      rating: 5,
      comment:
        "Assured Ride has been a lifesaver for my medical appointments. The drivers are always professional and caring.",
    },
    {
      name: "Michael Chen",
      rating: 5,
      comment:
        "Reliable, safe, and accessible. I can always count on Assured Ride for my transportation needs.",
    },
    {
      name: "Emma Davis",
      rating: 5,
      comment:
        "The booking process is so easy, and the drivers are wonderful. Highly recommended!",
    },
  ];

  const operatingHours = [
    { day: "Monday - Friday", hours: "7:00 AM - 7:00 PM" },
    { day: "Saturday", hours: "8:00 AM - 5:00 PM" },
    { day: "Sunday", hours: "Closed" },
  ];

  return (
    <div className="min-h-screen bg-white">
      {/* Header */}
      <header className="bg-white shadow-sm border-b sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center">
              <div className="flex items-center space-x-2">
                <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
                  <AccessibilityIcon className="h-5 w-5 text-white" />
                </div>
                <h1 className="text-2xl font-bold text-blue-600">
                  Assured Ride
                </h1>
              </div>
              <span className="ml-3 text-sm text-gray-600 hidden sm:block">
                Wheelchair Accessible Transportation
              </span>
            </div>
            <nav className="flex space-x-6">
              <Link
                href="/status"
                className="text-gray-600 hover:text-blue-600 transition-colors"
              >
                Check Status
              </Link>
              <Link
                href="/driver/login"
                className="text-gray-600 hover:text-blue-600 transition-colors"
              >
                Driver Login
              </Link>
              <Link
                href="/admin/login"
                className="text-gray-600 hover:text-blue-600 transition-colors"
              >
                Admin
              </Link>
            </nav>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 py-20 lg:py-32">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div className="space-y-8">
              <div className="space-y-4">
                <h1 className="text-4xl lg:text-6xl font-bold text-gray-900 leading-tight">
                  Safe & Accessible
                  <span className="text-blue-600 block">Transportation</span>
                </h1>
                <p className="text-xl text-gray-600 leading-relaxed">
                  Professional wheelchair-accessible rides for medical
                  appointments and daily needs. Your independence is our
                  priority.
                </p>
              </div>

              <div className="flex flex-col sm:flex-row gap-4">
                <Button
                  size="lg"
                  className="bg-blue-600 hover:bg-blue-700 text-white px-8 py-4 text-lg"
                  onClick={() => setShowBookingForm(true)}
                >
                  Book Your Ride
                  <ArrowRightIcon className="ml-2 h-5 w-5" />
                </Button>
                <Button
                  variant="outline"
                  size="lg"
                  className="border-blue-600 text-blue-600 hover:bg-blue-50 px-8 py-4 text-lg"
                  asChild
                >
                  <Link href="/status">Check Ride Status</Link>
                </Button>
              </div>

              <div className="flex items-center space-x-8 pt-4">
                <div className="flex items-center space-x-2">
                  <CheckCircleIcon className="h-5 w-5 text-green-600" />
                  <span className="text-sm text-gray-600">
                    Licensed & Insured
                  </span>
                </div>
                <div className="flex items-center space-x-2">
                  <CheckCircleIcon className="h-5 w-5 text-green-600" />
                  <span className="text-sm text-gray-600">
                    Wheelchair Accessible
                  </span>
                </div>
                <div className="flex items-center space-x-2">
                  <CheckCircleIcon className="h-5 w-5 text-green-600" />
                  <span className="text-sm text-gray-600">Advance Booking</span>
                </div>
              </div>
            </div>

            <div className="relative">
              <div className="bg-white rounded-2xl shadow-2xl p-8 transform rotate-2 hover:rotate-0 transition-transform duration-300">
                <div className="space-y-6">
                  <div className="flex items-center space-x-4">
                    <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
                      <AccessibilityIcon className="h-6 w-6 text-blue-600" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-gray-900">
                        Wheelchair Accessible
                      </h3>
                      <p className="text-sm text-gray-600">
                        Fully equipped vehicles
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-4">
                    <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center">
                      <ShieldCheckIcon className="h-6 w-6 text-green-600" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-gray-900">
                        Professional Drivers
                      </h3>
                      <p className="text-sm text-gray-600">
                        Licensed & background checked
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-4">
                    <div className="w-12 h-12 bg-purple-100 rounded-full flex items-center justify-center">
                      <ClockIcon className="h-6 w-6 text-purple-600" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-gray-900">
                        On-Time Service
                      </h3>
                      <p className="text-sm text-gray-600">
                        Reliable scheduling
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl lg:text-4xl font-bold text-gray-900 mb-4">
              Why Choose Assured Ride?
            </h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              We provide safe, reliable, and accessible transportation that
              gives you the freedom to live independently.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {features.map((feature, index) => (
              <div key={index} className="text-center group">
                <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4 group-hover:bg-blue-600 transition-colors duration-300">
                  <feature.icon className="h-8 w-8 text-blue-600 group-hover:text-white transition-colors duration-300" />
                </div>
                <h3 className="text-xl font-semibold text-gray-900 mb-2">
                  {feature.title}
                </h3>
                <p className="text-gray-600">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Operating Hours Section */}
      <section className="py-12 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-white rounded-lg shadow-md p-8 max-w-2xl mx-auto">
            <h2 className="text-2xl font-bold text-gray-900 mb-6 text-center">
              Our Operating Hours
            </h2>
            <div className="space-y-4">
              {operatingHours.map((item, index) => (
                <div
                  key={index}
                  className="flex justify-between items-center border-b pb-2"
                >
                  <span className="font-medium text-gray-700">{item.day}</span>
                  <span className="text-gray-600">{item.hours}</span>
                </div>
              ))}
            </div>
            <p className="mt-6 text-gray-600 text-center">
              Please book at least 24 hours in advance to ensure availability.
            </p>
          </div>
        </div>
      </section>

      {/* Testimonials Section */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl lg:text-4xl font-bold text-gray-900 mb-4">
              What Our Customers Say
            </h2>
            <p className="text-xl text-gray-600">
              Real stories from people who trust Assured Ride for their
              transportation needs.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {testimonials.map((testimonial, index) => (
              <Card
                key={index}
                className="bg-white border border-gray-200 shadow-sm hover:shadow-md transition-shadow duration-300"
              >
                <CardContent className="p-6">
                  <div className="flex items-center mb-4">
                    {[...Array(testimonial.rating)].map((_, i) => (
                      <StarIcon
                        key={i}
                        className="h-5 w-5 text-yellow-400 fill-current"
                      />
                    ))}
                  </div>
                  <p className="text-gray-600 mb-4 italic">
                    "{testimonial.comment}"
                  </p>
                  <p className="font-semibold text-gray-900">
                    - {testimonial.name}
                  </p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-blue-600">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl lg:text-4xl font-bold text-white mb-4">
            Ready to Book Your Ride?
          </h2>
          <p className="text-xl text-blue-100 mb-8 max-w-2xl mx-auto">
            Experience the freedom of reliable, accessible transportation. Book
            your ride today and see why so many trust Assured Ride.
          </p>
          <Button
            size="lg"
            className="bg-white text-blue-600 hover:bg-gray-100 px-8 py-4 text-lg font-semibold"
            onClick={() => setShowBookingForm(true)}
          >
            Book Your Ride Now
            <ArrowRightIcon className="ml-2 h-5 w-5" />
          </Button>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div className="col-span-1 md:col-span-2">
              <div className="flex items-center space-x-2 mb-4">
                <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
                  <AccessibilityIcon className="h-5 w-5 text-white" />
                </div>
                <h3 className="text-xl font-bold">Assured Ride</h3>
              </div>
              <p className="text-gray-400 mb-4">
                Providing safe, reliable, and accessible transportation for
                everyone. Your independence is our mission.
              </p>
              <p className="text-gray-400">
                Licensed • Insured • Wheelchair Accessible
              </p>
            </div>

            <div>
              <h4 className="font-semibold mb-4">Quick Links</h4>
              <ul className="space-y-2 text-gray-400">
                <li>
                  <Link
                    href="/status"
                    className="hover:text-white transition-colors"
                  >
                    Check Status
                  </Link>
                </li>
                <li>
                  <Link
                    href="/driver/login"
                    className="hover:text-white transition-colors"
                  >
                    Driver Portal
                  </Link>
                </li>
                <li>
                  <Link
                    href="/admin/login"
                    className="hover:text-white transition-colors"
                  >
                    Admin Portal
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h4 className="font-semibold mb-4">Contact</h4>
              <ul className="space-y-2 text-gray-400">
                <li>Phone: (555) 123-4567</li>
                <li>Email: info@assuredride.com</li>
                <li>Hours: Mon-Fri 7am-7pm</li>
              </ul>
            </div>
          </div>

          <div className="border-t border-gray-800 mt-8 pt-8 text-center text-gray-400">
            <p>
              &copy; 2024 Assured Ride. All rights reserved. | Privacy Policy |
              Terms of Service
            </p>
          </div>
        </div>
      </footer>

      {/* Booking Modal */}
      {showBookingForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <Card className="border-0">
              <CardHeader className="border-b">
                <div className="flex justify-between items-center">
                  <CardTitle className="flex items-center gap-2">
                    <CalendarIcon className="h-5 w-5" />
                    Book a Ride
                  </CardTitle>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => {
                      setShowBookingForm(false);
                      setMessage("");
                    }}
                  >
                    ✕
                  </Button>
                </div>
                <CardDescription>
                  Fill out the form below to book your wheelchair accessible
                  ride. Please book at least 24 hours in advance.
                </CardDescription>
              </CardHeader>
              <CardContent className="p-6">
                <form onSubmit={handleSubmit} className="space-y-6">
                  {/* Personal Information */}
                  <div className="space-y-4">
                    <h3 className="text-lg font-semibold text-gray-900">
                      Personal Information
                    </h3>

                    <div>
                      <Label
                        htmlFor="user_full_name"
                        className="flex items-center gap-2"
                      >
                        <UserIcon className="h-4 w-4" />
                        Full Name
                      </Label>
                      <Input
                        id="user_full_name"
                        type="text"
                        required
                        value={formData.user_full_name}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            user_full_name: e.target.value,
                          })
                        }
                        placeholder="Enter your full name"
                      />
                    </div>

                    <div>
                      <Label
                        htmlFor="user_email"
                        className="flex items-center gap-2"
                      >
                        <MailIcon className="h-4 w-4" />
                        Email Address
                      </Label>
                      <Input
                        id="user_email"
                        type="email"
                        required
                        value={formData.user_email}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            user_email: e.target.value,
                          })
                        }
                        placeholder="Enter your email address"
                      />
                    </div>

                    <div>
                      <Label
                        htmlFor="user_phone"
                        className="flex items-center gap-2"
                      >
                        <PhoneIcon className="h-4 w-4" />
                        Phone Number
                      </Label>
                      <Input
                        id="user_phone"
                        type="tel"
                        required
                        value={formData.user_phone}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            user_phone: e.target.value,
                          })
                        }
                        placeholder="Enter your phone number"
                      />
                    </div>
                  </div>

                  {/* Ride Details */}
                  <div className="space-y-4">
                    <h3 className="text-lg font-semibold text-gray-900">
                      Ride Details
                    </h3>

                    <div>
                      <Label
                        htmlFor="pickup_location"
                        className="flex items-center gap-2"
                      >
                        <MapPinIcon className="h-4 w-4" />
                        Pickup Location
                      </Label>
                      <Textarea
                        id="pickup_location"
                        required
                        value={formData.pickup_location}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            pickup_location: e.target.value,
                          })
                        }
                        placeholder="Enter pickup address with any special instructions"
                        rows={2}
                      />
                    </div>

                    <div>
                      <Label
                        htmlFor="dropoff_location"
                        className="flex items-center gap-2"
                      >
                        <MapPinIcon className="h-4 w-4" />
                        Drop-off Location
                      </Label>
                      <Textarea
                        id="dropoff_location"
                        required
                        value={formData.dropoff_location}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            dropoff_location: e.target.value,
                          })
                        }
                        placeholder="Enter drop-off address"
                        rows={2}
                      />
                    </div>

                    <div>
                      <Label
                        htmlFor="pickup_time"
                        className="flex items-center gap-2"
                      >
                        <CalendarIcon className="h-4 w-4" />
                        Pickup Date & Time
                      </Label>
                      <Input
                        id="pickup_time"
                        type="datetime-local"
                        required
                        value={formData.pickup_time}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            pickup_time: e.target.value,
                          })
                        }
                        min={new Date().toISOString().slice(0, 16)}
                      />
                    </div>

                    <div className="flex items-center space-x-2">
                      <Checkbox
                        id="return_trip"
                        checked={formData.return_trip}
                        onCheckedChange={(checked) =>
                          setFormData({
                            ...formData,
                            return_trip: checked as boolean,
                          })
                        }
                      />
                      <Label htmlFor="return_trip">This is a round trip</Label>
                    </div>

                    {formData.return_trip && (
                      <div>
                        <Label
                          htmlFor="return_time"
                          className="flex items-center gap-2"
                        >
                          <CalendarIcon className="h-4 w-4" />
                          Return Date & Time
                        </Label>
                        <Input
                          id="return_time"
                          type="datetime-local"
                          required={formData.return_trip}
                          value={formData.return_time}
                          onChange={(e) =>
                            setFormData({
                              ...formData,
                              return_time: e.target.value,
                            })
                          }
                          min={formData.pickup_time}
                        />
                      </div>
                    )}
                  </div>

                  <div className="flex gap-4">
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => setShowBookingForm(false)}
                      className="flex-1"
                    >
                      Cancel
                    </Button>
                    <Button
                      type="submit"
                      disabled={isSubmitting}
                      className="flex-1"
                    >
                      {isSubmitting ? "Booking..." : "Book Ride"}
                    </Button>
                  </div>

                  {message && (
                    <div
                      className={`p-4 rounded-md ${
                        message.includes("successful")
                          ? "bg-green-50 text-green-800 border border-green-200"
                          : "bg-red-50 text-red-800 border border-red-200"
                      }`}
                    >
                      <div className="flex justify-between items-start">
                        <div className="flex-1">{message}</div>
                        {message.includes("successful") && (
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => {
                              setShowBookingForm(false);
                              setMessage("");
                            }}
                            className="ml-2 text-green-600 hover:text-green-800"
                          >
                            ✕
                          </Button>
                        )}
                      </div>
                      {message.includes("successful") && (
                        <div className="mt-3 flex gap-2">
                          <Button
                            size="sm"
                            onClick={() => {
                              setShowBookingForm(false);
                              setMessage("");
                            }}
                            className="bg-green-600 hover:bg-green-700"
                          >
                            Close
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => {
                              setFormData({
                                user_full_name: "",
                                user_email: "",
                                user_phone: "",
                                pickup_location: "",
                                dropoff_location: "",
                                pickup_time: "",
                                return_trip: false,
                                return_time: "",
                              });
                              setMessage("");
                            }}
                          >
                            Book Another Ride
                          </Button>
                        </div>
                      )}
                    </div>
                  )}
                </form>
              </CardContent>
            </Card>
          </div>
        </div>
      )}
    </div>
  );
}
