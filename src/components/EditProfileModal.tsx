"use client";

import React, { useState, useTransition, useRef, useEffect } from "react";
import { updateProfileAction } from "@/app/actions";
import { X, Sparkles, ZoomIn, Move } from "lucide-react";

interface EditProfileModalProps {
  initialDisplayName: string;
  initialBio: string;
  initialAvatarUrl: string;
  initialCoverUrl: string;
  onClose: () => void;
}

export default function EditProfileModal({
  initialDisplayName,
  initialBio,
  initialAvatarUrl,
  initialCoverUrl,
  onClose,
}: EditProfileModalProps) {
  const [displayName, setDisplayName] = useState(initialDisplayName);
  const [bio, setBio] = useState(initialBio);
  const [avatarUrl, setAvatarUrl] = useState(initialAvatarUrl);
  const [coverUrl, setCoverUrl] = useState(initialCoverUrl || "");
  
  // Cropper States
  const [rawImageSrc, setRawImageSrc] = useState<string | null>(null);
  const [zoom, setZoom] = useState(1);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
  
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();
  
  const imageRef = useRef<HTMLImageElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);

  const handleCoverFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 2 * 1024 * 1024) {
      setError("ขนาดรูปภาพหน้าปกต้องไม่เกิน 2MB");
      return;
    }

    const reader = new FileReader();
    reader.onloadend = () => {
      setCoverUrl(reader.result as string);
      setError(null);
    };
    reader.readAsDataURL(file);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 2 * 1024 * 1024) {
      setError("ขนาดรูปภาพต้องไม่เกิน 2MB");
      return;
    }

    const reader = new FileReader();
    reader.onloadend = () => {
      setRawImageSrc(reader.result as string);
      setZoom(1);
      setOffset({ x: 0, y: 0 });
      setError(null);
    };
    reader.readAsDataURL(file);
  };

  // Dragging Handlers (Mouse)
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

  // Dragging Handlers (Touch for Mobile)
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

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!displayName.trim()) {
      setError("ชื่อแสดงห้ามเป็นค่าว่าง");
      return;
    }

    setError(null);
    
    // If a raw image is selected, perform the crop on canvas before saving
    if (rawImageSrc) {
      const canvas = document.createElement("canvas");
      canvas.width = 200;
      canvas.height = 200;
      const ctx = canvas.getContext("2d");
      
      if (!ctx) {
        setError("ไม่สามารถประมวลผลรูปภาพได้");
        return;
      }

      const img = new Image();
      img.src = rawImageSrc;
      img.onload = () => {
        ctx.clearRect(0, 0, 200, 200);
        
        // Base dimensions (fit into 200x200 canvas)
        let renderWidth = 200;
        let renderHeight = 200;
        const imgRatio = img.width / img.height;
        
        if (imgRatio > 1) {
          renderWidth = 200 * imgRatio;
        } else {
          renderHeight = 200 / imgRatio;
        }

        // Apply zoom
        const scaledWidth = renderWidth * zoom;
        const scaledHeight = renderHeight * zoom;

        // Container is 160px in preview, Canvas is 200px. Scale factor = 200/160 = 1.25
        const cropX = (200 - scaledWidth) / 2 + offset.x * 1.25;
        const cropY = (200 - scaledHeight) / 2 + offset.y * 1.25;

        // Draw cropped and zoomed image
        ctx.drawImage(img, cropX, cropY, scaledWidth, scaledHeight);
        
        // Convert to compressed jpeg data url
        const croppedBase64 = canvas.toDataURL("image/jpeg", 0.85);

        startTransition(async () => {
          const res = await updateProfileAction(displayName, bio, croppedBase64, coverUrl);
          if (res?.error) {
            setError(res.error);
          } else {
            onClose();
          }
        });
      };
      
      img.onerror = () => {
        setError("เกิดข้อผิดพลาดในการโหลดรูปภาพ");
      };
    } else {
      // Save without cropping new image (using existing avatarUrl)
      startTransition(async () => {
        const res = await updateProfileAction(displayName, bio, avatarUrl, coverUrl);
        if (res?.error) {
          setError(res.error);
        } else {
          onClose();
        }
      });
    }
  };

  return (
    <div
      style={{
        position: "fixed",
        top: 0,
        left: 0,
        width: "100vw",
        height: "100vh",
        backgroundColor: "rgba(5, 4, 10, 0.85)",
        backdropFilter: "blur(12px)",
        WebkitBackdropFilter: "blur(12px)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        zIndex: 1000,
        padding: "16px",
      }}
    >
      <div
        className="glass-card"
        style={{
          width: "100%",
          maxWidth: "480px",
          padding: "28px",
          display: "flex",
          flexDirection: "column",
          gap: "20px",
          boxShadow: "0 20px 50px rgba(0,0,0,0.6)",
          border: "1px solid rgba(255, 255, 255, 0.1)",
        }}
      >
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <h2 style={{ fontSize: "1.3rem", fontWeight: 700, display: "flex", alignItems: "center", gap: "8px" }}>
            <Sparkles size={18} style={{ color: "var(--accent-color)" }} />
            <span>ปรับแต่งโปรไฟล์</span>
          </h2>
          <button onClick={onClose} className="btn-icon" title="ปิด" style={{ color: "var(--text-secondary)" }}>
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
          {/* Avatar Upload with Live Crop Preview */}
          <div className="form-group" style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "12px", background: "rgba(255,255,255,0.02)", padding: "16px", borderRadius: "var(--radius-md)", border: "1px solid var(--border-color)" }}>
            <label style={{ alignSelf: "flex-start", fontWeight: 600, fontSize: "0.9rem" }}>รูปภาพโปรไฟล์</label>
            
            {rawImageSrc ? (
              // Crop Workspace
              <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "12px", width: "100%" }}>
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
                    width: "160px",
                    height: "160px",
                    borderRadius: "50%",
                    overflow: "hidden",
                    position: "relative",
                    cursor: isDragging ? "grabbing" : "grab",
                    border: "3px solid var(--accent-color)",
                    backgroundColor: "#000",
                    boxShadow: "0 0 20px rgba(139, 92, 246, 0.3)",
                  }}
                >
                  <img
                    ref={imageRef}
                    src={rawImageSrc}
                    alt="Raw Upload"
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
                  <div style={{ position: "absolute", bottom: "8px", right: "8px", backgroundColor: "rgba(0,0,0,0.6)", borderRadius: "50%", padding: "4px", display: "flex", pointerEvents: "none" }}>
                    <Move size={14} style={{ color: "#fff" }} />
                  </div>
                </div>

                <span style={{ fontSize: "0.8rem", color: "var(--text-muted)", display: "flex", alignItems: "center", gap: "4px" }}>
                  <Move size={12} />
                  คลิกค้างแล้วลากเพื่อปรับตำแหน่งเฟรมภาพ
                </span>

                {/* Zoom Control */}
                <div style={{ display: "flex", alignItems: "center", gap: "10px", width: "80%", marginTop: "4px" }}>
                  <ZoomIn size={16} style={{ color: "var(--text-secondary)" }} />
                  <input
                    type="range"
                    min="1"
                    max="3"
                    step="0.05"
                    value={zoom}
                    onChange={(e) => setZoom(parseFloat(e.target.value))}
                    disabled={isPending}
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
                  className="btn-secondary"
                  style={{ padding: "6px 12px", fontSize: "0.8rem", borderRadius: "8px", marginTop: "4px" }}
                  disabled={isPending}
                >
                  เลือกรูปอื่น
                </button>
              </div>
            ) : (
              // Default view (Before image upload selection)
              <div style={{ display: "flex", alignItems: "center", gap: "16px", width: "100%" }}>
                {avatarUrl ? (
                  <img
                    src={avatarUrl}
                    alt="Current Avatar"
                    className="avatar avatar-lg"
                    style={{ border: "2px solid var(--border-color)" }}
                  />
                ) : (
                  <div
                    className="avatar avatar-lg"
                    style={{
                      background: "rgba(255,255,255,0.05)",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      fontSize: "0.8rem",
                      color: "var(--text-muted)",
                      border: "1px dashed var(--border-color)",
                    }}
                  >
                    ไม่มีรูป
                  </div>
                )}
                <div style={{ display: "flex", flexDirection: "column", gap: "8px", flex: 1 }}>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleFileChange}
                    disabled={isPending}
                    style={{ display: "none" }}
                    id="avatar-upload-input"
                  />
                  <label
                    htmlFor="avatar-upload-input"
                    className="btn-secondary"
                    style={{
                      padding: "8px 16px",
                      fontSize: "0.85rem",
                      cursor: "pointer",
                      textAlign: "center",
                      display: "inline-block",
                      borderRadius: "10px",
                    }}
                  >
                    อัปโหลดรูปภาพใหม่
                  </label>
                  <span style={{ fontSize: "0.75rem", color: "var(--text-muted)" }}>รองรับ JPEG, PNG (ไม่เกิน 2MB)</span>
                </div>
              </div>
            )}
          </div>

          {/* Cover Photo Upload */}
          <div className="form-group" style={{ display: "flex", flexDirection: "column", gap: "12px", background: "rgba(255,255,255,0.02)", padding: "16px", borderRadius: "var(--radius-md)", border: "1px solid var(--border-color)" }}>
            <label style={{ fontWeight: 600, fontSize: "0.9rem" }}>รูปภาพหน้าปก</label>
            
            <div style={{ display: "flex", flexDirection: "column", gap: "12px", width: "100%" }}>
              <div
                style={{
                  width: "100%",
                  height: "80px",
                  borderRadius: "var(--radius-sm)",
                  overflow: "hidden",
                  border: "1px solid var(--border-color)",
                  position: "relative",
                  background: coverUrl ? `url(${coverUrl}) center/cover no-repeat` : "var(--accent-gradient)"
                }}
              />
              
              <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleCoverFileChange}
                  disabled={isPending}
                  style={{ display: "none" }}
                  id="cover-upload-input"
                />
                <label
                  htmlFor="cover-upload-input"
                  className="btn-secondary"
                  style={{
                    padding: "8px 16px",
                    fontSize: "0.85rem",
                    cursor: "pointer",
                    textAlign: "center",
                    display: "inline-block",
                    borderRadius: "10px",
                    flex: 1
                  }}
                >
                  อัปโหลดหน้าปกใหม่
                </label>
                {coverUrl && (
                  <button
                    type="button"
                    onClick={() => setCoverUrl("")}
                    className="btn-secondary"
                    style={{
                      padding: "8px 16px",
                      fontSize: "0.85rem",
                      borderRadius: "10px",
                      color: "var(--danger-color)",
                      borderColor: "rgba(239, 68, 68, 0.2)"
                    }}
                    disabled={isPending}
                  >
                    ลบหน้าปก
                  </button>
                )}
              </div>
              <span style={{ fontSize: "0.75rem", color: "var(--text-muted)" }}>รองรับ JPEG, PNG (ไม่เกิน 2MB)</span>
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="modal-displayName">ชื่อแสดง (Display Name)</label>
            <input
              id="modal-displayName"
              type="text"
              className="glass-input"
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              placeholder="กรอกชื่อแสดงผล"
              required
              disabled={isPending}
            />
          </div>

          <div className="form-group">
            <label htmlFor="modal-bio">แนะนำตัว (Bio)</label>
            <textarea
              id="modal-bio"
              className="glass-input"
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              placeholder="แนะนำตัวเองสั้น ๆ..."
              disabled={isPending}
              style={{ minHeight: "80px", resize: "vertical" }}
            />
          </div>

          {error && <div className="auth-error" style={{ padding: "8px" }}>{error}</div>}

          <div style={{ display: "flex", justifyContent: "flex-end", gap: "12px", borderTop: "1px solid var(--border-color)", paddingTop: "16px" }}>
            <button type="button" onClick={onClose} className="btn-secondary" style={{ padding: "8px 16px", borderRadius: "10px" }} disabled={isPending}>
              ยกเลิก
            </button>
            <button type="submit" className="btn-primary" style={{ padding: "8px 20px", borderRadius: "10px" }} disabled={isPending}>
              {isPending ? "กำลังบันทึก..." : "บันทึก"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
