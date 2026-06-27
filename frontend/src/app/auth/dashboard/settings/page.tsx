"use client";

import { useTheme } from "next-themes";
import PurchaseModal from "./purchaseModal";
import { ChangeEvent, useEffect, useRef, useState } from "react";
import { Save, Camera, Moon, Sun, Monitor } from "lucide-react";
import { useIsClient } from "@/src/hooks/use-is-client";
import { useAuth } from "@/src/context/AuthContext";
import { api, getApiErrorMessage } from "@/src/lib/api-client";
import { dashboardBtnSecondary, dashboardInput } from "@/src/lib/dashboard-card";

const themeOptions = [
  { value: "light", label: "Light", icon: Sun },
  { value: "dark", label: "Dark", icon: Moon },
  { value: "system", label: "System", icon: Monitor },
] as const;

export default function SettingsPage() {
  const { theme, setTheme } = useTheme();
  const mounted = useIsClient();
  const activeTheme = mounted ? (theme ?? "system") : "system";
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [profileImage, setProfileImage] = useState<string>(
    "https://ui-avatars.com/api/?name=Kevin"
  );
  const { user, loading } = useAuth();
  const [fullName, setFullName] = useState("");
  const [emailVal, setEmailVal] = useState("");
  const [phone, setPhone] = useState("");
  const [saving, setSaving] = useState(false);
  const [showPurchaseModal, setShowPurchaseModal] = useState(false);

  useEffect(() => {
    if (user) {
      setFullName(user.name || "");
      setEmailVal(user.email || "");
      setPhone((user as any).phone || "");
      setProfileImage((user as any).avatar || profileImage);
    }
    return () => {
      if (profileImage.startsWith("blob:")) {
        URL.revokeObjectURL(profileImage);
      }
    };
  }, [profileImage]);

  const handleUploadClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const imageUrl = URL.createObjectURL(file);
    setProfileImage(imageUrl);
  };

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Settings</h1>
          <p className="mt-2 text-muted">
            Manage your profile and appearance preferences.
          </p>
        </div>

        {user?.role === "admin" && (
          <button
            type="button"
            onClick={() => setShowPurchaseModal(true)}
            className={dashboardBtnSecondary}
          >
            Purchase Plan
          </button>
        )}
      </div>

      <div className="dashboard-card-lg">
        <h2 className="mb-6 text-xl font-semibold text-card-foreground">
          Profile Information
        </h2>

        <div className="mb-8 flex items-center gap-6">
          <div className="relative">
            <img
              src={profileImage}
              alt="profile"
              className="h-24 w-24 rounded-full object-cover shadow-[var(--input-glow)]"
            />
            <button
              type="button"
              onClick={handleUploadClick}
              className="absolute bottom-0 right-0 rounded-full bg-accent p-2 text-white"
            >
              <Camera size={16} />
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={handleFileChange}
            />
          </div>

          <div>
            <h3 className="font-semibold text-card-foreground">Profile Picture</h3>
            <p className="text-sm text-muted">Upload a new profile picture.</p>
          </div>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          <div>
            <label className="mb-2 block text-sm font-medium text-card-foreground">
              Full Name
            </label>
            <input
              type="text"
              placeholder="Full Name"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className={dashboardInput}
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-card-foreground">
              Email
            </label>
            <input
              type="email"
              placeholder="Email"
              value={emailVal}
              onChange={(e) => setEmailVal(e.target.value)}
              className={dashboardInput}
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-card-foreground">
              Phone Number
            </label>
            <input
              type="text"
              placeholder="Phone Number"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className={dashboardInput}
            />
          </div>
        </div>
      </div>

      <div className="dashboard-card-lg">
        <h2 className="mb-6 text-xl font-semibold text-card-foreground">Appearance</h2>

        <p className="mb-3 text-sm font-medium text-card-foreground">Theme</p>
        <div className="grid grid-cols-3 gap-3">
          {themeOptions.map(({ value, label, icon: Icon }) => {
            const selected = activeTheme === value;
            return (
              <button
                key={value}
                type="button"
                disabled={!mounted}
                onClick={() => setTheme(value)}
                className={`flex flex-col cursor-pointer items-center gap-2 rounded-xl p-4 transition-all ${
                  selected
                    ? "bg-accent-soft text-accent shadow-[var(--card-glow-hover)]"
                    : "bg-input text-card-foreground shadow-[var(--input-glow)] hover:shadow-[var(--input-glow-focus)]"
                }`}
              >
                <Icon size={22} />
                <span className="text-sm font-medium">{label}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="flex justify-end items-center gap-3">
        <button
          type="button"
          onClick={async () => {
            setSaving(true);
            try {
              const body: any = { name: fullName, email: emailVal, phone };
              // allow uploading image via client blob URL is not supported here; backend file upload is needed
              await api.put("/me", body);
              // refresh auth user
              const res = await api.get("/me");
              if (res && res.success && res.user) {
                // update local storage via existing helper
                // setAuthUserFromBackend is internal to auth-storage; use api to refetch; AuthContext will update on mount only, so just reload page
                window.location.reload();
              }
            } catch (err) {
              console.error(getApiErrorMessage(err));
            } finally {
              setSaving(false);
            }
          }}
          className="flex items-center gap-2 cursor-pointer rounded-xl bg-accent px-6 py-3 text-white transition-all hover:opacity-90 hover:shadow-lg"
        >
          <Save size={18} />
          {saving ? "Saving..." : "Save Changes"}
        </button>
      </div>

      {showPurchaseModal && (
        <PurchaseModal
          onClose={() => setShowPurchaseModal(false)}
          onSuccess={() => {
            setShowPurchaseModal(false);
            alert("Payment successful");
            // optionally reload or refresh department data
          }}
        />
      )}
    </div>
  );
}
