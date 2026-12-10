import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api/axios";

const emptyAddress = { contactName: "", contactPhone: "", address: "", city: "", pincode: "" };
const labels = { contactName: "Contact name", contactPhone: "Phone", address: "Address", city: "City", pincode: "Pincode" };
const inputClass = "w-full border rounded-lg px-3 py-2";

const BookShipment = () => {
  const navigate = useNavigate();
  const [companies, setCompanies] = useState([]);
  const [form, setForm] = useState({
    companyId: "",
    serviceType: "standard",
    pickup: { ...emptyAddress },
    drop: { ...emptyAddress },
    parcel: { description: "", weightKg: "" },
  });
  const [price, setPrice] = useState(null);
  const [error, setError] = useState("");
  const [booked, setBooked] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    api.get("/company/approved").then((r) => setCompanies(r.data.companies));
  }, []);

  const setSection = (section, name, value) =>
    setForm((f) => ({ ...f, [section]: { ...f[section], [name]: value } }));

  // live price, 400 ms after the user stops typing
  useEffect(() => {
    const { pickup, drop, parcel, serviceType } = form;
    if (!pickup.city || !drop.city || !(Number(parcel.weightKg) > 0)) {
      setPrice(null);
      return;
    }
    const timer = setTimeout(() => {
      api
        .post("/shipments/quote", {
          pickupCity: pickup.city,
          dropCity: drop.city,
          weightKg: Number(parcel.weightKg),
          serviceType,
        })
        .then((r) => setPrice(r.data.price))
        .catch(() => setPrice(null));
    }, 400);
    return () => clearTimeout(timer);
  }, [form.pickup.city, form.drop.city, form.parcel.weightKg, form.serviceType]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      const res = await api.post("/shipments", {
        ...form,
        parcel: { ...form.parcel, weightKg: Number(form.parcel.weightKg) },
      });
      setBooked(res.data.shipment);
    } catch (err) {
      setError(err.response?.data?.message || "Booking failed. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const renderAddress = (section, title) => (
    <fieldset className="bg-white rounded-2xl p-5 space-y-3">
      <legend className="font-bold text-[#3A2415] px-2">{title}</legend>
      {Object.keys(emptyAddress).map((f) => (
        <input
          key={f}
          required
          placeholder={labels[f]}
          value={form[section][f]}
          onChange={(e) => setSection(section, f, e.target.value)}
          className={inputClass}
        />
      ))}
    </fieldset>
  );

  if (booked) {
    return (
      <div className="min-h-screen bg-[#FBF3E7] flex items-center justify-center p-6">
        <div className="bg-white rounded-2xl p-8 max-w-md text-center">
          <h1 className="text-2xl font-bold text-[#3A2415]">Shipment booked 🎉</h1>
          <p className="mt-4 text-sm text-gray-600">Your tracking ID</p>
          <p className="text-2xl font-mono font-bold">{booked.trackingId}</p>
          <p className="mt-2">Amount: ₹{booked.price}</p>
          <button onClick={() => navigate("/customer/dashboard")} className="mt-6 bg-[#5A321B] text-white rounded-lg px-6 py-2.5">
            View my shipments
          </button>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="min-h-screen bg-[#FBF3E7] p-6 sm:p-10 max-w-4xl mx-auto space-y-5">
      <h1 className="text-2xl font-bold text-[#3A2415]">Book a shipment</h1>

      <select required value={form.companyId} onChange={(e) => setForm({ ...form, companyId: e.target.value })} className={inputClass}>
        <option value="">Select a logistics company</option>
        {companies.map((c) => (
          <option key={c._id} value={c._id}>{c.name} ({c.city})</option>
        ))}
      </select>

      <div className="grid gap-5 md:grid-cols-2">
        {renderAddress("pickup", "Pickup details")}
        {renderAddress("drop", "Drop details")}
      </div>

      <fieldset className="bg-white rounded-2xl p-5 space-y-3">
        <legend className="font-bold text-[#3A2415] px-2">Parcel</legend>
        <input required placeholder="What are you sending?" value={form.parcel.description}
          onChange={(e) => setSection("parcel", "description", e.target.value)} className={inputClass} />
        <input required type="number" min="0.1" max="1000" step="0.1" placeholder="Weight (kg)" value={form.parcel.weightKg}
          onChange={(e) => setSection("parcel", "weightKg", e.target.value)} className={inputClass} />
        <select value={form.serviceType} onChange={(e) => setForm({ ...form, serviceType: e.target.value })} className={inputClass}>
          <option value="standard">Standard</option>
          <option value="express">Express (1.5x price)</option>
        </select>
      </fieldset>

      <div className="flex items-center justify-between bg-white rounded-2xl p-5">
        <p className="text-lg font-bold">Estimated price: {price !== null ? `₹${price}` : "—"}</p>
        <button disabled={submitting} className="bg-[#5A321B] text-white rounded-lg px-6 py-2.5 disabled:opacity-60">
          {submitting ? "Booking..." : "Book shipment"}
        </button>
      </div>

      {error && <p className="text-red-600">{error}</p>}
    </form>
  );
};

export default BookShipment;