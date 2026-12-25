import React, { useEffect, useState } from "react";

export default function OwnerBookings() {
  const [bookings, setBookings] = useState([]);

  useEffect(() => {
    loadBookings();
  }, []);

  const loadBookings = async () => {
    const token = localStorage.getItem("token");

    const res = await fetch("https://hostel-pg-booking.onrender.com/api/booking/owner", {
      headers: { Authorization: `Bearer ${token}` }
    });

    const data = await res.json();
    setBookings(data);
  };

  const updateBooking = async (id, action) => {
    const token = localStorage.getItem("token");

    const res = await fetch(
      `https://hostel-pg-booking.onrender.com/api/booking/${action}/${id}`,
      {
        method: "PUT",
        headers: { Authorization: `Bearer ${token}` }
      }
    );

    const data = await res.json();
    alert(data.msg);
    loadBookings();
  };

  return (
    <div className="p-4 max-w-3xl mx-auto">
      <h1 className="text-2xl font-bold mb-4">Booking Requests</h1>

      {bookings.length === 0 ? (
        <p>No bookings yet.</p>
      ) : (
        bookings.map((b) => (
          <div
            key={b.id}
            className="border p-4 rounded shadow mb-4 bg-white"
          >
            <h2 className="font-bold text-lg">{b.property.title}</h2>
            <p>User: {b.user.name}</p>
            <p>Email: {b.user.email}</p>
            <p>Check-in: {b.checkInDate}</p>
            <p>Check-out: {b.checkOutDate}</p>
            <p>Status: <b>{b.status}</b></p>

            <div className="flex gap-3 mt-3">
              <button
                onClick={() => updateBooking(b.id, "approve")}
                className="bg-green-600 text-white px-4 py-2 rounded"
              >
                Approve
              </button>

              <button
                onClick={() => updateBooking(b.id, "reject")}
                className="bg-red-600 text-white px-4 py-2 rounded"
              >
                Reject
              </button>
            </div>
          </div>
        ))
      )}
    </div>
  );
}
