
import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { apiRequest } from "../services/api";
import { useAuth } from "../context/AuthContext";

function MedicineForm() {
    const { id } = useParams();
    const { token } = useAuth();
    const navigate = useNavigate();

    const [formData, setFormData] = useState({
        medicineName: "",
        dosage: "",
        date: "",
        time: "",
        notes: ""
    });

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    useEffect(() => {
        if (!id) return;

        const fetchMedicine = async () => {
            try {
                setLoading(true);
                setError("");

                const result = await apiRequest(
                    `/medicines/${id}`,
                    "GET",
                    null,
                    token
                );

                setFormData({
                    medicineName: result.medicineName || "",
                    dosage: result.dosage || "",
                    date: result.date ? result.date.slice(0, 10) : "",
                    time: result.time || "",
                    notes: result.notes || ""
                });
            } catch (err) {
                setError(err.message);
            } finally {
                setLoading(false);
            }
        };

        fetchMedicine();
    }, [id, token]);

    const handleChange = (e) => {
        const { name, value } = e.target;

        setFormData((previous) => ({
            ...previous,
            [name]: value
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("");

        if (!token) {
            setError("Please login again. Your session has expired.");
            return;
        }

        if (
            !formData.medicineName.trim() ||
            !formData.dosage.trim() ||
            !formData.date ||
            !formData.time
        ) {
            setError("Please fill all required fields");
            return;
        }

        try {
            setLoading(true);

            const data = {
                medicineName: formData.medicineName.trim(),
                dosage: formData.dosage.trim(),
                date: formData.date,
                time: formData.time,
                notes: formData.notes.trim()
            };

            if (id) {
                await apiRequest(
                    `/medicines/${id}`,
                    "PUT",
                    data,
                    token
                );
            } else {
                await apiRequest(
                    "/medicines",
                    "POST",
                    data,
                    token
                );
            }

            alert(id ? "Medicine updated successfully!" : "Medicine added successfully!");
            navigate("/dashboard");

        } catch (err) {
            console.error("Medicine Save Error:", err);
            setError(err.message || "Unable to save medicine");
        } finally {
            setLoading(false);
        }
    };

    if (loading && id) {
        return <p>Loading medicine details...</p>;
    }

    return (
        <div className="auth-page">
            <div className="auth-card medicine-form-card">
                <h1>{id ? "Edit Medicine" : "Add Medicine"}</h1>
                <p>Enter your medicine schedule details.</p>

                {error && (
                    <div className="error-message">
                        {error}
                    </div>
                )}

                <form onSubmit={handleSubmit}>
                    <label>Medicine Name *</label>
                    <input
                        type="text"
                        name="medicineName"
                        placeholder="Enter medicine name"
                        value={formData.medicineName}
                        onChange={handleChange}
                        required
                    />

                    <label>Dosage *</label>
                    <input
                        type="text"
                        name="dosage"
                        placeholder="Example: 1 tablet"
                        value={formData.dosage}
                        onChange={handleChange}
                        required
                    />

                    <label>Date *</label>
                    <input
                        type="date"
                        name="date"
                        value={formData.date}
                        onChange={handleChange}
                        required
                    />

                    <label>Time *</label>
                    <input
                        type="time"
                        name="time"
                        value={formData.time}
                        onChange={handleChange}
                        required
                    />

                    <label>Notes</label>
                    <textarea
                        name="notes"
                        placeholder="Optional notes"
                        value={formData.notes}
                        onChange={handleChange}
                        rows="3"
                    />

                    <button type="submit" disabled={loading}>
                        {loading
                            ? "Saving..."
                            : id
                                ? "Update Medicine"
                                : "Save Medicine"}
                    </button>
                </form>

                <Link to="/dashboard" className="back-link">
                    Back to Dashboard
                </Link>
            </div>
        </div>
    );
}

export default MedicineForm;
