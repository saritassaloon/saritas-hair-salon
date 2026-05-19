"use client";

import { useEffect, useState } from "react";
import { db } from "./lib/firebase";
import {
  collection,
  doc,
  getDocs,
  query,
  runTransaction,
  where,
  serverTimestamp,
} from "firebase/firestore";

const services = [
  {
    name: "Hair Cuts",
    desc: "Clean and stylish haircuts for women, men, and children.",
  },
  {
    name: "Low Light",
    desc: "Adds soft depth and natural dimension to your hair color.",
  },
  {
    name: "Color",
    desc: "Retouch and full color services for a fresh, polished look.",
  },
  {
    name: "Highlight",
    desc: "Partial and full highlights to brighten your overall style.",
  },
  {
    name: "Perm",
    desc: "Long-lasting curls, waves, and added texture for your hair.",
  },
  {
    name: "Balayage",
    desc: "Hand-painted color for a soft, blended, natural finish.",
  },
  {
    name: "Blow Dry",
    desc: "Smooth, polished blow-dry styling for everyday or events.",
  },
  {
    name: "Updo",
    desc: "Elegant updos for weddings, parties, and special occasions.",
  },
  {
    name: "Eyebrow Wax",
    desc: "Clean eyebrow shaping for a neat and defined look.",
  },
  {
    name: "Eyelash Perm",
    desc: "Natural lash curl enhancement for a lifted eye look.",
  },
  {
    name: "Hair Extensions",
    desc: "Micro link, beads, and sew-in hair extension services for fuller, longer hair.",
  },
  {
    name: "Keratin Treatment",
    desc: "Smooth and frizz-free keratin treatment for shiny, healthy-looking hair.",
  },
  {
    name: "Professional Beauty Academy",
    desc: "Advance your career with hands-on professional salon training in hair styling, color, balayage, keratin treatments, and extensions. Contact us for program details and enrollment information.",
  },
];

const getSlotsByDate = (selectedDate: string) => {
  if (!selectedDate) return [];

  const selected = new Date(selectedDate + "T00:00:00");
  const day = selected.getDay();

  // Sunday = 0, Monday = 1, Saturday = 6

  // Monday to Friday
  if (day >= 1 && day <= 5) {
    return [
      "9:30 AM",
      "10:00 AM",
      "10:30 AM",
      "11:00 AM",
      "11:30 AM",
      "12:00 PM",
      "4:00 PM",
      "4:30 PM",
      "5:00 PM",
      "5:30 PM",
      "6:00 PM",
      "6:30 PM",
      "7:00 PM",
    ];
  }

  // Saturday and Sunday
  return [
    "9:30 AM",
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
  ];
};

