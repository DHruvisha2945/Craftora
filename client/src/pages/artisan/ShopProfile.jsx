
import { useEffect, useState } from "react";
import { useAuth } from "../../context/useAuth";
import { updateShopProfile } from "../../services/userService";

function ShopProfile() {
  const auth = useAuth();
  const user = auth?.user;

  const [form, setForm] = useState({
    shopName: "",
    speciality: "",
    location: "",
    description: "",
    phone: "",
  });

  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    setForm({
      shopName: user?.shopName || "",
      speciality: user?.speciality || "",
      location: user?.location || "",
      description: user?.shopDescription || "",
      phone: user?.phone || "",
    });
  }, [user]);

  const handleChange = (event) => {
    setForm({ ...form, [event.target.name]: event.target.value });
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSaving(true);
    setMessage("");
    setError("");

    try {
      await updateShopProfile(form);
      setMessage("Your shop profile has been updated.");
    } catch (err) {
      setError(
        err?.response?.data?.message || "Unable to update shop profile."
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="dashboard-page">
      <div className="dashboard-heading">
        <div>
          <span className="eyebrow">YOUR BRAND</span>
          <h1>Shop Profile</h1>
          <p>Introduce your craft and your shop to customers.</p>
        </div>
      </div>

      <form className="artisan-form" onSubmit={handleSubmit}>
        {message && <p className="form-success">{message}</p>}
        {error && <p className="form-error">{error}</p>}

        <label>
          Shop Name
          <input
            name="shopName"
            value={form.shopName}
            onChange={handleChange}
            placeholder="Your shop name"
            required
          />
        </label>

        <label>
          Speciality
          <input
            name="speciality"
            value={form.speciality}
            onChange={handleChange}
            placeholder="Example: Handmade pottery"
            required
          />
        </label>

        <label>
          Location
          <input
            name="location"
            value={form.location}
            onChange={handleChange}
            placeholder="City, State"
          />
        </label>

        <label>
          Contact Number
          <input
            name="phone"
            type="tel"
            value={form.phone}
            onChange={handleChange}
            placeholder="Your contact number"
          />
        </label>

        <label>
          About Your Shop
          <textarea
            name="description"
            rows="5"
            value={form.description}
            onChange={handleChange}
            placeholder="Tell customers about your craft..."
          />
        </label>

        <button
          type="submit"
          className="craftora-button btn-primary"
          disabled={saving}
        >
          {saving ? "Saving..." : "Save Shop Profile"}
        </button>
      </form>
    </div>
  );
}

export default ShopProfile;
