import { useState } from "react";
import { useNavigate } from "react-router-dom";
import NGONavbar from "../../components/NGONavbar";
import {
  API,
  Field,
  Icon,
  PageHeader,
  SectionTitle,
  SelectField,
  Toast,
  useToast,
} from "../../components/donor/DonorUI";

const CATEGORIES = ["Blood", "Financial", "Food", "Clothes", "Education", "Medical", "Items", "Other"];

const CATEGORY_ICON = {
  Blood: "droplet",
  Financial: "shield",
  Food: "utensils",
  Clothes: "shirt",
  Education: "book",
  Medical: "pulse",
  Items: "clipboard",
  Other: "heart",
};

const iconFor = (category) => CATEGORY_ICON[category] || "heart";

const initialForm = {
  title: "",
  category: "Blood",
  description: "",
  quantity: "",
};

function FieldLabel({ children }) {
  return <label className="donor-font mb-2 block text-sm font-semibold text-slate-700">{children}</label>;
}

function TextArea({ error, className = "", ...props }) {
  return (
    <div className={className}>
      <textarea
        {...props}
        className={`donor-font w-full resize-none rounded-xl border bg-white px-4 py-3 text-sm font-medium leading-6 text-slate-900 outline-none transition-all duration-200 placeholder:font-normal placeholder:text-slate-400 hover:border-primary-200 focus:ring-4 focus:ring-primary-100 ${
          error ? "border-accent-400 focus:border-accent-500" : "border-slate-200 focus:border-primary-400"
        }`}
      />
      {error && <p className="donor-font mt-1.5 text-xs font-medium text-accent-600">{error}</p>}
    </div>
  );
}

function AddNeed() {
  const navigate = useNavigate();
  const token = localStorage.getItem("token");

  const [form, setForm] = useState(initialForm);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [toast, showToast] = useToast();

  const update = (name, value) => {
    setForm((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: undefined }));
  };

  const handleChange = (e) => update(e.target.name, e.target.value);

  const validate = () => {
    const next = {};
    if (!form.title.trim()) next.title = "Add a title so donors know what you need.";
    if (!form.description.trim()) next.description = "Describe the need so donors understand it.";
    return next;
  };

  const handleSubmit = async () => {
    const nextErrors = validate();
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) return;

    setSubmitting(true);
    try {
      const res = await fetch(`${API}/needs`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(form),
      });

      const data = await res.json();

      if (!res.ok) {
        showToast("error", data.message || "Failed to post need");
        return;
      }

      showToast("success", "Need posted successfully.");
      setTimeout(() => navigate("/ngo/my-needs"), 900);
    } catch {
      showToast("error", "Server error. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="donor-font min-h-screen bg-slate-50">
      <NGONavbar />

      <div className="portal-page px-4 pb-16 pt-28 sm:px-6 lg:px-10">
        <div className="mx-auto max-w-6xl space-y-10">
          <PageHeader
            backFallback="/ngo/dashboard"
            eyebrow="New request"
            title="Post a new need"
            subtitle="Share what your organisation currently needs help with."
          />

          <div className="grid gap-6 lg:grid-cols-3">
            {/* Form */}
            <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8 lg:col-span-2">
              <SectionTitle eyebrow="Details" title="Need information" />

              <div className="grid gap-6 sm:grid-cols-2">
                <Field
                  className="sm:col-span-2"
                  label="Need title"
                  icon="clipboard"
                  name="title"
                  type="text"
                  value={form.title}
                  onChange={handleChange}
                  placeholder="e.g. Blood needed for a patient"
                  error={errors.title}
                />

                <div>
                  <FieldLabel>Category</FieldLabel>
                  <SelectField
                    value={form.category}
                    onChange={(v) => update("category", v)}
                    options={CATEGORIES.map((c) => ({ value: c, label: c }))}
                    icon={iconFor(form.category)}
                  />
                </div>

                <Field
                  label="Quantity / amount needed"
                  icon="users"
                  name="quantity"
                  type="text"
                  value={form.quantity}
                  onChange={handleChange}
                  placeholder="e.g. 2 units, Rs. 50,000, 100 items"
                />

                <div className="sm:col-span-2">
                  <FieldLabel>Description</FieldLabel>
                  <TextArea
                    name="description"
                    rows={5}
                    value={form.description}
                    onChange={handleChange}
                    placeholder="Describe the need in detail..."
                    error={errors.description}
                  />
                </div>
              </div>

              <div className="mt-8 flex flex-col-reverse gap-3 border-t border-slate-100 pt-6 sm:flex-row sm:items-center sm:justify-between">
                <p className="text-xs text-slate-400">Donors will see this need as soon as it's posted.</p>

                <button
                  type="button"
                  onClick={handleSubmit}
                  disabled={submitting}
                  className="flex items-center justify-center gap-2 rounded-lg bg-primary-600 px-6 py-3 text-sm font-semibold text-white shadow-md shadow-primary-600/20 transition-all duration-300 hover:-translate-y-0.5 hover:bg-primary-700 hover:shadow-lg hover:shadow-primary-600/30 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  <Icon name="plus" className="h-4 w-4" />
                  {submitting ? "Posting..." : "Post need"}
                </button>
              </div>
            </section>

            {/* Preview + tips */}
            <aside className="space-y-6">
              <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                <SectionTitle eyebrow="Preview" title="How donors see it" />

                <div className="overflow-hidden rounded-2xl border border-slate-200">
                  <div className="flex h-28 items-center justify-center bg-gradient-to-br from-primary-400 via-primary-500 to-primary-600 text-white">
                    <Icon name={iconFor(form.category)} className="h-12 w-12" />
                  </div>
                  <div className="p-4">
                    <p className="text-xs font-semibold text-accent-600">{form.category}</p>
                    <p className="donor-display mt-1 font-bold text-slate-900">
                      {form.title || "Your need title"}
                    </p>
                    <p className="mt-2 line-clamp-3 text-sm leading-6 text-slate-500">
                      {form.description || "Your description will appear here."}
                    </p>
                    {form.quantity && (
                      <p className="mt-3 text-xs font-semibold text-primary-700">Needed: {form.quantity}</p>
                    )}
                  </div>
                </div>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                <p className="donor-display text-base font-bold text-slate-900">Tips for a good request</p>
                <ul className="mt-4 space-y-3">
                  {[
                    "Be specific about the quantity and deadline.",
                    "Say who benefits and where.",
                    "Keep the title short and clear.",
                  ].map((tip) => (
                    <li key={tip} className="flex items-start gap-3 text-sm text-slate-600">
                      <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-primary-100 text-primary-700">
                        <Icon name="check" className="h-3 w-3" />
                      </span>
                      {tip}
                    </li>
                  ))}
                </ul>
              </div>
            </aside>
          </div>
        </div>
      </div>

      <Toast toast={toast} />
    </div>
  );
}

export default AddNeed;
