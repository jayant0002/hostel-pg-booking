import { useEffect, useState } from "react";
import API from "../services/api";

export default function OwnerBookings() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchBookings = async () => {
      try {
        const { data } = await API.get("/booking/owner");
        if (!Array.isArray(data)) {
          throw new Error("The bookings response was invalid.");
        }
        setBookings(data);
      } catch (requestError) {
        setError(requestError.response?.data?.msg || requestError.message || "Unable to load bookings.");
      } finally {
        setLoading(false);
      }
    };

    fetchBookings();
  }, []);

  const updateBooking = async (bookingId, action) => {
    setUpdatingId(bookingId);
    setError("");

    try {
      const { data } = await API.put(`/booking/${action}/${bookingId}`);
      setBookings(currentBookings => currentBookings.map(booking =>
        booking.id === bookingId ? { ...booking, ...data.booking } : booking
      ));
    } catch (requestError) {
      setError(requestError.response?.data?.msg || "Unable to update this booking.");
    } finally {
      setUpdatingId(null);
    }
  };

  const statusColor = {
    pending: "bg-yellow-100 text-yellow-800",
    confirmed: "bg-green-100 text-green-800",
    approved: "bg-green-100 text-green-800",
    rejected: "bg-red-100 text-red-800",
  };

  return (
    <div className="min-h-screen bg-gray-50 px-4 py-8 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-6xl">
        <h1 className="mb-6 text-3xl font-bold text-gray-900">Bookings For Your Properties</h1>

        {error && (
          <div role="alert" className="mb-6 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-red-700">
            {error}
          </div>
        )}

        {loading ? (
          <p className="py-8 text-center text-gray-600">Loading bookings...</p>
        ) : bookings.length === 0 ? (
          <div className="rounded-xl bg-white p-10 text-center text-gray-600 shadow-sm">
            No bookings have been made for your properties yet.
          </div>
        ) : (
          <div className="space-y-4">
            {bookings.map(booking => (
              <article key={booking.id} className="rounded-xl bg-white p-6 shadow-sm">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                  <div>
                    <h2 className="text-lg font-semibold text-gray-900">
                      {booking.property?.title || "Property"}
                    </h2>
                    <p className="text-gray-700">
                      Requested by {booking.user?.name || "Guest"}
                      {booking.user?.email ? ` (${booking.user.email})` : ""}
                    </p>
                    <p className="mt-1 text-sm text-gray-600">
                      {new Date(booking.checkInDate).toLocaleDateString()} – {new Date(booking.checkOutDate).toLocaleDateString()}
                      {booking.roomSharing ? ` · ${booking.roomSharing} sharing` : ""}
                    </p>
                    {booking.amount != null && booking.currency && (
                      <p className="mt-1 text-sm text-gray-600">
                        {booking.paymentStatus === "demo" ? "Demo payment: " : "Paid: "}
                        ₹{(booking.amount / 100).toLocaleString("en-IN")} {booking.currency}
                      </p>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-3">
                    <span className={`rounded-full px-3 py-1 text-sm font-semibold ${statusColor[booking.status] || "bg-gray-100 text-gray-800"}`}>
                      {booking.status}
                    </span>
                    {booking.status === "pending" && (
                      <>
                        <button
                          type="button"
                          onClick={() => updateBooking(booking.id, "approve")}
                          disabled={updatingId !== null}
                          className="rounded-lg bg-green-600 px-4 py-2 font-medium text-white hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          {updatingId === booking.id ? "Saving..." : "Approve"}
                        </button>
                        <button
                          type="button"
                          onClick={() => updateBooking(booking.id, "reject")}
                          disabled={updatingId !== null}
                          className="rounded-lg bg-red-600 px-4 py-2 font-medium text-white hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          Reject
                        </button>
                      </>
                    )}
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
