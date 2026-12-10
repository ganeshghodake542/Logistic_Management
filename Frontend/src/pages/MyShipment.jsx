import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../api/axios";
import { useAuth } from "../contexts/AuthContext";

const MyShipments = () => {
  const { user, logout } = useAuth();
  const [shipments, setShipments] = useState([]);

  const load = async () => {
    const res = await api.get("/shipments");
    setShipments(res.data.shipments);
  };
  useEffect(() => { load(); }, []);

  const cancel = async (id) => {
    if (!window.confirm("Cancel this shipment?")) return;
    try { await api.patch(`/shipments/${id}/cancel`); } catch (e) { alert(e.response?.data?.message); }
    load();
  };

  return (
    <div className="min-h-screen bg-[#FBF3E7] p-6 sm:p-10">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-[#3A2415]">Hi {user?.name}, your shipments</h1>
        <div className="flex gap-3">
          <Link to="/book" className="bg-[#5A321B] text-white rounded-lg px-5 py-2">New shipment</Link>
          <button onClick={logout} className="text-[#5A321B] font-medium">Logout</button>
        </div>
      </div>

      <div className="bg-white rounded-2xl p-6 overflow-x-auto">
        <table className="w-full text-left">
          <thead><tr><th>Tracking ID</th><th>Company</th><th>Route</th><th>Price</th><th>Status</th><th></th></tr></thead>
          <tbody>
            {shipments.map((s) => (
              <tr key={s._id} className="border-t">
                <td><Link to={`/customer/shipments/${s._id}`} className="font-mono text-[#B5652E]">{s.trackingId}</Link></td>
                <td>{s.companyId?.name}</td>
                <td>{s.pickup.city} → {s.drop.city}</td>
                <td>₹{s.price}</td>
                <td className="capitalize">{s.status.replace("_", " ")}</td>
                <td>
                  {["booked", "accepted"].includes(s.status) && (
                    <button onClick={() => cancel(s._id)} className="text-red-600">Cancel</button>
                  )}
                </td>
              </tr>
            ))}
            {shipments.length === 0 && (
              <tr><td colSpan="6" className="py-6 text-center text-gray-500">No shipments yet</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default MyShipments;