export default function Home() {
  const [date, setDate] = useState("");
  const [selectedTime, setSelectedTime] = useState("");
  const [bookedSlots, setBookedSlots] = useState<string[]>([]);
  const [loadingSlots, setLoadingSlots] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const daySlots = getSlotsByDate(date);

const availableSlots = daySlots.filter(
  (slot) => !bookedSlots.includes(slot)
);

  useEffect(() => {
    const loadBookedSlots = async () => {
      if (!date) {
        setBookedSlots([]);
        return;
      }

      setLoadingSlots(true);

      const q = query(collection(db, "bookings"), where("date", "==", date));
      const snapshot = await getDocs(q);

      const slots = snapshot.docs.map((doc) => doc.data().time as string);
      setBookedSlots(slots);
      setLoadingSlots(false);
    };

    loadBookedSlots();
  }, [date]);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!date || !selectedTime) {
      alert("Please select date and time");
      return;
    }

    const form = e.currentTarget;
    const formData = new FormData(form);

    const safeSlotId = `${date}_${selectedTime
      .replaceAll(" ", "_")
      .replaceAll(":", "-")}`;

    const bookingRef = doc(db, "bookings", safeSlotId);

    setSubmitting(true);

    try {
      await runTransaction(db, async (transaction) => {
        const existingBooking = await transaction.get(bookingRef);

        if (existingBooking.exists()) {
          throw new Error("This slot is already booked");
        }

        transaction.set(bookingRef, {
          name: formData.get("name"),
          phone: formData.get("phone"),
          email: formData.get("email"),
          service: formData.get("service"),
          date,
          time: selectedTime,
          message: formData.get("message") || "",
          status: "pending",
          createdAt: serverTimestamp(),
        });
      });

      await fetch("/api/send-booking-email", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name: formData.get("name"),
          phone: formData.get("phone"),
          email: formData.get("email"),
          service: formData.get("service"),
          date,
          time: selectedTime,
          message: formData.get("message") || "",
          status: "pending",
        }),
      });

      alert("Appointment request submitted successfully!");

      setBookedSlots((prev) => [...prev, selectedTime]);
      setSelectedTime("");
      setDate("");
      form.reset();
    } catch (error) {
      alert("This time slot is already booked. Please choose another time.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="min-h-screen bg-[#fffaf5] text-[#2b1f1a]">
      {/* NAVBAR */}
      <header className="sticky top-0 z-50 bg-white/90 backdrop-blur border-b border-amber-100">
        <nav className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <a href="#" className="font-serif text-2xl font-bold">
            Sarita’s <span className="text-amber-700">Hair Salon</span>
          </a>

          <div className="hidden md:flex items-center gap-8 text-sm font-medium">
            <a href="#services" className="hover:text-amber-700 transition">
              Services
            </a>
            <a href="#about" className="hover:text-amber-700">
              About
            </a>
            <a href="#booking" className="hover:text-amber-700">
              Book
            </a>
            <a href="#contact" className="hover:text-amber-700">
              Contact
            </a>
          </div>

          <a
            href="#booking"
            className="bg-[#2b1f1a] text-white px-5 py-2 rounded-full text-sm font-semibold"
          >
            Book Now
          </a>
        </nav>
      </header>

      {/* HERO */}
      <section className="relative overflow-hidden text-white">
        <div
          className="absolute inset-0 bg-cover bg-center"
          style={{ backgroundImage: "url('/hero.jpg')" }}
        />

        <div className="absolute inset-0 bg-black/60" />

        <div className="relative max-w-7xl mx-auto px-6 py-24 grid md:grid-cols-2 gap-12 items-center">
          <div>
            <p className="inline-block bg-white/15 border border-white/20 rounded-full px-4 py-2 text-sm mb-6">
              Professional Hair Services in New Kensington, PA
            </p>

            <h1 className="font-serif text-5xl md:text-7xl font-bold leading-tight">
              Look Beautiful. <br />
              Feel Confident.
            </h1>

            <p className="mt-6 text-lg text-amber-50 max-w-xl leading-8">
              Welcome to Sarita’s Hair Salon — a friendly local salon for women,
              men, and children. We offer haircuts, color, highlights, balayage,
              styling, waxing, and more.
            </p>

            <div className="mt-8 flex flex-wrap gap-4">
              <a
                href="#booking"
                className="bg-amber-300 text-[#2b1f1a] px-7 py-3 rounded-full font-bold shadow-lg"
              >
                Book Appointment
              </a>

              <a
                href="tel:2404785945"
                className="bg-white text-[#2b1f1a] px-7 py-3 rounded-full font-bold"
              >
                Call 240-478-5945
              </a>

              <a
                href="https://wa.me/12404785945?text=Hi%20Sarita%E2%80%99s%20Hair%20Salon%2C%20I%20would%20like%20to%20book%20an%20appointment."
                target="_blank"
                rel="noopener noreferrer"
                className="border border-white/40 px-7 py-3 rounded-full font-semibold"
              >
                WhatsApp
              </a>
            </div>
          </div>

          <div className="bg-white/10 border border-white/20 rounded-[2rem] p-6 shadow-2xl">
            <div className="bg-white text-[#2b1f1a] rounded-[1.5rem] p-8">
              <p className="text-amber-700 font-semibold uppercase tracking-widest text-sm">
                Salon Hours
              </p>

              <h2 className="font-serif text-3xl font-bold mt-3">
                Fresh styles for every occasion
              </h2>

              <div className="mt-6 space-y-4 text-sm">
                <div className="flex justify-between border-b pb-3 gap-4">
  <span>Monday - Friday</span>
  <span className="font-semibold text-right">
    9:30 AM - 12:00 PM
  </span>
</div>

<div className="flex justify-between border-b pb-3 gap-4">
  <span>Mon - Fri Evening</span>
  <span className="font-semibold text-right">
    After 4:00 PM by Appointment
  </span>
</div>

<div className="flex justify-between border-b pb-3 gap-4">
  <span>Saturday - Sunday</span>
  <span className="font-semibold text-right">
    9:30 AM - 4:00 PM by Appointment
  </span>
</div>

                <div className="pt-3">
                  <p className="font-semibold">📍 733 5th Avenue</p>
                  <p>New Kensington, PA 15068</p>
                </div>
              </div>

              <a
                href="https://www.google.com/maps/search/?api=1&query=733+5th+Avenue+New+Kensington+PA+15068"
                target="_blank"
                rel="noopener noreferrer"
                className="mt-6 inline-block w-full text-center bg-[#2b1f1a] text-white py-3 rounded-xl font-semibold"
              >
                Get Directions
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* TRUST */}
      <section className="max-w-7xl mx-auto px-6 py-10 grid grid-cols-2 md:grid-cols-4 gap-4">
        {["Women", "Men", "Children", "Walk-ins Welcome"].map((item) => (
          <div
            key={item}
            className="bg-white rounded-2xl shadow-sm p-5 text-center font-semibold border border-amber-100"
          >
            {item}
          </div>
        ))}
      </section>

      {/* ABOUT */}
      <section
        id="about"
        className="max-w-7xl mx-auto px-6 py-16 grid md:grid-cols-2 gap-12 items-center"
      >
        <div className="rounded-[2rem] bg-gradient-to-br from-amber-100 to-orange-100 p-10">
          <div className="bg-white rounded-[1.5rem] p-8 shadow">
            <p className="text-6xl">💇‍♀️</p>
            <h2 className="font-serif text-4xl font-bold mt-4">
              A local salon with personal care
            </h2>
            <p className="mt-4 text-gray-700 leading-7">
              We focus on clean styling, friendly service, and helping every
              customer feel comfortable. Whether you need a simple haircut, full
              color, highlights, or a special occasion updo, we are here to
              help.
            </p>
          </div>
        </div>

        <div>
          <p className="text-amber-700 font-semibold uppercase tracking-widest text-sm">
            Why Choose Us
          </p>
          <h2 className="font-serif text-4xl font-bold mt-3">
            Beauty services for the whole family
          </h2>

          <div className="mt-6 space-y-4">
            {[
              "Friendly and comfortable salon experience",
              "Services for women, men, and children",
              "Easy online appointment request",
              "Convenient New Kensington location",
            ].map((point) => (
              <div key={point} className="flex gap-3 items-start">
                <span className="bg-amber-200 text-amber-900 rounded-full px-3 py-1">
                  ✓
                </span>
                <p className="text-gray-700">{point}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* SERVICES */}
      <section id="services" className="bg-white py-20 px-6">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-12">
            <p className="text-amber-700 font-semibold uppercase tracking-widest text-sm">
              Our Services
            </p>
            <h2 className="font-serif text-4xl md:text-5xl font-bold mt-3">
              Hair, color & beauty services
            </h2>
            <p className="mt-4 text-gray-600">
              Choose your service and book your preferred available time.
            </p>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {services.map((service) => (
              <div
                key={service.name}
                className="group bg-[#fffaf5] border border-amber-100 p-6 rounded-3xl shadow-sm hover:shadow-lg transition"
              >
                <div className="h-12 w-12 rounded-full bg-amber-200 flex items-center justify-center mb-5">
                  ✨
                </div>
                <h3 className="text-xl font-bold">{service.name}</h3>
                <p className="mt-3 text-gray-600 text-sm leading-6">
                  {service.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* BOOKING */}
      <section id="booking" className="py-20 px-6 bg-[#fffaf5]">
        <div className="max-w-6xl mx-auto grid lg:grid-cols-2 gap-10 items-start">
          <div>
            <p className="text-amber-700 font-semibold uppercase tracking-widest text-sm">
              Online Booking
            </p>
            <h2 className="font-serif text-4xl md:text-5xl font-bold mt-3">
              Request your appointment
            </h2>
            <p className="mt-5 text-gray-700 leading-8">
              {!date
                ? "Please select a date to see available time slots."
                : loadingSlots
                ? "Loading available time slots..."
                : "Choose your preferred available time slot below."}
            </p>

            <div className="mt-8 bg-white rounded-3xl p-6 shadow border border-amber-100">
              <h3 className="font-bold text-xl">Need help booking?</h3>
              <p className="mt-2 text-gray-600">
                Call or message us directly.
              </p>

              <div className="flex flex-wrap gap-4 mt-4">
                <a
                  href="tel:+12404785945"
                  className="bg-[#2a1a14] text-white px-6 py-3 rounded-full font-semibold"
                >
                  Call
                </a>

                <a
                  href="sms:+12404785945"
                  className="bg-blue-600 text-white px-6 py-3 rounded-full font-semibold"
                >
                  Text
                </a>

                <a
                  href="https://wa.me/12404785945"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="bg-green-500 text-white px-6 py-3 rounded-full font-semibold"
                >
                  WhatsApp
                </a>
              </div>
            </div>
          </div>

          <form
            onSubmit={handleSubmit}
            className="bg-white p-6 md:p-8 rounded-[2rem] shadow-xl border border-amber-100 space-y-4"
          >
            <div className="grid md:grid-cols-2 gap-4">
              <input
                name="name"
                type="text"
                placeholder="Your Name"
                className="w-full p-4 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-300"
                required
              />

              <input
                name="phone"
                type="tel"
                placeholder="Phone Number"
                className="w-full p-4 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-300"
                required
              />
            </div>

            <input
              name="email"
              type="email"
              placeholder="Email Address"
              className="w-full p-4 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-300"
              required
            />

            <select
              name="service"
              className="w-full p-4 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-300"
              required
            >
              <option value="">Select Service</option>
              {services.map((service) => (
                <option key={service.name}>{service.name}</option>
              ))}
            </select>

            <input
              type="date"
              className="w-full p-4 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-300"
              required
              value={date}
              min={new Date().toISOString().split("T")[0]}
              onChange={(e) => {
                setDate(e.target.value);
                setSelectedTime("");
              }}
            />

            {loadingSlots && (
              <p className="text-center text-gray-600">
                Loading available slots...
              </p>
            )}

            {date && !loadingSlots && (
              <div>
                <p className="font-semibold mb-3">Choose available time</p>

                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  {availableSlots.length > 0 ? (
                    availableSlots.map((slot) => (
                      <button
                        type="button"
                        key={slot}
                        onClick={() => setSelectedTime(slot)}
                        className={`p-3 rounded-xl border font-semibold transition ${
                          selectedTime === slot
                            ? "bg-[#2b1f1a] text-white border-[#2b1f1a]"
                            : "bg-[#fffaf5] text-[#2b1f1a] border-amber-100 hover:bg-amber-100"
                        }`}
                      >
                        {slot}
                      </button>
                    ))
                  ) : (
                    <p className="col-span-3 text-red-600">
                      No slots available for this date.
                    </p>
                  )}
                </div>
              </div>
            )}

            {selectedTime && (
              <p className="bg-green-50 text-green-700 p-3 rounded-xl font-semibold">
                Selected Time: {selectedTime}
              </p>
            )}

            <textarea
              name="message"
              placeholder="Message / Notes"
              className="w-full p-4 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-300"
              rows={4}
            />

            <button
              type="submit"
              disabled={submitting}
              className={`w-full py-4 rounded-xl font-bold transition ${
                submitting
                  ? "bg-gray-400 text-white cursor-not-allowed"
                  : "bg-[#2b1f1a] text-white hover:bg-[#4a3024]"
              }`}
            >
              {submitting ? "Submitting..." : "Submit Appointment Request"}
            </button>

            <p className="text-xs text-center text-gray-500">
              After submission, the salon will contact you to confirm.
            </p>

            <p className="text-xs text-center text-gray-500">
              Your information is used only to contact you about your
              appointment.
            </p>
          </form>
        </div>
      </section>

      {/* GOOGLE REVIEWS */}
      <section className="bg-white py-20 px-6">
        <div className="max-w-7xl mx-auto text-center">
          <p className="text-amber-700 font-semibold uppercase tracking-widest text-sm">
            Customer Reviews
          </p>

          <h2 className="font-serif text-4xl md:text-5xl font-bold mt-3">
            Loved by local customers
          </h2>

          <p className="mt-4 text-gray-600">
            See what customers say about Sarita’s Hair Salon.
          </p>

          <div className="mt-10 grid md:grid-cols-3 gap-6">
            {[
              {
                name: "Maria S.",
                review:
                  "Very friendly service and a beautiful haircut. I felt comfortable and taken care of.",
              },
              {
                name: "Jessica R.",
                review:
                  "Great color work and attention to detail. The salon is clean and welcoming.",
              },
              {
                name: "Anita P.",
                review:
                  "Easy booking and excellent service. I would definitely come back again.",
              },
            ].map((item) => (
              <div
                key={item.name}
                className="bg-[#fffaf5] border border-amber-100 rounded-3xl p-6 shadow-sm text-left"
              >
                <div className="text-amber-500 text-xl mb-3">★★★★★</div>
                <p className="text-gray-700 leading-7">“{item.review}”</p>
                <p className="mt-5 font-bold">{item.name}</p>
              </div>
            ))}
          </div>

          <a
            href="https://www.google.com/search?q=Sarita%27s+Hair+Salon+733+5th+Avenue+New+Kensington+PA"
            target="_blank"
            rel="noopener noreferrer"
            className="mt-10 inline-block bg-[#2b1f1a] text-white px-7 py-3 rounded-full font-semibold"
          >
            View / Add Google Review
          </a>
        </div>
      </section>

      {/* CONTACT */}
      <section id="contact" className="bg-[#2b1f1a] text-white py-20 px-6">
        <div className="max-w-7xl mx-auto grid md:grid-cols-3 gap-8">
          <div>
            <h2 className="font-serif text-4xl font-bold">
              Visit Sarita’s Hair Salon
            </h2>
            <p className="mt-4 text-amber-50">
              We are happy to help you with your next haircut, color, or beauty
              service.
            </p>
          </div>

          <div className="bg-white/10 rounded-3xl p-6">
            <h3 className="font-bold text-xl">Contact</h3>
            <p className="mt-4">📞 240-478-5945</p>
            <p className="mt-2">📍 733 5th Avenue</p>
            <p>New Kensington, PA 15068</p>
          </div>

          <div className="bg-white/10 rounded-3xl p-6">
            <h3 className="font-bold text-xl">Quick Links</h3>
            <div className="mt-4 flex flex-col gap-2">
              <a href="#booking" className="text-amber-200">
                Book Appointment
              </a>
              <a
                href="https://www.google.com/maps/search/?api=1&query=733+5th+Avenue+New+Kensington+PA+15068"
                target="_blank"
                rel="noopener noreferrer"
                className="text-amber-200"
              >
                Get Directions
              </a>
              <a href="/admin/login" className="text-white/40 text-sm">
                Admin
              </a>
            </div>
          </div>
        </div>
      </section>

      <footer className="bg-black text-white text-center py-6 text-sm">
        © 2026 Sarita’s Hair Salon. All rights reserved.
      </footer>
    </main>
  );
}