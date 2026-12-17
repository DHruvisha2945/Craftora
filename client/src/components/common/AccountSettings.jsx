import { useState } from "react";
import { toast } from "sonner";
import { useAuth } from "@/context/useAuth";
import { changePassword } from "@/services/userService";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

function AccountSettings({ title = "Account Settings" }) {
  const { user, updateProfile } = useAuth();
  const [name, setName] = useState(user?.name || "");
  const [savingName, setSavingName] = useState(false);

  const [pwForm, setPwForm] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });
  const [savingPw, setSavingPw] = useState(false);

  const handleSaveName = async (e) => {
    e.preventDefault();
    try {
      setSavingName(true);
      await updateProfile({ name });
      toast.success("Account name updated.");
    } catch (err) {
      toast.error(err?.response?.data?.message || "Unable to update profile.");
    } finally {
      setSavingName(false);
    }
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    if (pwForm.newPassword !== pwForm.confirmPassword) {
      toast.error("New passwords do not match.");
      return;
    }
    try {
      setSavingPw(true);
      await changePassword({
        currentPassword: pwForm.currentPassword,
        newPassword: pwForm.newPassword,
      });
      toast.success("Password updated.");
      setPwForm({ currentPassword: "", newPassword: "", confirmPassword: "" });
    } catch (err) {
      toast.error(
        err?.response?.data?.message || "Unable to update password."
      );
    } finally {
      setSavingPw(false);
    }
  };

  return (
    <div className="max-w-2xl space-y-8">
      <div>
        <span className="font-montserrat text-[10px] font-semibold uppercase tracking-[0.2em] text-[#B85A3A]">
          Security & Profile
        </span>
        <h1 className="mt-1 font-cormorant text-4xl font-semibold text-[#1E3557]">
          {title}
        </h1>
      </div>

      <form
        onSubmit={handleSaveName}
        className="space-y-4 rounded-md border border-[#1E3557]/12 bg-[#EFE5D3]/60 p-6"
      >
        <h2 className="font-cormorant text-2xl font-semibold">Profile</h2>
        <div className="space-y-1.5">
          <Label>Display Name</Label>
          <Input
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />
        </div>
        <div className="space-y-1.5">
          <Label>Email</Label>
          <Input value={user?.email || ""} disabled />
        </div>
        <Button type="submit" disabled={savingName}>
          {savingName ? "Saving..." : "Save Profile"}
        </Button>
      </form>

      <form
        onSubmit={handlePasswordChange}
        className="space-y-4 rounded-md border border-[#1E3557]/12 bg-[#EFE5D3]/60 p-6"
      >
        <h2 className="font-cormorant text-2xl font-semibold">
          Change Password
        </h2>
        <div className="space-y-1.5">
          <Label>Current Password</Label>
          <Input
            type="password"
            value={pwForm.currentPassword}
            onChange={(e) =>
              setPwForm({ ...pwForm, currentPassword: e.target.value })
            }
            required
          />
        </div>
        <div className="space-y-1.5">
          <Label>New Password</Label>
          <Input
            type="password"
            value={pwForm.newPassword}
            onChange={(e) =>
              setPwForm({ ...pwForm, newPassword: e.target.value })
            }
            minLength={6}
            required
          />
        </div>
        <div className="space-y-1.5">
          <Label>Confirm New Password</Label>
          <Input
            type="password"
            value={pwForm.confirmPassword}
            onChange={(e) =>
              setPwForm({ ...pwForm, confirmPassword: e.target.value })
            }
            required
          />
        </div>
        <Button type="submit" disabled={savingPw}>
          {savingPw ? "Updating..." : "Update Password"}
        </Button>
      </form>
    </div>
  );
}

export default AccountSettings;
