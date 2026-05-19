"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { db } from "../lib/firebase";
import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  query,
  updateDoc,
} from "firebase/firestore";

type Booking = {
  id: string;
  name: string;
  phone: string;
  email?: string;
  service: string;
  date: string;
  time: string;
  message?: string;
  status?: string;
};

const allSlots = [
  "10:00 AM",
  "10:30 AM",
  "11:00 AM",
  "11:30 AM",
  "12:00 PM",
  "12:30 PM",
  "1:00 PM",
  "1:30 PM",
  "2:00 PM",
  "2:30 PM",
  "3:00 PM",
  "3:30 PM",
  "4:00 PM",
  "4:30 PM",
];

export default function AdminPage() {
  const router = useRouter();

  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterDate, setFilterDate] = useState("");

  const [editingId, setEditingId] = useState("");
  const [newDate, setNewDate] = useState("");
  const [newTime, setNewTime] = useState("");

  const loadBookings = async () => {
    setLoading(true);

    const q = query(collection(db, "bookings"));
    const snapshot = await getDocs(q);

    const data = snapshot.docs.map((docItem) => ({
      id: docItem.id,
      ...docItem.data(),
    })) as Booking[];

    data.sort((a, b) => {
      return (
        new Date(`${a.date} ${a.time}`).getTime() -
        new Date(`${b.date} ${b.time}`).getTime()
      );
    });

    setBookings(data);
    setLoading(false);
  };

  useEffect(() => {
    const isAdmin = localStorage.getItem("isAdmin");

    if (!isAdmin) {
      router.push("/admin/login");
      return;
    }

    loadBookings();
  }, [router]);

  const sendBookingEmail = async (booking: Booking, status: string) => {
    await fetch("/api/send-booking-email", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        name: booking.name,
        phone: booking.phone,
        email: booking.email,
        service: booking.service,
        date: booking.date,
        time: booking.time,
        message: booking.message,
        status,
      }),
    });
  };

  const updateStatus = async (booking: Booking, status: string) => {
    await updateDoc(doc(db, "bookings", booking.id), {
      status,
    });

    await sendBookingEmail(booking, status);
    loadBookings();
  };

  const deleteBooking = async (id: string) => {
    const confirmDelete = confirm(
      "Are you sure you want to delete this booking?"
    );

    if (!confirmDelete) return;

    await deleteDoc(doc(db, "bookings", id));
    loadBookings();
  };

  const startReschedule = (booking: Booking) => {
    setEditingId(booking.id);
    setNewDate(booking.date);
    setNewTime(booking.time);
  };

  const cancelReschedule = () => {
    setEditingId("");
    setNewDate("");
    setNewTime("");
  };

  const saveReschedule = async (booking: Booking) => {
    if (!newDate || !newTime) {
      alert("Please select new date and time");
      return;
    }

    const conflict = bookings.find(
      (b) =>
        b.id !== booking.id &&
        b.date === newDate &&
        b.time === newTime &&
        b.status !== "cancelled"
    );

    if (conflict) {
      alert("This time slot is already booked. Please choose another time.");
      return;
    }

    await updateDoc(doc(db, "bookings", booking.id), {
      date: newDate,
      time: newTime,
      status: "rescheduled",
    });

    await sendBookingEmail(
      {
        ...booking,
        date: newDate,
        time: newTime,
        status: "rescheduled",
      },
      "rescheduled"
    );

    alert("Booking rescheduled successfully");

    setEditingId("");
    setNewDate("");
    setNewTime("");

    loadBookings();
  };

  const logout = () => {
    localStorage.removeItem("isAdmin");
    router.push("/admin/login");
  };

  const filteredBookings = filterDate
    ? bookings.filter((booking) => booking.date === filterDate)
    : bookings;

  return (
    <main className="min-h-screen bg-gray-100 p-6">
      <div className="max-w-7xl mx-auto bg-white rounded-2xl shadow p-6">
        <div className="flex flex-wrap justify-between items-center gap-4 mb-6">
          <div>
            <h1 className="text-3xl font-bold">Admin Dashboard</h1>
            <p className="text-gray-600">Sarita’s Hair Salon bookings</p>
          </div>

          <button
            onClick={logout}
            className="bg-red-600 text-white px-4 py-2 rounded"
          >
            Logout
          </button>
        </div>

        <div className="mb-6 flex flex-wrap gap-4 items-center">
          <input
            type="date"
            value={filterDate}
            onChange={(e) => setFilterDate(e.target.value)}
            className="border p-3 rounded-lg"
          />

          <button
            onClick={() => setFilterDate("")}
            className="bg-black text-white px-4 py-3 rounded-lg"
          >
            Clear Filter
          </button>

          <button
            onClick={loadBookings}
            className="bg-blue-600 text-white px-4 py-3 rounded-lg"
          >
            Refresh
          </button>

          <p className="font-semibold">
            Total Bookings: {filteredBookings.length}
          </p>
        </div>

        {loading ? (
          <p>Loading bookings...</p>
        ) : filteredBookings.length === 0 ? (
          <p>No bookings found.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full border text-left text-sm">
              <thead className="bg-black text-white">
                <tr>
                  <th className="p-3">Date</th>
                  <th className="p-3">Time</th>
                  <th className="p-3">Name</th>
                  <th className="p-3">Phone</th>
                  <th className="p-3">Email</th>
                  <th className="p-3">Service</th>
                  <th className="p-3">Message</th>
                  <th className="p-3">Status</th>
                  <th className="p-3">Actions</th>
                </tr>
              </thead>

              <tbody>
                {filteredBookings.map((booking) => (
                  <tr key={booking.id} className="border-b align-top">
                    <td className="p-3">
                      {editingId === booking.id ? (
                        <input
                          type="date"
                          value={newDate}
                          onChange={(e) => setNewDate(e.target.value)}
                          className="border p-2 rounded"
                        />
                      ) : (
                        booking.date
                      )}
                    </td>

                    <td className="p-3">
                      {editingId === booking.id ? (
                        <select
                          value={newTime}
                          onChange={(e) => setNewTime(e.target.value)}
                          className="border p-2 rounded"
                        >
                          {allSlots.map((slot) => (
                            <option key={slot} value={slot}>
                              {slot}
                            </option>
                          ))}
                        </select>
                      ) : (
                        booking.time
                      )}
                    </td>

                    <td className="p-3">{booking.name}</td>
                    <td className="p-3">{booking.phone}</td>
                    <td className="p-3">{booking.email || "-"}</td>
                    <td className="p-3">{booking.service}</td>
                    <td className="p-3">{booking.message || "-"}</td>

                    <td className="p-3">
                      <span
                        className={`px-3 py-1 rounded-full text-white text-xs ${
                          booking.status === "approved"
                            ? "bg-green-600"
                            : booking.status === "completed"
                            ? "bg-blue-600"
                            : booking.status === "cancelled"
                            ? "bg-red-600"
                            : booking.status === "rescheduled"
                            ? "bg-purple-600"
                            : "bg-yellow-600"
                        }`}
                      >
                        {booking.status || "pending"}
                      </span>
                    </td>

                    <td className="p-3">
                      {editingId === booking.id ? (
                        <div className="flex flex-wrap gap-2">
                          <button
                            onClick={() => saveReschedule(booking)}
                            className="bg-green-700 text-white px-3 py-2 rounded"
                          >
                            Save
                          </button>

                          <button
                            onClick={cancelReschedule}
                            className="bg-gray-600 text-white px-3 py-2 rounded"
                          >
                            Cancel Edit
                          </button>
                        </div>
                      ) : (
                        <div className="flex flex-wrap gap-2">
                          <a
  href={`tel:+1${booking.phone.replace(/\D/g, "")}`}
  className="bg-green-600 text-white px-3 py-2 rounded"
>
  Call
</a>

                          <a
  href={`sms:+1${booking.phone.replace(/\D/g, "")}?body=${encodeURIComponent(
    `Hi ${booking.name}, this is Sarita’s Hair Salon. We need to cancel or reschedule your appointment on ${booking.date} at ${booking.time}. Please reply with your availability.`
  )}`}
  className="bg-blue-600 text-white px-3 py-2 rounded"
>
  Text
</a>

                          {booking.status !== "approved" &&
                            booking.status !== "completed" &&
                            booking.status !== "cancelled" && (
                              <button
                                onClick={() =>
                                  updateStatus(booking, "approved")
                                }
                                className="bg-black text-white px-3 py-2 rounded"
                              >
                                Approve
                              </button>
                            )}

                          {booking.status === "approved" && (
                            <button
                              onClick={() =>
                                updateStatus(booking, "completed")
                              }
                              className="bg-blue-700 text-white px-3 py-2 rounded"
                            >
                              Done
                            </button>
                          )}

                          {booking.status !== "completed" &&
                            booking.status !== "cancelled" && (
                              <button
                                onClick={() =>
                                  updateStatus(booking, "cancelled")
                                }
                                className="bg-orange-600 text-white px-3 py-2 rounded"
                              >
                                Cancel
                              </button>
                            )}

                          {booking.status !== "completed" &&
                            booking.status !== "cancelled" && (
                              <button
                                onClick={() => startReschedule(booking)}
                                className="bg-purple-600 text-white px-3 py-2 rounded"
                              >
                                Reschedule
                              </button>
                            )}

                          <button
                            onClick={() => deleteBooking(booking.id)}
                            className="bg-red-700 text-white px-3 py-2 rounded"
                          >
                            Delete
                          </button>
                        </div>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <div className="mt-6">
          <a href="/" className="text-blue-600 underline">
            Back to website
          </a>
        </div>
      </div>
    </main>
  );
}