import { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api/axios";

const inputClass =
  "w-full rounded-lg border border-[#E4D3C1] px-3.5 py-2.5 text-sm text-[#2E1A0F] outline-none focus:border-[#C17F42] focus:ring-2 focus:ring-[#F1E2CF]";

const initial = {
  ownerName: "", email: "", password: "", phone: "",
  companyName: "", companyEmail: "", address: "", city: "", licenseNumber: "",
};

const CompanyRegisterPage = () => {
  const navigate = useNavigate();
  const [form, setForm] = useState(initial);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      await api.post("/company/register", form);
      // full reload so AuthContext re-runs /me and picks up the new owner
      window.location.assign("/owner/dashboard");
    } catch (err) {
      setError(err.response?.data?.message || "Registration failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-b from-[#FBF4EC] to-[#F1E2CF] p-4">
      <form onSubmit={handleSubmit} className="w-full max-w-3xl rounded-3xl bg-white p-8 shadow-2xl ring-1 ring-[#E4D3C1]">
        <h1 className="text-[26px] font-bold text-[#2E1A0F]">Register your logistics company</h1>
        <p className="mt-1.5 text-sm text-[#8A6A54]">
          Your company will be reviewed by our team before you can manage vehicles and drivers.
        </p>

        <div className="mt-6 grid gap-8 md:grid-cols-2">
          <div className="space-y-3">
            <h2 className="font-semibold text-[#5C3A21]">Owner details</h2>
            <input name="ownerName" required placeholder="Your full name" value={form.ownerName} onChange={handleChange} className={inputClass} />
            <input name="email" type="email" required placeholder="Login email" value={form.email} onChange={handleChange} className={inputClass} />
            <input name="password" type="password" required minLength={6} placeholder="Password (min 6 characters)" value={form.password} onChange={handleChange} className={inputClass} />
            <input name="phone" required placeholder="Phone number" value={form.phone} onChange={handleChange} className={inputClass} />
          </div>

          <div className="space-y-3">
            <h2 className="font-semibold text-[#5C3A21]">Company details</h2>
            <input name="companyName" required placeholder="Company name" value={form.companyName} onChange={handleChange} className={inputClass} />
            <input name="companyEmail" type="email" placeholder="Company email (optional)" value={form.companyEmail} onChange={handleChange} className={inputClass} />
            <input name="address" required placeholder="Address" value={form.address} onChange={handleChange} className={inputClass} />
            <input name="city" required placeholder="City" value={form.city} onChange={handleChange} className={inputClass} />
            <input name="licenseNumber" placeholder="License number (optional)" value={form.licenseNumber} onChange={handleChange} className={inputClass} />
          </div>
        </div>

        {error && (
          <div className="mt-5 rounded-lg border border-[#E7B8A6] bg-[#FBEAE3] px-4 py-2.5 text-sm text-[#B3452C]">
            {error}
          </div>
        )}

        <button
          type="submit"
          disabled={loading}
          className="mt-6 w-full rounded-lg bg-[#5C3A21] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#47301C] disabled:cursor-not-allowed disabled:opacity-60"
        >
          {loading ? "Registering..." : "Register company"}
        </button>

        <p className="mt-4 text-center text-sm text-[#8A6A54]">
          Already registered?{" "}
          <button type="button" onClick={() => navigate("/login")} className="font-semibold text-[#C17F42] hover:text-[#5C3A21]">
            Login
          </button>
        </p>
      </form>
    </div>
  );
};

export default CompanyRegisterPage;