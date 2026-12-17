import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { toast } from "sonner";
import { MapPin, Plus, Trash2, CheckCircle2, Bell, Lock, User } from "lucide-react";

import { useAuth } from "@/context/useAuth";
import {
  getMyAddresses,
  addAddress,
  setDefaultAddress,
  deleteAddress,
  changePassword,
  getNotifications,
  markNotificationRead,
  markAllNotificationsRead,
} from "@/services/userService";
import { formatDate } from "@/utils/formatDate";
import { PageTransition } from "@/components/common/MotionPrimitives";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

function Profile() {
  const { user, updateProfile, logout } = useAuth();

  const [name, setName] = useState(user?.name || "");
  const [savingProfile, setSavingProfile] = useState(false);

  const [addresses, setAddresses] = useState([]);
  const [showAddressForm, setShowAddressForm] = useState(false);
  const [addrForm, setAddrForm] = useState({
    fullName: user?.name || "",
    phone: "",
    addressLine: "",
    landmark: "",
    city: "",
    state: "",
    pincode: "",
    addressType: "home",
  });

  const [pwForm, setPwForm] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });
  const [savingPw, setSavingPw] = useState(false);

  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);

  const loadAddresses = async () => {
    try {
      const res = await getMyAddresses();
      setAddresses(res?.addresses || []);
    } catch {
      // ignore
    }
  };

  const loadNotifications = async () => {
    try {
      const res = await getNotifications({ limit: 20 });
      setNotifications(res?.notifications || []);
      setUnreadCount(res?.unreadCount || 0);
    } catch {
      // ignore
    }
  };

  useEffect(() => {
    let active = true;
    getMyAddresses()
      .then((res) => {
        if (active) setAddresses(res?.addresses || []);
      })
      .catch(() => {});
    getNotifications({ limit: 20 })
      .then((res) => {
        if (active) {
          setNotifications(res?.notifications || []);
          setUnreadCount(res?.unreadCount || 0);
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const handleProfileSave = async (e) => {
    e.preventDefault();
    try {
      setSavingProfile(true);
      await updateProfile({ name });
      toast.success("Profile updated successfully.");
    } catch (err) {
      toast.error(err?.response?.data?.message || "Unable to update profile.");
    } finally {
      setSavingProfile(false);
    }
  };

  const handleAddAddress = async (e) => {
    e.preventDefault();
    try {
      await addAddress(addrForm);
      toast.success("Address added.");
      setShowAddressForm(false);
      setAddrForm({
        fullName: user?.name || "",
        phone: "",
        addressLine: "",
        landmark: "",
        city: "",
        state: "",
        pincode: "",
        addressType: "home",
      });
      loadAddresses();
    } catch (err) {
      toast.error(err?.response?.data?.message || "Unable to save address.");
    }
  };

  const handleSetDefault = async (id) => {
    try {
      await setDefaultAddress(id);
      toast.success("Default address updated.");
      loadAddresses();
    } catch {
      toast.error("Unable to update default address.");
    }
  };

  const handleDeleteAddress = async (id) => {
    try {
      await deleteAddress(id);
      toast.success("Address deleted.");
      loadAddresses();
    } catch {
      toast.error("Unable to delete address.");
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
      toast.success("Password changed successfully.");
      setPwForm({ currentPassword: "", newPassword: "", confirmPassword: "" });
    } catch (err) {
      toast.error(err?.response?.data?.message || "Unable to update password.");
    } finally {
      setSavingPw(false);
    }
  };

  const handleMarkRead = async (id) => {
    await markNotificationRead(id);
    loadNotifications();
  };

  const handleMarkAllRead = async () => {
    await markAllNotificationsRead();
    loadNotifications();
  };

  return (
    <PageTransition>
      <main className="bg-[#F7F1E5] py-14">
        <div className="mx-auto w-[min(1080px,92%)] space-y-8">
          <header className="flex flex-wrap items-center justify-between gap-4 border-b border-[#1E3557]/12 pb-6">
            <div>
              <span className="font-montserrat text-[11px] font-semibold uppercase tracking-[0.2em] text-[#B85A3A]">
                Customer Account
              </span>
              <h1 className="mt-1 font-cormorant text-4xl font-semibold text-[#1E3557]">
                Welcome, {user?.name}
              </h1>
              <p className="text-sm text-[#1E3557]/75">{user?.email}</p>
            </div>
            <div className="flex flex-wrap gap-2.5">
              <Button asChild variant="secondary" size="sm">
                <Link to="/my-orders">My Orders</Link>
              </Button>
              <Button asChild variant="outline" size="sm">
                <Link to="/wishlist">Wishlist</Link>
              </Button>
              <Button variant="ghost" size="sm" onClick={logout}>
                Sign Out
              </Button>
            </div>
          </header>

          <Tabs defaultValue="profile">
            <TabsList className="flex-wrap">
              <TabsTrigger value="profile">
                <User className="mr-1.5 h-3.5 w-3.5" /> Profile
              </TabsTrigger>
              <TabsTrigger value="addresses">
                <MapPin className="mr-1.5 h-3.5 w-3.5" /> Addresses ({addresses.length})
              </TabsTrigger>
              <TabsTrigger value="security">
                <Lock className="mr-1.5 h-3.5 w-3.5" /> Password
              </TabsTrigger>
              <TabsTrigger value="notifications">
                <Bell className="mr-1.5 h-3.5 w-3.5" /> Notifications{" "}
                {unreadCount > 0 ? `(${unreadCount})` : ""}
              </TabsTrigger>
            </TabsList>

            <TabsContent value="profile" className="mt-6">
              <form
                onSubmit={handleProfileSave}
                className="max-w-lg space-y-4 rounded-md border border-[#1E3557]/12 bg-[#EFE5D3]/60 p-6"
              >
                <h2 className="font-cormorant text-2xl font-semibold">
                  Personal Details
                </h2>
                <div className="space-y-1.5">
                  <Label htmlFor="profile-name">Full Name</Label>
                  <Input
                    id="profile-name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                  />
                </div>
                <div className="space-y-1.5">
                  <Label>Email Address</Label>
                  <Input value={user?.email || ""} disabled />
                </div>
                <Button type="submit" disabled={savingProfile}>
                  {savingProfile ? "Saving..." : "Save Changes"}
                </Button>
              </form>
            </TabsContent>

            <TabsContent value="addresses" className="mt-6 space-y-5">
              <div className="flex items-center justify-between">
                <h2 className="font-cormorant text-2xl font-semibold">
                  Saved Delivery Addresses
                </h2>
                <Button
                  size="sm"
                  onClick={() => setShowAddressForm((p) => !p)}
                >
                  <Plus className="h-4 w-4" />
                  {showAddressForm ? "Close Form" : "Add Address"}
                </Button>
              </div>

              {showAddressForm && (
                <form
                  onSubmit={handleAddAddress}
                  className="space-y-4 rounded-md border border-[#1E3557]/12 bg-[#EFE5D3]/75 p-6"
                >
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div className="space-y-1.5">
                      <Label>Full Name</Label>
                      <Input
                        value={addrForm.fullName}
                        onChange={(e) =>
                          setAddrForm({ ...addrForm, fullName: e.target.value })
                        }
                        required
                      />
                    </div>
                    <div className="space-y-1.5">
                      <Label>10-Digit Phone</Label>
                      <Input
                        value={addrForm.phone}
                        onChange={(e) =>
                          setAddrForm({
                            ...addrForm,
                            phone: e.target.value.replace(/\D/g, "").slice(0, 10),
                          })
                        }
                        required
                      />
                    </div>
                  </div>
                  <div className="space-y-1.5">
                    <Label>Address Line</Label>
                    <Input
                      value={addrForm.addressLine}
                      onChange={(e) =>
                        setAddrForm({ ...addrForm, addressLine: e.target.value })
                      }
                      required
                    />
                  </div>
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                    <div className="space-y-1.5">
                      <Label>City</Label>
                      <Input
                        value={addrForm.city}
                        onChange={(e) =>
                          setAddrForm({ ...addrForm, city: e.target.value })
                        }
                        required
                      />
                    </div>
                    <div className="space-y-1.5">
                      <Label>State</Label>
                      <Input
                        value={addrForm.state}
                        onChange={(e) =>
                          setAddrForm({ ...addrForm, state: e.target.value })
                        }
                        required
                      />
                    </div>
                    <div className="space-y-1.5">
                      <Label>PIN Code</Label>
                      <Input
                        value={addrForm.pincode}
                        onChange={(e) =>
                          setAddrForm({
                            ...addrForm,
                            pincode: e.target.value.replace(/\D/g, "").slice(0, 6),
                          })
                        }
                        required
                      />
                    </div>
                  </div>
                  <Button type="submit">Save Address</Button>
                </form>
              )}

              {addresses.length === 0 ? (
                <p className="text-sm text-[#1E3557]/75">
                  No saved addresses yet.
                </p>
              ) : (
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  {addresses.map((addr) => (
                    <div
                      key={addr._id}
                      className="flex flex-col justify-between rounded-md border border-[#1E3557]/12 bg-[#EFE5D3]/60 p-5"
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2">
                          <strong className="text-base text-[#1E3557]">
                            {addr.fullName}
                          </strong>
                          {addr.isDefault && (
                            <Badge variant="brass">
                              <CheckCircle2 className="h-3 w-3" /> Default
                            </Badge>
                          )}
                        </div>
                        <p className="mt-2 text-sm text-[#1E3557]/80">
                          {addr.addressLine}
                        </p>
                        <p className="text-sm text-[#1E3557]/80">
                          {addr.city}, {addr.state} — {addr.pincode}
                        </p>
                        <p className="mt-1 text-xs text-[#1E3557]/70">
                          Phone: {addr.phone}
                        </p>
                      </div>

                      <div className="mt-4 flex items-center gap-2 pt-3 border-t border-[#1E3557]/10">
                        {!addr.isDefault && (
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => handleSetDefault(addr._id)}
                          >
                            Set Default
                          </Button>
                        )}
                        <Button
                          size="sm"
                          variant="ghost"
                          className="text-[#964428]"
                          onClick={() => handleDeleteAddress(addr._id)}
                        >
                          <Trash2 className="h-4 w-4" /> Remove
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </TabsContent>

            <TabsContent value="security" className="mt-6">
              <form
                onSubmit={handlePasswordChange}
                className="max-w-lg space-y-4 rounded-md border border-[#1E3557]/12 bg-[#EFE5D3]/60 p-6"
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
            </TabsContent>

            <TabsContent value="notifications" className="mt-6 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="font-cormorant text-2xl font-semibold">
                  Your Notifications
                </h2>
                {unreadCount > 0 && (
                  <Button size="sm" variant="outline" onClick={handleMarkAllRead}>
                    Mark All Read
                  </Button>
                )}
              </div>

              {notifications.length === 0 ? (
                <p className="text-sm text-[#1E3557]/75">No notifications yet.</p>
              ) : (
                <div className="space-y-3">
                  {notifications.map((n) => (
                    <div
                      key={n._id}
                      className={`flex items-start justify-between gap-4 rounded-md border p-4 ${
                        n.isRead
                          ? "border-[#1E3557]/10 bg-[#EFE5D3]/45"
                          : "border-[#B85A3A]/35 bg-[#EFE5D3]"
                      }`}
                    >
                      <div>
                        <p className="font-semibold text-[#1E3557]">{n.title}</p>
                        <p className="mt-1 text-sm text-[#1E3557]/80">
                          {n.message}
                        </p>
                        <p className="mt-1 text-xs text-[#1E3557]/55">
                          {formatDate(n.createdAt)}
                        </p>
                      </div>
                      {!n.isRead && (
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => handleMarkRead(n._id)}
                        >
                          Mark Read
                        </Button>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </TabsContent>
          </Tabs>
        </div>
      </main>
    </PageTransition>
  );
}

export default Profile;
