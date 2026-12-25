import React, { useState, useEffect } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import PropertyMap from "../components/PropertyMap";
import ReviewList from "../components/ReviewList";

const loadRazorpayScript = () => new Promise(resolve => {
  if (window.Razorpay) {
    resolve(true);
    return;
  }

  const script = document.createElement("script");
  script.src = "https://checkout.razorpay.com/v1/checkout.js";
  script.onload = () => resolve(true);
  script.onerror = () => resolve(false);
  document.body.appendChild(script);
});

function BookProperty() {
  const [propertyId, setPropertyId] = useState("");
  const [checkInDate, setCheckInDate] = useState("");
  const [checkOutDate, setCheckDate] = useState("");
  const [roomSharing, setRoomSharing] = useState("double");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [unverifiedPayment, setUnverifiedPayment] = useState(null);
  const [demoMode, setDemoMode] = useState(null);
  const [paymentModeError, setPaymentModeError] = useState("");
  const [property, setProperty] = useState(null);
  const [user, setUser] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const id = urlParams.get('id') || window.location.pathname.split('/').pop();
    if (id && id !== 'book') {
      setPropertyId(id);
      fetchPropertyDetails(id);
    }
    
    // Get user info
    const userData = localStorage.getItem('user');
    if (userData) {
      setUser(JSON.parse(userData));
    }

    axios.get("https://hostel-pg-booking.onrender.com/api/payment/mode")
      .then(({ data }) => {
        if (typeof data.demoMode !== "boolean") {
          throw new Error("The payment mode response was invalid.");
        }
        setDemoMode(data.demoMode);
      })
      .catch(modeError => {
        console.error("Error checking payment mode:", modeError);
        setPaymentModeError("Unable to load payment options. Please refresh and try again.");
      });
  }, []);

  const fetchPropertyDetails = async (id) => {
    try {
      const response = await axios.get(`https://hostel-pg-booking.onrender.com/api/property/${id}`);
      setProperty(response.data);
    } catch (err) {
      console.error('Error fetching property details:', err);
    }
  };

  const verifyPayment = async (paymentResponse) => {
    setLoading(true);
    setError("");
    try {
      const response = await axios.post(
        "https://hostel-pg-booking.onrender.com/api/payment/verify",
        paymentResponse,
        { headers: { Authorization: `Bearer ${localStorage.getItem("token")}` } }
      );
      setUnverifiedPayment(null);
      navigate("/my-bookings", { state: { bookingId: response.data.booking.id } });
    } catch (verificationError) {
      setUnverifiedPayment(paymentResponse);
      setError(
        verificationError.response?.data?.msg ||
        "Payment completed, but booking confirmation could not be verified. Retry verification below."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleBooking = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      if (demoMode === null) {
        throw new Error("Payment options are still loading. Please try again.");
      }

      if (demoMode) {
        const { data } = await axios.post(
          "https://hostel-pg-booking.onrender.com/api/payment/demo",
          { propertyId, checkInDate, checkOutDate, roomSharing },
          { headers: { Authorization: `Bearer ${localStorage.getItem("token")}` } }
        );
        navigate("/my-bookings", { state: { bookingId: data.booking.id } });
        return;
      }

      const scriptLoaded = await loadRazorpayScript();
      if (!scriptLoaded) {
        throw new Error("Razorpay Checkout could not be loaded. Check your connection and try again.");
      }

      const { data: order } = await axios.post(
        "https://hostel-pg-booking.onrender.com/api/payment/create-order",
        {
          propertyId,
          checkInDate,
          checkOutDate,
          roomSharing,
        },
        {
          headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
        }
      );

      const checkout = new window.Razorpay({
        key: order.keyId,
        amount: order.amount,
        currency: order.currency,
        name: "PGStay",
        description: `One month rent - ${property.title}`,
        order_id: order.id,
        prefill: {
          name: user?.name || "",
          email: user?.email || "",
        },
        theme: { color: "#2563eb" },
        handler: paymentResponse => verifyPayment(paymentResponse),
        modal: {
          ondismiss: () => setLoading(false),
        },
      });

      checkout.on("payment.failed", paymentFailure => {
        setLoading(false);
        setError(paymentFailure.error?.description || "Payment failed. Please try again.");
      });
      checkout.open();
    } catch (bookingError) {
      setError(bookingError.response?.data?.msg || bookingError.message || "Booking could not be started.");
      setLoading(false);
    } finally {
      setLoading(false);
    }
  };

  const today = new Date().toISOString().split('T')[0];

  return (
    <div className="min-h-screen bg-gray-50 py-12">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">
            Book Your Stay
          </h1>
          <p className="text-xl text-gray-600">
            {demoMode
              ? "Demo mode is active. No actual payment will be taken."
              : "Pay one month of the listed rent securely with Razorpay Test Mode"}
          </p>
        </div>

        {/* Property Details Card */}
        {property && (
          <div className="bg-white rounded-xl shadow-lg p-6 mb-8">
            <div className="flex items-start justify-between mb-4">
              <div>
                <h2 className="text-2xl font-bold text-gray-900">{property.title}</h2>
                <div className="flex items-center text-gray-600 mt-2">
                  <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                  </svg>
                  {property.location}
                  {property.distanceFromCollege && (
                    <span className="ml-2 text-xs bg-blue-100 text-blue-800 px-2 py-1 rounded-full">
                      📍 {property.distanceFromCollege} km from college
                    </span>
                  )}
                </div>
              </div>
              <div className="text-right">
                <p className="text-sm text-gray-600">Monthly Rent</p>
                <p className="text-2xl font-bold text-blue-600">₹{property.price}</p>
                <div className="mt-2">
                  {property.availableRooms > 0 ? (
                    <span className="px-2 py-1 bg-green-100 text-green-800 text-xs font-semibold rounded-full">
                      {property.availableRooms} rooms available
                    </span>
                  ) : (
                    <span className="px-2 py-1 bg-red-100 text-red-800 text-xs font-semibold rounded-full">
                      Fully Booked
                    </span>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Property Location Map */}
        {property && property.latitude && property.longitude && (
          <div className="bg-white rounded-xl shadow-lg p-6 mb-8">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Property Location</h3>
            <PropertyMap
              properties={[property]}
              height="400px"
              center={{ lat: parseFloat(property.latitude), lng: parseFloat(property.longitude) }}
              zoom={15}
            />
          </div>
        )}

        {/* Booking Form */}
        <div className="bg-white rounded-xl shadow-lg p-8">
          {property && property.availableRooms <= 0 ? (
            <div className="text-center py-8">
              <div className="bg-red-50 border border-red-200 rounded-lg p-6">
                <svg className="w-12 h-12 text-red-500 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <h3 className="text-lg font-semibold text-red-900 mb-2">Property Fully Booked</h3>
                <p className="text-red-700">This property currently has no available rooms. Please check back later or contact the property owner.</p>
              </div>
            </div>
          ) : (
            <form onSubmit={handleBooking} className="space-y-6">
              {error && (
                <div className="bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded-lg">
                  {error}
                </div>
              )}
              {paymentModeError && (
                <div role="alert" className="bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded-lg">
                  {paymentModeError}
                </div>
              )}
              
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label htmlFor="checkInDate" className="block text-sm font-medium text-gray-700 mb-2">
                  Check-in Date
                </label>
                <input
                  id="checkInDate"
                  type="date"
                  value={checkInDate}
                  onChange={(e) => setCheckInDate(e.target.value)}
                  min={today}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  required
                />
              </div>

              <div>
                <label htmlFor="roomSharing" className="block text-sm font-medium text-gray-700 mb-2">
                  Room sharing
                </label>
                <select
                  id="roomSharing"
                  value={roomSharing}
                  onChange={(e) => setRoomSharing(e.target.value)}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  required
                >
                  <option value="single">Single occupancy</option>
                  <option value="double">Double sharing</option>
                  <option value="triple">Triple sharing</option>
                </select>
              </div>

              <div>
                <label htmlFor="checkOutDate" className="block text-sm font-medium text-gray-700 mb-2">
                  Check-out Date
                </label>
                <input
                  id="checkOutDate"
                  type="date"
                  value={checkOutDate}
                  onChange={(e) => setCheckDate(e.target.value)}
                  min={checkInDate || today}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  required
                />
              </div>
            </div>

            {/* Booking Summary */}
            {checkInDate && checkOutDate && property && (
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <h3 className="font-semibold text-blue-900 mb-2">Booking Summary</h3>
                <div className="space-y-1 text-sm text-blue-800">
                  <p>Property: {property.title}</p>
                  <p>Check-in: {new Date(checkInDate).toLocaleDateString()}</p>
                  <p>Check-out: {new Date(checkOutDate).toLocaleDateString()}</p>
                  <p>Room: {roomSharing} sharing</p>
                  <p className="font-semibold">
                    {demoMode ? "Amount simulated (one month):" : "Amount due now (one month):"} ₹{property.price}
                  </p>
                </div>
              </div>
            )}

            <div className="bg-gray-50 rounded-lg p-4">
              <h3 className="font-semibold text-gray-900 mb-2">Important Information</h3>
              <ul className="space-y-1 text-sm text-gray-600">
                <li className="flex items-start">
                  <svg className="w-4 h-4 mr-2 mt-0.5 text-green-500" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                  </svg>
                  Free cancellation up to 24 hours before check-in
                </li>
                <li className="flex items-start">
                  <svg className="w-4 h-4 mr-2 mt-0.5 text-green-500" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                  </svg>
                  Your booking will be pending owner approval after checkout
                </li>
                <li className="flex items-start">
                  <svg className="w-4 h-4 mr-2 mt-0.5 text-green-500" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                  </svg>
                  24/7 customer support available
                </li>
              </ul>
            </div>

            <div className="flex gap-4">
              <button
                type="button"
                onClick={() => navigate(-1)}
                className="flex-1 px-6 py-3 border border-gray-300 text-gray-700 rounded-lg font-medium hover:bg-gray-50 transition-colors duration-200"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={loading || !property || demoMode === null || Boolean(paymentModeError)}
                className="flex-1 bg-gradient-to-r from-blue-600 to-purple-600 text-white py-3 rounded-lg font-semibold hover:from-blue-700 hover:to-purple-700 transform hover:scale-[1.02] transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? (
                  <span className="flex items-center justify-center">
                    <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    Processing...
                  </span>
                ) : demoMode === null ? (
                  "Loading payment options..."
                ) : demoMode ? (
                  "Simulate Test Payment (Demo Mode)"
                ) : (
                  `Book Now — ₹${property?.price || ""}`
                )}
              </button>
            </div>
            {unverifiedPayment && (
              <button
                type="button"
                onClick={() => verifyPayment(unverifiedPayment)}
                disabled={loading}
                className="w-full mt-4 px-6 py-3 border border-blue-600 text-blue-700 rounded-lg font-semibold hover:bg-blue-50 disabled:opacity-50"
              >
                Retry payment verification
              </button>
            )}
          </form>
          )}
        </div>

        {/* Reviews Section */}
        {propertyId && (
          <div className="mt-8">
            <ReviewList 
              propertyId={propertyId} 
              isOwner={user?.role === 'owner' && property?.ownerId === user?.id}
            />
          </div>
        )}
      </div>
    </div>
  );
}

export default BookProperty;
