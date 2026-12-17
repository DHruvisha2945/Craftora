import { useEffect, useState } from "react";
import { toast } from "sonner";
import { ShieldCheck } from "lucide-react";

import { getMyShopProfile, saveMyShopProfile } from "@/services/userService";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";

function ShopProfile() {
  const [form, setForm] = useState({
    shopName: "",
    tagline: "",
    specialties: "",
    city: "",
    state: "",
    phone: "",
    email: "",
    description: "",
    story: "",
  });
  const [currentImage, setCurrentImage] = useState("");
  const [imageFile, setImageFile] = useState(null);
  const [isPublished, setIsPublished] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    getMyShopProfile()
      .then((res) => {
        const p = res?.profile;
        if (p) {
          setForm({
            shopName: p.shopName || "",
            tagline: p.tagline || "",
            specialties: Array.isArray(p.specialties)
              ? p.specialties.join(", ")
              : "",
            city: p.city || "",
            state: p.state || "",
            phone: p.phone || "",
            email: p.email || "",
            description: p.description || "",
            story: p.story || "",
          });
          setCurrentImage(p.profileImage || "");
          setIsPublished(Boolean(p.isPublished));
        }
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setSaving(true);
      const data = new FormData();
      Object.entries(form).forEach(([key, value]) => {
        data.append(key, value);
      });
      if (imageFile) {
        data.append("profileImage", imageFile);
      }
      const res = await saveMyShopProfile(data);
      if (res?.profile) {
        setCurrentImage(res.profile.profileImage || currentImage);
        setIsPublished(Boolean(res.profile.isPublished));
      }
      toast.success("Shop profile saved and published!");
    } catch (err) {
      toast.error(
        err?.response?.data?.message || "Unable to save shop profile."
      );
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <Skeleton className="h-96 max-w-3xl" />;

  return (
    <div className="max-w-3xl space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="font-montserrat text-[10px] font-semibold uppercase tracking-[0.2em] text-[#B85A3A]">
            Public Storefront
          </span>
          <h1 className="mt-1 font-cormorant text-4xl font-semibold text-[#1E3557]">
            Studio Profile
          </h1>
          <p className="mt-1 text-sm text-[#1E3557]/75">
            Introduce your studio, craft specialization, and story to customers.
          </p>
        </div>

        <Badge variant={isPublished ? "brass" : "secondary"}>
          <ShieldCheck className="h-3.5 w-3.5" />
          {isPublished ? "Published on Storefront" : "Draft"}
        </Badge>
      </div>

      <form
        onSubmit={handleSubmit}
        className="space-y-5 rounded-md border border-[#1E3557]/12 bg-[#EFE5D3]/60 p-6 sm:p-8"
      >
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label htmlFor="shopName">Studio / Shop Name *</Label>
            <Input
              id="shopName"
              name="shopName"
              value={form.shopName}
              onChange={handleChange}
              required
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="tagline">Short Tagline</Label>
            <Input
              id="tagline"
              name="tagline"
              value={form.tagline}
              onChange={handleChange}
              placeholder="e.g. Earthbound Pottery & Carved Wood"
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="specialties">
            Craft Specializations (comma-separated)
          </Label>
          <Input
            id="specialties"
            name="specialties"
            value={form.specialties}
            onChange={handleChange}
            placeholder="Pottery & Ceramics, Terracotta Planters"
          />
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="space-y-1.5">
            <Label htmlFor="city">City</Label>
            <Input
              id="city"
              name="city"
              value={form.city}
              onChange={handleChange}
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="state">State</Label>
            <Input
              id="state"
              name="state"
              value={form.state}
              onChange={handleChange}
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="phone">Contact Phone</Label>
            <Input
              id="phone"
              name="phone"
              value={form.phone}
              onChange={handleChange}
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="description">Short Introduction *</Label>
          <Textarea
            id="description"
            name="description"
            rows={3}
            value={form.description}
            onChange={handleChange}
            required
          />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="story">Studio Craft Story</Label>
          <Textarea
            id="story"
            name="story"
            rows={4}
            value={form.story}
            onChange={handleChange}
            placeholder="Share how your studio began and your creative process..."
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="profileImage">Studio Portrait / Image</Label>
          {currentImage && (
            <img
              src={currentImage}
              alt="Studio portrait"
              className="h-24 w-24 rounded-sm object-cover border border-[#1E3557]/15"
            />
          )}
          <Input
            id="profileImage"
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={(e) => setImageFile(e.target.files?.[0] || null)}
          />
        </div>

        <Button type="submit" size="lg" disabled={saving}>
          {saving ? "Saving..." : "Save Studio Profile"}
        </Button>
      </form>
    </div>
  );
}

export default ShopProfile;
