"use client";

import React, { useState, useTransition, useEffect, useRef } from "react";
import { User as UserIcon, Shield, Eye, Palette, Trash2, Move, ZoomIn, Check, AlertTriangle, ArrowLeft } from "lucide-react";
import { updateProfileAction, changePasswordAction, deleteAccountAction } from "@/app/actions";
import { useRouter } from "next/navigation";

interface SettingsClientProps {
  user: {
    id: string;
    username: string;
    email: string;
    profile: {
      displayName: string;
      bio: string;
      avatarUrl: string;
      coverUrl: string | null;
    } | null;
  };
}

type TabType = "profile" | "security" | "privacy" | "display" | "danger";

type ThemeType = "purple" | "pink" | "emerald" | "cyan";

export default function SettingsClient({ user }: SettingsClientProps) {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<TabType>("profile");
  const [mobileShowContent, setMobileShowContent] = useState(false);
  
  // --- PROFILE TAB STATES ---
  const initialDisplayName = user.profile?.displayName || user.username;
  const initialBio = user.profile?.bio || "";
  const initialAvatarUrl = user.profile?.avatarUrl || "";
  const initialCoverUrl = user.profile?.coverUrl || "";

  const [displayName, setDisplayName] = useState(initialDisplayName);
  const [bio, setBio] = useState(initialBio);
  const [avatarUrl, setAvatarUrl] = useState(initialAvatarUrl);
  const [coverUrl, setCoverUrl] = useState(initialCoverUrl);
  
  // Image Crop states
  const [rawImageSrc, setRawImageSrc] = useState<string | null>(null);
  const [zoom, setZoom] = useState(1);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
  
  const [profileError, setProfileError] = useState<string | null>(null);
  const [profileSuccess, setProfileSuccess] = useState(false);
  const [isProfilePending, startProfileTransition] = useTransition();
  
  const imageRef = useRef<HTMLImageElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);

  // --- SECURITY TAB STATES ---
  const [oldPassword, setOldPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [securityError, setSecurityError] = useState<string | null>(null);
  const [securitySuccess, setSecuritySuccess] = useState<string | null>(null);
  const [isSecurityPending, startSecurityTransition] = useTransition();

  // --- PRIVACY TAB STATES ---
  const [readReceipts, setReadReceipts] = useState(true);
  const [dmNotifications, setDmNotifications] = useState(true);

  // --- DISPLAY TAB STATES ---
  const [accentTheme, setAccentTheme] = useState<ThemeType>("purple");
  const [glowStrength, setGlowStrength] = useState<"low" | "medium" | "high">("medium");

  // --- DANGER ZONE STATES ---
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [isDeletePending, startDeleteTransition] = useTransition();
  const [deleteError, setDeleteError] = useState<string | null>(null);

  // Check if profile form is dirty
  const isProfileDirty = 
    displayName !== initialDisplayName || 
    bio !== initialBio || 
    avatarUrl !== initialAvatarUrl || 
    coverUrl !== initialCoverUrl || 
    rawImageSrc !== null;

  // Load local settings on mount
  useEffect(() => {
    if (typeof window !== "undefined") {
      // Read Receipts
      const savedReadReceipts = localStorage.getItem("nebula_read_receipts");
      if (savedReadReceipts !== null) {
        setReadReceipts(savedReadReceipts === "true");
      }
      
      // DM Notifications
      const savedDmNotifications = localStorage.getItem("nebula_dm_notifications");
      if (savedDmNotifications !== null) {
        setDmNotifications(savedDmNotifications === "true");
      }
      
      // Theme Accent
      const savedTheme = localStorage.getItem("nebula_accent_theme") as ThemeType;
      if (savedTheme) {
        setAccentTheme(savedTheme);
      }

      // Glow Strength
      const savedGlow = localStorage.getItem("nebula_glow_strength") as "low" | "medium" | "high";
      if (savedGlow) {
        setGlowStrength(savedGlow);
      }
    }
  }, []);

  // Update root CSS Variables when theme changes
  useEffect(() => {
    if (typeof window !== "undefined") {
      const root = document.documentElement;
      
      const themeConfigs = {
        purple: {
          color: "#8b5cf6",
          rgb: "139, 92, 246",
          grad: "linear-gradient(135deg, #6366f1, #a855f7, #ec4899)",
          gradHover: "linear-gradient(135deg, #4f46e5, #9333ea, #db2777)",
          glow: "rgba(139, 92, 246, 0.3)"
        },
        pink: {
          color: "#ec4899",
          rgb: "236, 72, 153",
          grad: "linear-gradient(135deg, #a855f7, #ec4899, #f43f5e)",
          gradHover: "linear-gradient(135deg, #9333ea, #db2777, #e11d48)",
          glow: "rgba(236, 72, 153, 0.3)"
        },
        emerald: {
          color: "#10b981",
          rgb: "16, 185, 129",
          grad: "linear-gradient(135deg, #10b981, #059669, #34d399)",
          gradHover: "linear-gradient(135deg, #059669, #047857, #059669)",
          glow: "rgba(16, 185, 129, 0.3)"
        },
        cyan: {
          color: "#06b6d4",
          rgb: "6, 182, 212",
          grad: "linear-gradient(135deg, #06b6d4, #0891b2, #22d3ee)",
          gradHover: "linear-gradient(135deg, #0891b2, #0e7490, #0891b2)",
          glow: "rgba(6, 182, 212, 0.3)"
        }
      };

      const config = themeConfigs[accentTheme];
      root.style.setProperty("--accent-color", config.color);
      root.style.setProperty("--accent-color-rgb", config.rgb);
      root.style.setProperty("--accent-gradient", config.grad);
      root.style.setProperty("--accent-gradient-hover", config.gradHover);

      // Adjust glow based on strength
      let glowColor = config.glow;
      if (glowStrength === "low") {
        glowColor = "rgba(0, 0, 0, 0)";
      } else if (glowStrength === "high") {
        glowColor = `rgba(${config.rgb}, 0.5)`;
      }
      root.style.setProperty("--border-color-glow", glowColor);

      // Persist to local storage
      localStorage.setItem("nebula_accent_theme", accentTheme);
      localStorage.setItem("nebula_glow_strength", glowStrength);
    }
  }, [accentTheme, glowStrength]);

  // Handle Privacy Toggles
  const handleToggleReadReceipts = () => {
    const nextVal = !readReceipts;
    setReadReceipts(nextVal);
    localStorage.setItem("nebula_read_receipts", String(nextVal));
  };

  const handleToggleDmNotifications = () => {
    const nextVal = !dmNotifications;
    setDmNotifications(nextVal);
    localStorage.setItem("nebula_dm_notifications", String(nextVal));
  };

  // --- CROPPER HANDLERS ---
  const handleAvatarFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 2 * 1024 * 1024) {
      setProfileError("ขนาดรูปภาพต้องไม่เกิน 2MB");
      return;
    }

    const reader = new FileReader();
    reader.onloadend = () => {
      setRawImageSrc(reader.result as string);
      setZoom(1);
      setOffset({ x: 0, y: 0 });
      setProfileError(null);
    };
    reader.readAsDataURL(file);
  };

  const handleCoverFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 2 * 1024 * 1024) {
      setProfileError("ขนาดรูปภาพหน้าปกต้องไม่เกิน 2MB");
      return;
    }

    const reader = new FileReader();
    reader.onloadend = () => {
      setCoverUrl(reader.result as string);
      setProfileError(null);
    };
    reader.readAsDataURL(file);
  };

  const handleMouseDown = (e: React.MouseEvent) => {
    if (!rawImageSrc) return;
    e.preventDefault();
    setIsDragging(true);
    setDragStart({ x: e.clientX - offset.x, y: e.clientY - offset.y });
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDragging) return;
    setOffset({
      x: e.clientX - dragStart.x,
      y: e.clientY - dragStart.y,
    });
  };

  const handleMouseUpOrLeave = () => {
    setIsDragging(false);
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    if (!rawImageSrc) return;
    setIsDragging(true);
    setDragStart({
      x: e.touches[0].clientX - offset.x,
      y: e.touches[0].clientY - offset.y,
    });
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (!isDragging) return;
    setOffset({
      x: e.touches[0].clientX - dragStart.x,
      y: e.touches[0].clientY - dragStart.y,
    });
  };

  // --- SAVE PROFILE ---
  const handleSaveProfile = () => {
    if (!displayName.trim()) {
      setProfileError("ชื่อแสดงห้ามเป็นค่าว่าง");
      return;
    }

    setProfileError(null);
    setProfileSuccess(false);

    const executeSave = (finalAvatar: string) => {
      startProfileTransition(async () => {
        const res = await updateProfileAction(displayName, bio, finalAvatar, coverUrl);
        if (res?.error) {
          setProfileError(res.error);
        } else {
          setProfileSuccess(true);
          setRawImageSrc(null);
          // Auto fade success message
          setTimeout(() => setProfileSuccess(false), 3000);
          router.refresh();
        }
      });
    };

    if (rawImageSrc) {
      const canvas = document.createElement("canvas");
      canvas.width = 200;
      canvas.height = 200;
      const ctx = canvas.getContext("2d");
      
      if (!ctx) {
        setProfileError("ไม่สามารถประมวลผลรูปภาพได้");
        return;
      }

      const img = new Image();
      img.src = rawImageSrc;
      img.onload = () => {
        ctx.clearRect(0, 0, 200, 200);
        
        let renderWidth = 200;
        let renderHeight = 200;
        const imgRatio = img.width / img.height;
        
        if (imgRatio > 1) {
          renderWidth = 200 * imgRatio;
        } else {
          renderHeight = 200 / imgRatio;
        }

        const scaledWidth = renderWidth * zoom;
        const scaledHeight = renderHeight * zoom;

        const cropX = (200 - scaledWidth) / 2 + offset.x * 1.25;
        const cropY = (200 - scaledHeight) / 2 + offset.y * 1.25;

        ctx.drawImage(img, cropX, cropY, scaledWidth, scaledHeight);
        const croppedBase64 = canvas.toDataURL("image/jpeg", 0.85);
        setAvatarUrl(croppedBase64);
        executeSave(croppedBase64);
      };
    } else {
      executeSave(avatarUrl);
    }
  };

  const handleCancelProfileEdit = () => {
    setDisplayName(initialDisplayName);
    setBio(initialBio);
    setAvatarUrl(initialAvatarUrl);
    setCoverUrl(initialCoverUrl);
    setRawImageSrc(null);
    setProfileError(null);
  };

  // --- SAVE PASSWORD ---
  const handleSavePassword = (e: React.FormEvent) => {
    e.preventDefault();
    setSecurityError(null);
    setSecuritySuccess(null);

    if (!oldPassword || !newPassword || !confirmPassword) {
      setSecurityError("กรุณากรอกข้อมูลให้ครบถ้วน");
      return;
    }

    if (newPassword.length < 6) {
      setSecurityError("รหัสผ่านใหม่ต้องมีความยาวอย่างน้อย 6 ตัวอักษร");
      return;
    }

    if (newPassword !== confirmPassword) {
      setSecurityError("รหัสผ่านใหม่และการยืนยันรหัสผ่านไม่ตรงกัน");
      return;
    }

    const formData = new FormData();
    formData.append("oldPassword", oldPassword);
    formData.append("newPassword", newPassword);
    formData.append("confirmPassword", confirmPassword);

    startSecurityTransition(async () => {
      const res = await changePasswordAction(null, formData);
      if (res?.error) {
        setSecurityError(res.error);
      } else if (res?.success) {
        setSecuritySuccess(res.success);
        setOldPassword("");
        setNewPassword("");
        setConfirmPassword("");
        // Fade success
        setTimeout(() => setSecuritySuccess(null), 4000);
      }
    });
  };

  // --- DELETE ACCOUNT ---
  const handleDeleteAccount = () => {
    setDeleteError(null);
    startDeleteTransition(async () => {
      const res = await deleteAccountAction();
      if (res?.error) {
        setDeleteError(res.error);
      } else {
        router.push("/login");
      }
    });
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "24px", width: "100%", maxWidth: "900px", margin: "0 auto", padding: "16px 0" }}>
      <div>
        <h1 style={{ fontSize: "2rem", fontWeight: 700, marginBottom: "8px", background: "var(--accent-gradient)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>
          ตั้งค่าระบบ
        </h1>
        <p style={{ color: "var(--text-secondary)", fontSize: "0.95rem" }}>
          จัดการบัญชี ข้อมูลส่วนตัว ธีมสีแอป และความปลอดภัยของคุณ
        </p>
      </div>

      {/* Main Container Layout */}
      <div className={`glass-card settings-card ${mobileShowContent ? "show-content" : "show-tabs"}`}>
        
        {/* Navigation Sidebar (Left) */}
        <div className="settings-tabs">
          <button 
            onClick={() => { setActiveTab("profile"); setMobileShowContent(true); }}
            className={`cursor-pointer ${activeTab === "profile" ? "active" : ""}`}
            style={{
              display: "flex",
              alignItems: "center",
              gap: "12px",
              padding: "12px 16px",
              borderRadius: "var(--radius-sm)",
              border: "none",
              background: activeTab === "profile" ? "rgba(139, 92, 246, 0.1)" : "transparent",
              color: activeTab === "profile" ? "var(--accent-color)" : "var(--text-secondary)",
              fontWeight: activeTab === "profile" ? 600 : 500,
              textAlign: "left",
              fontSize: "0.95rem",
              transition: "var(--transition-smooth)",
              borderLeft: activeTab === "profile" ? "3px solid var(--accent-color)" : "3px solid transparent",
            }}
          >
            <UserIcon size={18} />
            <span>โปรไฟล์</span>
          </button>
          
          <button 
            onClick={() => { setActiveTab("security"); setMobileShowContent(true); }}
            className={`cursor-pointer ${activeTab === "security" ? "active" : ""}`}
            style={{
              display: "flex",
              alignItems: "center",
              gap: "12px",
              padding: "12px 16px",
              borderRadius: "var(--radius-sm)",
              border: "none",
              background: activeTab === "security" ? "rgba(139, 92, 246, 0.1)" : "transparent",
              color: activeTab === "security" ? "var(--accent-color)" : "var(--text-secondary)",
              fontWeight: activeTab === "security" ? 600 : 500,
              textAlign: "left",
              fontSize: "0.95rem",
              transition: "var(--transition-smooth)",
              borderLeft: activeTab === "security" ? "3px solid var(--accent-color)" : "3px solid transparent",
            }}
          >
            <Shield size={18} />
            <span>ความปลอดภัย</span>
          </button>

          <button 
            onClick={() => { setActiveTab("privacy"); setMobileShowContent(true); }}
            className={`cursor-pointer ${activeTab === "privacy" ? "active" : ""}`}
            style={{
              display: "flex",
              alignItems: "center",
              gap: "12px",
              padding: "12px 16px",
              borderRadius: "var(--radius-sm)",
              border: "none",
              background: activeTab === "privacy" ? "rgba(139, 92, 246, 0.1)" : "transparent",
              color: activeTab === "privacy" ? "var(--accent-color)" : "var(--text-secondary)",
              fontWeight: activeTab === "privacy" ? 600 : 500,
              textAlign: "left",
              fontSize: "0.95rem",
              transition: "var(--transition-smooth)",
              borderLeft: activeTab === "privacy" ? "3px solid var(--accent-color)" : "3px solid transparent",
            }}
          >
            <Eye size={18} />
            <span>ความเป็นส่วนตัว</span>
          </button>

          <button 
            onClick={() => { setActiveTab("display"); setMobileShowContent(true); }}
            className={`cursor-pointer ${activeTab === "display" ? "active" : ""}`}
            style={{
              display: "flex",
              alignItems: "center",
              gap: "12px",
              padding: "12px 16px",
              borderRadius: "var(--radius-sm)",
              border: "none",
              background: activeTab === "display" ? "rgba(139, 92, 246, 0.1)" : "transparent",
              color: activeTab === "display" ? "var(--accent-color)" : "var(--text-secondary)",
              fontWeight: activeTab === "display" ? 600 : 500,
              textAlign: "left",
              fontSize: "0.95rem",
              transition: "var(--transition-smooth)",
              borderLeft: activeTab === "display" ? "3px solid var(--accent-color)" : "3px solid transparent",
            }}
          >
            <Palette size={18} />
            <span>การแสดงผล & ธีม</span>
          </button>

          <div style={{ flex: 1 }} />

          <button 
            onClick={() => { setActiveTab("danger"); setMobileShowContent(true); }}
            className={`cursor-pointer ${activeTab === "danger" ? "active" : ""}`}
            style={{
              display: "flex",
              alignItems: "center",
              gap: "12px",
              padding: "12px 16px",
              borderRadius: "var(--radius-sm)",
              border: "none",
              background: activeTab === "danger" ? "rgba(239, 68, 68, 0.05)" : "transparent",
              color: activeTab === "danger" ? "var(--danger-color)" : "var(--text-secondary)",
              fontWeight: activeTab === "danger" ? 600 : 500,
              textAlign: "left",
              fontSize: "0.95rem",
              transition: "var(--transition-smooth)",
              borderLeft: activeTab === "danger" ? "3px solid var(--danger-color)" : "3px solid transparent",
              marginTop: "auto",
            }}
          >
            <Trash2 size={18} />
            <span>โซนอันตราย</span>
          </button>
        </div>

        {/* Content Pane (Right) */}
        <div className="settings-content">
          {/* Back Button for Mobile View */}
          <button 
            type="button" 
            onClick={() => setMobileShowContent(false)}
            className="settings-back-btn btn-secondary"
            style={{ width: "fit-content", padding: "8px 16px", borderRadius: "10px", display: "none" }}
          >
            <ArrowLeft size={16} />
            <span>ย้อนกลับไปเมนูตั้งค่า</span>
          </button>
          
          {/* ================= TAB 1: PROFILE ================= */}
          {activeTab === "profile" && (
            <div style={{ display: "flex", flexDirection: "column", gap: "24px" }}>
              <div>
                <h2 style={{ fontSize: "1.4rem", fontWeight: 700, marginBottom: "4px" }}>ข้อมูลโปรไฟล์</h2>
                <p style={{ color: "var(--text-secondary)", fontSize: "0.9rem" }}>จัดการภาพโปรไฟล์ ภาพหน้าปก และข้อมูลส่วนตัวของคุณ</p>
              </div>

              {/* Cover Photo Editor */}
              <div className="form-group" style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
                <label style={{ fontWeight: 600, fontSize: "0.95rem" }}>รูปภาพหน้าปก</label>
                <div
                  style={{
                    width: "100%",
                    height: "140px",
                    borderRadius: "var(--radius-md)",
                    overflow: "hidden",
                    border: "1px solid var(--border-color)",
                    position: "relative",
                    background: coverUrl ? `url(${coverUrl}) center/cover no-repeat` : "var(--accent-gradient)",
                    transition: "var(--transition-smooth)"
                  }}
                >
                  <div style={{ position: "absolute", bottom: "12px", right: "12px", display: "flex", gap: "8px" }}>
                    <input
                      type="file"
                      id="settings-cover-input"
                      accept="image/*"
                      onChange={handleCoverFileChange}
                      style={{ display: "none" }}
                    />
                    <label 
                      htmlFor="settings-cover-input" 
                      className="btn-secondary cursor-pointer"
                      style={{ padding: "6px 14px", fontSize: "0.8rem", borderRadius: "8px", backdropFilter: "blur(8px)", background: "rgba(0,0,0,0.5)", border: "1px solid rgba(255,255,255,0.1)" }}
                    >
                      แก้ไขหน้าปก
                    </label>
                    {coverUrl && (
                      <button 
                        onClick={() => setCoverUrl("")}
                        className="btn-secondary cursor-pointer" 
                        style={{ padding: "6px 14px", fontSize: "0.8rem", borderRadius: "8px", color: "var(--danger-color)", backdropFilter: "blur(8px)", background: "rgba(239, 68, 68, 0.15)", border: "1px solid rgba(239, 68, 68, 0.3)" }}
                      >
                        ลบออก
                      </button>
                    )}
                  </div>
                </div>
              </div>

              {/* Avatar Upload with Live Crop Preview inline */}
              <div className="form-group" style={{ display: "flex", flexDirection: "column", gap: "10px", marginTop: "10px" }}>
                <label style={{ fontWeight: 600, fontSize: "0.95rem" }}>รูปภาพโปรไฟล์</label>
                
                {rawImageSrc ? (
                  /* Workspace Crop inline */
                  <div style={{ display: "flex", gap: "24px", alignItems: "center", background: "rgba(255,255,255,0.02)", padding: "20px", borderRadius: "var(--radius-md)", border: "1px solid var(--border-color)", flexWrap: "wrap" }}>
                    <div
                      ref={containerRef}
                      onMouseDown={handleMouseDown}
                      onMouseMove={handleMouseMove}
                      onMouseUp={handleMouseUpOrLeave}
                      onMouseLeave={handleMouseUpOrLeave}
                      onTouchStart={handleTouchStart}
                      onTouchMove={handleTouchMove}
                      onTouchEnd={handleMouseUpOrLeave}
                      style={{
                        width: "140px",
                        height: "140px",
                        borderRadius: "50%",
                        overflow: "hidden",
                        position: "relative",
                        cursor: isDragging ? "grabbing" : "grab",
                        border: "3px solid var(--accent-color)",
                        backgroundColor: "#000",
                        boxShadow: "0 0 20px rgba(var(--accent-color-rgb), 0.3)",
                        flexShrink: 0
                      }}
                    >
                      <img
                        ref={imageRef}
                        src={rawImageSrc}
                        alt="Crop Workspace"
                        draggable={false}
                        style={{
                          position: "absolute",
                          top: "50%",
                          left: "50%",
                          transform: `translate(-50%, -50%) translate(${offset.x}px, ${offset.y}px) scale(${zoom})`,
                          transformOrigin: "center center",
                          maxWidth: "none",
                          height: "100%",
                          pointerEvents: "none",
                        }}
                      />
                    </div>
                    
                    <div style={{ display: "flex", flexDirection: "column", gap: "10px", flex: 1, minWidth: "200px" }}>
                      <span style={{ fontSize: "0.85rem", color: "var(--text-muted)", display: "flex", alignItems: "center", gap: "6px" }}>
                        <Move size={14} />
                        ลากขยับรูปเพื่อเปลี่ยนกรอบซูม
                      </span>
                      
                      {/* Zoom controls */}
                      <div style={{ display: "flex", alignItems: "center", gap: "12px", width: "100%" }}>
                        <ZoomIn size={16} style={{ color: "var(--text-secondary)" }} />
                        <input
                          type="range"
                          min="1"
                          max="3"
                          step="0.05"
                          value={zoom}
                          onChange={(e) => setZoom(parseFloat(e.target.value))}
                          style={{
                            flex: 1,
                            accentColor: "var(--accent-color)",
                            height: "4px",
                            borderRadius: "2px",
                            cursor: "pointer",
                          }}
                        />
                        <span style={{ fontSize: "0.8rem", color: "var(--text-secondary)", width: "32px", textAlign: "right" }}>
                          {zoom.toFixed(1)}x
                        </span>
                      </div>
                      
                      <button
                        type="button"
                        onClick={() => setRawImageSrc(null)}
                        className="btn-secondary cursor-pointer"
                        style={{ padding: "6px 12px", fontSize: "0.8rem", borderRadius: "8px", width: "fit-content" }}
                      >
                        เลือกรูปอื่น
                      </button>
                    </div>
                  </div>
                ) : (
                  /* Standard Image selector view */
                  <div style={{ display: "flex", alignItems: "center", gap: "20px" }}>
                    <img 
                      src={avatarUrl} 
                      alt="Avatar Preview" 
                      style={{ width: "90px", height: "90px", borderRadius: "50%", border: "2px solid var(--border-color)", objectFit: "cover" }} 
                    />
                    <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
                      <input
                        type="file"
                        id="settings-avatar-input"
                        accept="image/*"
                        onChange={handleAvatarFileChange}
                        style={{ display: "none" }}
                      />
                      <label 
                        htmlFor="settings-avatar-input" 
                        className="btn-secondary cursor-pointer"
                        style={{ padding: "8px 16px", fontSize: "0.85rem", borderRadius: "10px", display: "inline-block" }}
                      >
                        เปลี่ยนรูปโปรไฟล์
                      </label>
                      <span style={{ fontSize: "0.75rem", color: "var(--text-muted)" }}>รองรับ JPEG, PNG (ไม่เกิน 2MB)</span>
                    </div>
                  </div>
                )}
              </div>

              {/* Text Fields */}
              <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
                <div className="form-group">
                  <label htmlFor="settings-displayName" style={{ display: "block", fontWeight: 600, fontSize: "0.9rem", marginBottom: "6px" }}>
                    ชื่อแสดง (Display Name)
                  </label>
                  <input
                    id="settings-displayName"
                    type="text"
                    className="glass-input"
                    value={displayName}
                    onChange={(e) => setDisplayName(e.target.value)}
                    placeholder="ระบุชื่อแสดงผลของคุณ..."
                    style={{ width: "100%" }}
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="settings-bio" style={{ display: "block", fontWeight: 600, fontSize: "0.9rem", marginBottom: "6px" }}>
                    คำแนะนำตัวเอง (Bio)
                  </label>
                  <textarea
                    id="settings-bio"
                    className="glass-input"
                    value={bio}
                    onChange={(e) => setBio(e.target.value)}
                    placeholder="เขียนแนะนำตัวเองในโปรไฟล์..."
                    style={{ width: "100%", minHeight: "100px", resize: "vertical" }}
                  />
                </div>
              </div>

              {profileError && (
                <div className="auth-error" style={{ padding: "10px", borderRadius: "8px", margin: 0 }}>
                  {profileError}
                </div>
              )}
            </div>
          )}

          {/* ================= TAB 2: SECURITY ================= */}
          {activeTab === "security" && (
            <div style={{ display: "flex", flexDirection: "column", gap: "24px" }}>
              <div>
                <h2 style={{ fontSize: "1.4rem", fontWeight: 700, marginBottom: "4px" }}>ความปลอดภัย</h2>
                <p style={{ color: "var(--text-secondary)", fontSize: "0.9rem" }}>เปลี่ยนรหัสผ่านเพื่อรักษาความปลอดภัยให้กับบัญชีของคุณ</p>
              </div>

              <form onSubmit={handleSavePassword} style={{ display: "flex", flexDirection: "column", gap: "16px", maxWidth: "450px" }}>
                <div className="form-group">
                  <label htmlFor="sec-old" style={{ display: "block", fontWeight: 600, fontSize: "0.9rem", marginBottom: "6px" }}>
                    รหัสผ่านเดิม
                  </label>
                  <input
                    id="sec-old"
                    type="password"
                    className="glass-input"
                    value={oldPassword}
                    onChange={(e) => setOldPassword(e.target.value)}
                    placeholder="กรอกรหัสผ่านปัจจุบัน"
                    required
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="sec-new" style={{ display: "block", fontWeight: 600, fontSize: "0.9rem", marginBottom: "6px" }}>
                    รหัสผ่านใหม่
                  </label>
                  <input
                    id="sec-new"
                    type="password"
                    className="glass-input"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="ความยาวอย่างน้อย 6 ตัวอักษร"
                    required
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="sec-confirm" style={{ display: "block", fontWeight: 600, fontSize: "0.9rem", marginBottom: "6px" }}>
                    ยืนยันรหัสผ่านใหม่
                  </label>
                  <input
                    id="sec-confirm"
                    type="password"
                    className="glass-input"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="กรอกรหัสผ่านใหม่อีกครั้ง"
                    required
                  />
                </div>

                {securityError && (
                  <div className="auth-error" style={{ padding: "10px", borderRadius: "8px", margin: 0 }}>
                    {securityError}
                  </div>
                )}

                {securitySuccess && (
                  <div style={{ display: "flex", alignItems: "center", gap: "8px", backgroundColor: "var(--success-bg)", color: "var(--success-color)", padding: "12px 16px", borderRadius: "8px", fontSize: "0.9rem", border: "1px solid rgba(16, 185, 129, 0.2)" }}>
                    <Check size={16} />
                    <span>{securitySuccess}</span>
                  </div>
                )}

                <button 
                  type="submit" 
                  className="btn-primary cursor-pointer" 
                  style={{ width: "fit-content", padding: "10px 24px", borderRadius: "10px", marginTop: "8px" }}
                  disabled={isSecurityPending}
                >
                  {isSecurityPending ? "กำลังบันทึก..." : "เปลี่ยนรหัสผ่าน"}
                </button>
              </form>
            </div>
          )}

          {/* ================= TAB 3: PRIVACY ================= */}
          {activeTab === "privacy" && (
            <div style={{ display: "flex", flexDirection: "column", gap: "24px" }}>
              <div>
                <h2 style={{ fontSize: "1.4rem", fontWeight: 700, marginBottom: "4px" }}>ความเป็นส่วนตัว & การแจ้งเตือน</h2>
                <p style={{ color: "var(--text-secondary)", fontSize: "0.9rem" }}>ปรับแต่งค่าสิทธิความเป็นส่วนตัวและการแจ้งเตือนในห้องแชท</p>
              </div>

              {/* Preferences list */}
              <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
                
                {/* Toggle 1 */}
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "16px", background: "rgba(255,255,255,0.02)", borderRadius: "var(--radius-md)", border: "1px solid var(--border-color)" }}>
                  <div style={{ display: "flex", flexDirection: "column", gap: "4px" }}>
                    <span style={{ fontWeight: 600, fontSize: "0.95rem" }}>เปิดแสดงสถานะการอ่าน (Read Receipts)</span>
                    <span style={{ fontSize: "0.8rem", color: "var(--text-muted)" }}>ช่วยให้เพื่อนคู่สนทนาเห็นว่าคุณได้อ่านข้อความส่งมาในแชทแล้ว</span>
                  </div>
                  
                  {/* Custom animated switch toggle */}
                  <div 
                    onClick={handleToggleReadReceipts}
                    className="cursor-pointer"
                    style={{
                      width: "48px",
                      height: "26px",
                      borderRadius: "99px",
                      background: readReceipts ? "var(--accent-gradient)" : "rgba(255,255,255,0.1)",
                      position: "relative",
                      transition: "background-color 0.2s ease",
                      flexShrink: 0
                    }}
                  >
                    <div style={{
                      width: "20px",
                      height: "20px",
                      borderRadius: "50%",
                      background: "#ffffff",
                      position: "absolute",
                      top: "3px",
                      left: readReceipts ? "25px" : "3px",
                      transition: "left 0.2s cubic-bezier(0.4, 0, 0.2, 1)",
                      boxShadow: "0 2px 4px rgba(0,0,0,0.3)"
                    }} />
                  </div>
                </div>

                {/* Toggle 2 */}
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "16px", background: "rgba(255,255,255,0.02)", borderRadius: "var(--radius-md)", border: "1px solid var(--border-color)" }}>
                  <div style={{ display: "flex", flexDirection: "column", gap: "4px" }}>
                    <span style={{ fontWeight: 600, fontSize: "0.95rem" }}>แจ้งเตือนเมื่อมีข้อความใหม่ (DM Alerts)</span>
                    <span style={{ fontSize: "0.8rem", color: "var(--text-muted)" }}>แสดงป้ายและสัญลักษณ์ตัวเลขอ่านเมื่อมีข้อความหลังไมค์ส่งมา</span>
                  </div>
                  
                  {/* Custom animated switch toggle */}
                  <div 
                    onClick={handleToggleDmNotifications}
                    className="cursor-pointer"
                    style={{
                      width: "48px",
                      height: "26px",
                      borderRadius: "99px",
                      background: dmNotifications ? "var(--accent-gradient)" : "rgba(255,255,255,0.1)",
                      position: "relative",
                      transition: "background-color 0.2s ease",
                      flexShrink: 0
                    }}
                  >
                    <div style={{
                      width: "20px",
                      height: "20px",
                      borderRadius: "50%",
                      background: "#ffffff",
                      position: "absolute",
                      top: "3px",
                      left: dmNotifications ? "25px" : "3px",
                      transition: "left 0.2s cubic-bezier(0.4, 0, 0.2, 1)",
                      boxShadow: "0 2px 4px rgba(0,0,0,0.3)"
                    }} />
                  </div>
                </div>

              </div>
              
              <div style={{ display: "flex", alignItems: "center", gap: "8px", backgroundColor: "rgba(255,255,255,0.02)", border: "1px dashed var(--border-color)", padding: "12px", borderRadius: "8px", color: "var(--text-secondary)", fontSize: "0.85rem" }}>
                <Check size={14} style={{ color: "var(--success-color)" }} />
                <span>การตั้งค่าความเป็นส่วนตัวได้รับการบันทึกอัตโนมัติลงในอุปกรณ์นี้</span>
              </div>
            </div>
          )}

          {/* ================= TAB 4: DISPLAY ================= */}
          {activeTab === "display" && (
            <div style={{ display: "flex", flexDirection: "column", gap: "24px" }}>
              <div>
                <h2 style={{ fontSize: "1.4rem", fontWeight: 700, marginBottom: "4px" }}>ธีมและการแสดงผล</h2>
                <p style={{ color: "var(--text-secondary)", fontSize: "0.9rem" }}>ปรับเปลี่ยนโทนสีนีออนเด่นและสไตล์วิชวลของแอปพลิเคชัน</p>
              </div>

              {/* Accent Color Chooser */}
              <div className="form-group" style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
                <label style={{ fontWeight: 600, fontSize: "0.95rem" }}>สีหลักนีออน (Neon Accent Theme)</label>
                
                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(130px, 1fr))", gap: "12px" }}>
                  
                  {/* Purple Option */}
                  <div 
                    onClick={() => setAccentTheme("purple")}
                    className="cursor-pointer"
                    style={{
                      background: "rgba(255,255,255,0.02)",
                      border: accentTheme === "purple" ? "2px solid #8b5cf6" : "1px solid var(--border-color)",
                      borderRadius: "12px",
                      padding: "16px",
                      display: "flex",
                      flexDirection: "column",
                      alignItems: "center",
                      gap: "8px",
                      transition: "var(--transition-smooth)",
                      boxShadow: accentTheme === "purple" ? "0 0 15px rgba(139, 92, 246, 0.25)" : "none"
                    }}
                  >
                    <div style={{ width: "24px", height: "24px", borderRadius: "50%", background: "linear-gradient(135deg, #6366f1, #a855f7)" }} />
                    <span style={{ fontSize: "0.85rem", fontWeight: accentTheme === "purple" ? 600 : 500 }}>สีม่วงคอสมิก</span>
                  </div>

                  {/* Pink Option */}
                  <div 
                    onClick={() => setAccentTheme("pink")}
                    className="cursor-pointer"
                    style={{
                      background: "rgba(255,255,255,0.02)",
                      border: accentTheme === "pink" ? "2px solid #ec4899" : "1px solid var(--border-color)",
                      borderRadius: "12px",
                      padding: "16px",
                      display: "flex",
                      flexDirection: "column",
                      alignItems: "center",
                      gap: "8px",
                      transition: "var(--transition-smooth)",
                      boxShadow: accentTheme === "pink" ? "0 0 15px rgba(236, 72, 153, 0.25)" : "none"
                    }}
                  >
                    <div style={{ width: "24px", height: "24px", borderRadius: "50%", background: "linear-gradient(135deg, #a855f7, #ec4899)" }} />
                    <span style={{ fontSize: "0.85rem", fontWeight: accentTheme === "pink" ? 600 : 500 }}>สีชมพูนีออน</span>
                  </div>

                  {/* Emerald Option */}
                  <div 
                    onClick={() => setAccentTheme("emerald")}
                    className="cursor-pointer"
                    style={{
                      background: "rgba(255,255,255,0.02)",
                      border: accentTheme === "emerald" ? "2px solid #10b981" : "1px solid var(--border-color)",
                      borderRadius: "12px",
                      padding: "16px",
                      display: "flex",
                      flexDirection: "column",
                      alignItems: "center",
                      gap: "8px",
                      transition: "var(--transition-smooth)",
                      boxShadow: accentTheme === "emerald" ? "0 0 15px rgba(16, 185, 129, 0.25)" : "none"
                    }}
                  >
                    <div style={{ width: "24px", height: "24px", borderRadius: "50%", background: "linear-gradient(135deg, #10b981, #059669)" }} />
                    <span style={{ fontSize: "0.85rem", fontWeight: accentTheme === "emerald" ? 600 : 500 }}>สีเขียวมรกต</span>
                  </div>

                  {/* Cyan Option */}
                  <div 
                    onClick={() => setAccentTheme("cyan")}
                    className="cursor-pointer"
                    style={{
                      background: "rgba(255,255,255,0.02)",
                      border: accentTheme === "cyan" ? "2px solid #06b6d4" : "1px solid var(--border-color)",
                      borderRadius: "12px",
                      padding: "16px",
                      display: "flex",
                      flexDirection: "column",
                      alignItems: "center",
                      gap: "8px",
                      transition: "var(--transition-smooth)",
                      boxShadow: accentTheme === "cyan" ? "0 0 15px rgba(6, 182, 212, 0.25)" : "none"
                    }}
                  >
                    <div style={{ width: "24px", height: "24px", borderRadius: "50%", background: "linear-gradient(135deg, #06b6d4, #22d3ee)" }} />
                    <span style={{ fontSize: "0.85rem", fontWeight: accentTheme === "cyan" ? 600 : 500 }}>สีฟ้าไซแอน</span>
                  </div>

                </div>
              </div>

              {/* Glow Intensity Toggler */}
              <div className="form-group" style={{ display: "flex", flexDirection: "column", gap: "10px", marginTop: "10px" }}>
                <label style={{ fontWeight: 600, fontSize: "0.95rem" }}>ความสว่างของแสงฟุ้ง (Glow Intensity)</label>
                <div style={{ display: "flex", gap: "8px", background: "rgba(255,255,255,0.02)", padding: "6px", borderRadius: "10px", border: "1px solid var(--border-color)", width: "fit-content" }}>
                  <button
                    onClick={() => setGlowStrength("low")}
                    className="cursor-pointer"
                    style={{
                      padding: "8px 16px",
                      borderRadius: "6px",
                      border: "none",
                      background: glowStrength === "low" ? "rgba(255,255,255,0.1)" : "transparent",
                      color: glowStrength === "low" ? "#fff" : "var(--text-secondary)",
                      fontSize: "0.85rem",
                      fontWeight: glowStrength === "low" ? 600 : 500,
                      transition: "var(--transition-smooth)"
                    }}
                  >
                    ปิดแสง
                  </button>
                  <button
                    onClick={() => setGlowStrength("medium")}
                    className="cursor-pointer"
                    style={{
                      padding: "8px 16px",
                      borderRadius: "6px",
                      border: "none",
                      background: glowStrength === "medium" ? "rgba(255,255,255,0.1)" : "transparent",
                      color: glowStrength === "medium" ? "#fff" : "var(--text-secondary)",
                      fontSize: "0.85rem",
                      fontWeight: glowStrength === "medium" ? 600 : 500,
                      transition: "var(--transition-smooth)"
                    }}
                  >
                    ปกติ (Medium)
                  </button>
                  <button
                    onClick={() => setGlowStrength("high")}
                    className="cursor-pointer"
                    style={{
                      padding: "8px 16px",
                      borderRadius: "6px",
                      border: "none",
                      background: glowStrength === "high" ? "rgba(255,255,255,0.1)" : "transparent",
                      color: glowStrength === "high" ? "#fff" : "var(--text-secondary)",
                      fontSize: "0.85rem",
                      fontWeight: glowStrength === "high" ? 600 : 500,
                      transition: "var(--transition-smooth)"
                    }}
                  >
                    เรืองแสง (High)
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* ================= TAB 5: DANGER ZONE ================= */}
          {activeTab === "danger" && (
            <div style={{ display: "flex", flexDirection: "column", gap: "24px" }}>
              <div>
                <h2 style={{ fontSize: "1.4rem", fontWeight: 700, marginBottom: "4px", color: "var(--danger-color)" }}>โซนอันตราย</h2>
                <p style={{ color: "var(--text-secondary)", fontSize: "0.9rem" }}>การกระทำในส่วนนี้จะไม่สามารถกู้คืนข้อมูลกลับมาได้อีก โปรดตรวจสอบอย่างละเอียดถี่ถ้วน</p>
              </div>

              {/* Danger Card container (styled as per settings.md guidelines) */}
              <div 
                style={{ 
                  backgroundColor: "rgba(239, 68, 68, 0.04)", 
                  border: "1px solid rgba(239, 68, 68, 0.2)", 
                  padding: "24px", 
                  borderRadius: "var(--radius-lg)",
                  display: "flex",
                  flexDirection: "column",
                  gap: "16px",
                  boxShadow: "0 4px 20px rgba(239, 68, 68, 0.05)"
                }}
              >
                <div style={{ display: "flex", alignItems: "flex-start", gap: "12px" }}>
                  <AlertTriangle style={{ color: "var(--danger-color)", flexShrink: 0, marginTop: "2px" }} size={20} />
                  <div style={{ display: "flex", flexDirection: "column", gap: "4px" }}>
                    <span style={{ fontWeight: 600, fontSize: "1rem", color: "#ffffff" }}>ลบบัญชีและล้างข้อมูลทั้งหมด</span>
                    <span style={{ fontSize: "0.85rem", color: "var(--text-secondary)" }}>
                      การยืนยันลบบัญชี จะทำการลบข้อมูลโปรไฟล์ของคุณ โพสต์ทั้งหมด คอมเมนต์ต่าง ๆ และบทสนทนาแชทของคุณออกอย่างถาวรโดยทันที
                    </span>
                  </div>
                </div>

                <button 
                  onClick={() => setShowDeleteModal(true)}
                  className="btn-secondary cursor-pointer"
                  style={{ 
                    width: "fit-content",
                    padding: "10px 20px", 
                    borderRadius: "10px", 
                    color: "var(--danger-color)", 
                    borderColor: "rgba(239, 68, 68, 0.3)",
                    background: "rgba(239, 68, 68, 0.08)",
                    fontWeight: 600
                  }}
                >
                  ลบบัญชีของฉัน
                </button>
              </div>
            </div>
          )}

        </div>
      </div>

      {/* ================= FLOATING UNSAVED CHANGES BANNER (Profile Tab only) ================= */}
      {activeTab === "profile" && isProfileDirty && (
        <div 
          style={{
            position: "fixed",
            bottom: "var(--floating-bottom)",
            left: "50%",
            transform: "translateX(-50%)",
            width: "90%",
            maxWidth: "600px",
            backgroundColor: "rgba(5, 5, 8, 0.92)",
            border: "1px solid var(--border-color)",
            backdropFilter: "blur(16px)",
            WebkitBackdropFilter: "blur(16px)",
            padding: "14px 24px",
            borderRadius: "50px",
            display: "flex",
            alignItems: "center",
            boxShadow: "0 15px 40px rgba(0,0,0,0.6), 0 0 10px rgba(var(--accent-color-rgb), 0.15)",
            zIndex: 100,
            gap: "16px",
            justifyContent: "space-between"
          }}
        >
          <span style={{ fontSize: "0.9rem", color: "var(--text-primary)", fontWeight: 500 }}>
            คุณมีข้อมูลแก้ไขโปรไฟล์ที่ยังไม่ได้บันทึก
          </span>
          <div style={{ display: "flex", gap: "10px" }}>
            <button 
              onClick={handleCancelProfileEdit}
              className="btn-secondary cursor-pointer"
              style={{ padding: "8px 18px", borderRadius: "20px", fontSize: "0.85rem" }}
              disabled={isProfilePending}
            >
              ยกเลิก
            </button>
            <button 
              onClick={handleSaveProfile}
              className="btn-primary cursor-pointer"
              style={{ padding: "8px 22px", borderRadius: "20px", fontSize: "0.85rem", boxShadow: "none" }}
              disabled={isProfilePending}
            >
              {isProfilePending ? "กำลังบันทึก..." : "บันทึกข้อมูล"}
            </button>
          </div>
        </div>
      )}

      {/* ================= FLOATING SAVE SUCCESS SUCCESS NOTIFICATION (Profile Tab only) ================= */}
      {profileSuccess && (
        <div 
          style={{
            position: "fixed",
            bottom: "var(--floating-bottom)",
            left: "50%",
            transform: "translateX(-50%)",
            backgroundColor: "rgba(16, 185, 129, 0.95)",
            border: "1px solid rgba(16, 185, 129, 0.3)",
            backdropFilter: "blur(12px)",
            WebkitBackdropFilter: "blur(12px)",
            padding: "12px 24px",
            borderRadius: "50px",
            display: "flex",
            alignItems: "center",
            gap: "8px",
            color: "#ffffff",
            fontSize: "0.9rem",
            fontWeight: 600,
            boxShadow: "0 10px 25px rgba(0,0,0,0.3)",
            zIndex: 100
          }}
        >
          <Check size={16} />
          <span>บันทึกข้อมูลโปรไฟล์เรียบร้อยแล้ว!</span>
        </div>
      )}

      {/* ================= CONFIRMATION DELETE MODAL OVERLAY ================= */}
      {showDeleteModal && (
        <div 
          className="modal-overlay" 
          style={{
            position: "fixed",
            top: 0,
            left: 0,
            width: "100vw",
            height: "100vh",
            backgroundColor: "rgba(0, 0, 0, 0.8)",
            backdropFilter: "blur(8px)",
            WebkitBackdropFilter: "blur(8px)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            zIndex: 2000,
            padding: "16px"
          }}
        >
          <div 
            className="glass-card" 
            style={{ 
              maxWidth: "440px", 
              width: "100%", 
              padding: "28px", 
              display: "flex", 
              flexDirection: "column", 
              gap: "20px", 
              border: "1px solid rgba(239, 68, 68, 0.3)",
              boxShadow: "0 25px 50px rgba(0,0,0,0.7), 0 0 30px rgba(239, 68, 68, 0.15)"
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
              <AlertTriangle style={{ color: "var(--danger-color)" }} size={24} />
              <h3 style={{ fontSize: "1.2rem", fontWeight: 700, color: "#ffffff" }}>ยืนยันลบบัญชีผู้ใช้งาน?</h3>
            </div>
            
            <p style={{ color: "var(--text-secondary)", fontSize: "0.9rem", lineHeight: 1.5 }}>
              การดำเนินการนี้จะเป็นการลบบัญชีและข้อมูลทั้งหมดของคุณอย่างถาวรจากฐานข้อมูล Nebula Social และจะไม่สามารถกู้คืนได้อีก
            </p>

            {deleteError && (
              <div className="auth-error" style={{ padding: "8px", fontSize: "0.85rem" }}>
                {deleteError}
              </div>
            )}

            <div style={{ display: "flex", justifyContent: "flex-end", gap: "12px", borderTop: "1px solid var(--border-color)", paddingTop: "16px", marginTop: "4px" }}>
              <button 
                onClick={() => setShowDeleteModal(false)}
                className="btn-secondary cursor-pointer"
                style={{ padding: "8px 16px", borderRadius: "8px" }}
                disabled={isDeletePending}
              >
                ยกเลิก
              </button>
              <button 
                onClick={handleDeleteAccount}
                className="btn-primary cursor-pointer"
                style={{ padding: "8px 20px", borderRadius: "8px", background: "var(--danger-color)", boxShadow: "0 4px 10px rgba(239,68,68,0.3)" }}
                disabled={isDeletePending}
              >
                {isDeletePending ? "กำลังลบ..." : "ยืนยันลบบัญชี"}
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
