import { useEffect, useState } from "react";
import api from "../../api/axios";

const empty = { number: "", type: "van", capacityKg: "" };

const VehiclesTab = () => {
    const [vehicles, setVehicles] = useState([]);
    const [form, setForm] = useState(empty);
    const [error, setError] = useState("");

    const load = async () => {
        const res = await api.get("/vehicles");
        setVehicles(res.data.vehicles);
    };
    useEffect(() => { load(); }, []);

    const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

    const handleAdd = async (e) => {
        e.preventDefault();
        setError("");
        try {
            await api.post("/vehicles", { ...form, capacityKg: Number(form.capacityKg) });
            setForm(empty);
            load();
        } catch (err) {
            setError(err.response?.data?.message || "Could not add vehicle");
        }
    };

    const setStatus = async (id, status) => { await api.patch(`/vehicles/${id}`, { status }); load(); };
    const remove = async (id) => {
        if (!window.confirm("Remove this vehicle?")) return;
        await api.delete(`/vehicles/${id}`);
        load();
    };

    return (
        <div>
            <form onSubmit={handleAdd} className="grid gap-3 sm:grid-cols-4 mb-6">
                <input name="number" value={form.number} onChange={handleChange} placeholder="MH12AB1234" required className="border rounded-lg px-3 py-2" />
                <select name="type" value={form.type} onChange={handleChange} className="border rounded-lg px-3 py-2">
                    {["bike", "van", "truck", "container"].map((t) => <option key={t}>{t}</option>)}
                </select>
                <input name="capacityKg" type="number" min="1" value={form.capacityKg} onChange={handleChange} placeholder="Capacity (kg)" required className="border rounded-lg px-3 py-2" />
                <button className="bg-[#5C3A21] text-white rounded-lg px-4 py-2">Add vehicle</button>
            </form>
            {error && <p className="text-red-600 mb-3">{error}</p>}

            <table className="w-full text-left">
                <thead><tr><th>Number</th><th>Type</th><th>Capacity</th><th>Status</th><th></th></tr></thead>
                <tbody>
                    {vehicles.map((v) => (
                        <tr key={v._id} className="border-t">
                            <td>{v.number}</td><td>{v.type}</td><td>{v.capacityKg} kg</td>
                            <td>
                                <select value={v.status} onChange={(e) => setStatus(v._id, e.target.value)}>
                                    <option value="available">available</option>
                                    <option value="on_trip">on trip</option>
                                    <option value="maintenance">maintenance</option>
                                </select>
                            </td>
                            <td><button onClick={() => remove(v._id)} className="text-red-600">Remove</button></td>
                        </tr>
                    ))}
                    {vehicles.length === 0 && <tr><td colSpan="5" className="py-6 text-center text-gray-500">No vehicles yet</td></tr>}
                </tbody>
            </table>
        </div>
    );
};

export default VehiclesTab;