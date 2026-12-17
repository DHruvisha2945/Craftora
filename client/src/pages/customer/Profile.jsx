import { useState } from "react";
import { useAuth } from "../../context/useAuth";
import PageHeader from "../../components/common/PageHeader";
import Button from "../../components/common/Button";

function Profile() {
  const auth = useAuth();
  const user = auth?.user || {};

  const [form, setForm] = useState({
    name: user.name || "",
    email: user.email || "",
    phone: user.phone || "",
  });

  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((previous) => ({ ...previous, [name]: value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setMessage("");
    setError("");

    if (typeof auth?.updateProfile !== "function") {
      setError("Profile update is not connected yet.");
      return;
    }

    try {
      setLoading(true);
      await auth.updateProfile(form);
      setMessage("Your profile has been updated.");
    } catch (err) {
      setError(err?.response?.data?.message || "Unable to update your profile.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <PageHeader
        eyebrow="YOUR ACCOUNT"
        title="My Profile"
        description="Manage your personal information."
      />

      <section className="section profile-page">
        <form className="profile-form" onSubmit={handleSubmit}>
          <h2>Personal Information</h2>

          <label>
            Full Name
            <input
              name="name"
              value={form.name}
              onChange={handleChange}
              required
            />
          </label>

          <label>
            Email Address
            <input
              name="email"
              type="email"
              value={form.email}
              disabled
            />
          </label>

          <label>
            Phone Number
            <input
              name="phone"
              type="tel"
              value={form.phone}
              onChange={handleChange}
            />
          </label>

          {message && <p className="form-success">{message}</p>}
          {error && <p className="form-error">{error}</p>}

          <Button type="submit" disabled={loading}>
            {loading ? "Saving..." : "Save Changes"}
          </Button>
        </form>
      </section>
    </>
  );
}

export default Profile;