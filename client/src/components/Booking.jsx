import React, { useState } from "react";

export default function BookNow({ propertyId }) {
  const [checkInDate, setCheckInDate] = useState("");
  const [checkOutDate, setCheckOutDate] = useState("");

  const handleBooking = async () => {
    const token = localStorage.getItem("token");
    if (!token) return alert("Please login first!");

    const res = await fetch("https://hostel-pg-booking.onrender.com/api/booking/create", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`
      },
      body: JSON.stringify({
        propertyId,
        checkInDate,
        checkOutDate
      })
    });

    const data = await res.json();
    if (res.ok) alert("Booking request sent!");
    else alert(data.msg);
  };

  return (
    <div className="p-4 bg-white shadow-md rounded-lg w-full max-w-md mx-auto">
      <h2 className="text-xl font-bold mb-4 text-center">Book This Property</h2>

      <input
        type="date"
        className="border p-2 w-full mb-3"
        onChange={(e) => setCheckInDate(e.target.value)}
      />

      <input
        type="date"
        className="border p-2 w-full mb-3"
        onChange={(e) => setCheckOutDate(e.target.value)}
      />

      <button
        onClick={handleBooking}
        className="bg-green-600 text-white px-4 py-2 w-full rounded"
      >
        Book Now
      </button>
    </div>
  );
}
