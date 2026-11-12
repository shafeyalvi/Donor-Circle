import { useState } from "react";
import { useNavigate } from "react-router-dom";
import NGONavbar from "../../components/NGONavbar";
import { API_URL } from "../../config";

function AddNeed() {
  const navigate = useNavigate();
  const token = localStorage.getItem("token");

  const [formData, setFormData] = useState({
    title: "",
    category: "Blood",
    description: "",
    quantity: "",
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async () => {
    setError("");
    setLoading(true);

    try {
      const response = await fetch(`${API_URL}/api/needs`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(formData),
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.message || "Failed to post need");
        setLoading(false);
        return;
      }

      alert("Need posted successfully!");
      navigate("/ngo/my-needs");

    } catch (err) {
      setError("Server error. Please try again.");
    }

    setLoading(false);
  };

  return (
    <>
      <NGONavbar />

      <div className="min-h-screen bg-bgsoft p-8">

        <h1 className="text-3xl font-black text-primary-900">Post a New Need</h1>
        <p className="mt-2 text-slate-500">
          Share what your organization currently needs help with.
        </p>

        <div className="mt-8 max-w-2xl rounded-2xl bg-white p-8 shadow-sm">

          {error && (
            <p className="mb-5 rounded-xl bg-red-50 px-4 py-3 text-sm font-semibold text-red-600">
              {error}
            </p>
          )}

          <div className="mb-5">
            <label className="mb-2 block text-sm font-semibold text-slate-700">
              Need Title
            </label>
            <input
              type="text"
              name="title"
              value={formData.title}
              onChange={handleChange}
              placeholder="e.g. Blood Needed for Patient"
              className="w-full rounded-xl border border-slate-300 px-4 py-3 outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-100"
            />
          </div>

          <div className="mb-5">
            <label className="mb-2 block text-sm font-semibold text-slate-700">
              Category
            </label>
            <select
              name="category"
              value={formData.category}
              onChange={handleChange}
              className="w-full rounded-xl border border-slate-300 px-4 py-3 outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-100"
            >
              <option>Blood</option>
              <option>Financial</option>
              <option>Food</option>
              <option>Clothes</option>
              <option>Education</option>
              <option>Medical</option>
              <option>Items</option>
              <option>Other</option>
            </select>
          </div>

          <div className="mb-5">
            <label className="mb-2 block text-sm font-semibold text-slate-700">
              Description
            </label>
            <textarea
              name="description"
              value={formData.description}
              onChange={handleChange}
              rows="4"
              placeholder="Describe the need in detail..."
              className="w-full rounded-xl border border-slate-300 px-4 py-3 outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-100"
            ></textarea>
          </div>

          <div className="mb-5">
            <label className="mb-2 block text-sm font-semibold text-slate-700">
              Quantity / Amount Needed
            </label>
            <input
              type="text"
              name="quantity"
              value={formData.quantity}
              onChange={handleChange}
              placeholder="e.g. 2 units, Rs. 50,000, 100 items"
              className="w-full rounded-xl border border-slate-300 px-4 py-3 outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-100"
            />
          </div>

          <button
            type="button"
            onClick={handleSubmit}
            disabled={loading}
            className="mt-4 w-full rounded-xl bg-primary-600 px-5 py-3 font-bold text-white hover:bg-primary-700 disabled:opacity-50"
          >
            {loading ? "Posting..." : "Post Need"}
          </button>

        </div>

      </div>
    </>
  );
}

export default AddNeed;