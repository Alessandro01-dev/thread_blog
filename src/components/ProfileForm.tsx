"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import type { ChangeEvent, FormEvent } from "react";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { updateProfileAction } from "@/app/actions/profile";
import { MAX_COVER_SIZE, uploadCover } from "@/lib/uploadCover";
import Avatar from "./Avatar";

type Initial = { name: string; surname: string; email: string; avatar: string };

export default function ProfileForm({
  initial,
  readOnly,
  surnameOptional = false,
}: {
  initial: Initial;
  readOnly: boolean;
  surnameOptional?: boolean;
}) {
  const router = useRouter();
  const fileInput = useRef<HTMLInputElement>(null);

  const [name, setName] = useState(initial.name);
  const [surname, setSurname] = useState(initial.surname);
  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [removePhoto, setRemovePhoto] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [isPending, startTransition] = useTransition();

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  const shownAvatar = removePhoto ? "" : (previewUrl ?? initial.avatar);

  const handleFile = (e: ChangeEvent<HTMLInputElement>) => {
    const selected = e.target.files?.[0];
    e.target.value = "";
    if (!selected) return;

    if (!["image/jpeg", "image/png", "image/webp"].includes(selected.type)) {
      setError("Use a JPG, PNG or WebP image up to 5 MB");
      return;
    }
    if (selected.size > MAX_COVER_SIZE) {
      setError("The image is too large (max 5 MB)");
      return;
    }

    setError(null);
    setFile(selected);
    setPreviewUrl(URL.createObjectURL(selected));
    setRemovePhoto(false);
  };

  const handleRemove = () => {
    setFile(null);
    setPreviewUrl(null);
    setRemovePhoto(true);
  };

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);

    startTransition(async () => {
      let avatar: string | null | undefined;

      if (removePhoto) {
        avatar = null;
      } else if (file) {
        try {
          setIsUploading(true);
          avatar = await uploadCover(file);
        } catch (err) {
          setError(err instanceof Error ? err.message : "Image upload failed");
          return;
        } finally {
          setIsUploading(false);
        }
      }

      const result = await updateProfileAction({ name, surname, avatar });
      if (result.error) {
        setError(result.error);
        return;
      }

      toast.success("Profile updated successfully!");
      setFile(null);
      setPreviewUrl(null);
      setRemovePhoto(false);
      router.refresh();
    });
  };

  return (
    <div className="container py-5">
      <div className="auth-container">
        <h1 className="h3 mb-4">Your profile</h1>

        {readOnly && (
          <div className="alert alert-info" role="status">
            You are using the shared guest account, so its profile cannot be
            edited. Create your own account to customize yours.
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="d-flex align-items-center gap-3 mb-4">
            <div style={{ width: 96, height: 96 }}>
              <Avatar name={`${name} ${surname}`} src={shownAvatar} />
            </div>
            {!readOnly && (
              <div className="d-flex flex-column gap-2">
                <input
                  ref={fileInput}
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  className="d-none"
                  aria-label="Profile picture file"
                  onChange={handleFile}
                />
                <button
                  type="button"
                  className="btn btn-outline-dark btn-sm"
                  onClick={() => fileInput.current?.click()}
                >
                  Change photo
                </button>
                {shownAvatar && (
                  <button
                    type="button"
                    className="btn btn-outline-danger btn-sm"
                    onClick={handleRemove}
                  >
                    Remove photo
                  </button>
                )}
              </div>
            )}
          </div>

          <div className="mb-3">
            <label className="form-label" htmlFor="profile-name">
              Name
            </label>
            <input
              id="profile-name"
              className="form-control"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              maxLength={50}
              disabled={readOnly}
              required
            />
          </div>

          <div className="mb-3">
            <label className="form-label" htmlFor="profile-surname">
              Surname
            </label>
            <input
              id="profile-surname"
              className="form-control"
              type="text"
              value={surname}
              onChange={(e) => setSurname(e.target.value)}
              maxLength={50}
              disabled={readOnly}
              required={!surnameOptional}
            />
          </div>

          <div className="mb-4">
            <label className="form-label" htmlFor="profile-email">
              Email
            </label>
            <input
              id="profile-email"
              className="form-control"
              type="email"
              value={initial.email}
              disabled
              readOnly
            />
          </div>

          {error && (
            <div className="alert alert-danger" role="alert">
              {error}
            </div>
          )}

          {!readOnly && (
            <button
              type="submit"
              className="btn btn-dark w-100"
              disabled={isPending}
            >
              {isPending ? (
                <>
                  <span className="spinner-border spinner-border-sm me-2" />
                  {isUploading ? "Uploading image..." : "Saving changes..."}
                </>
              ) : (
                "Save changes"
              )}
            </button>
          )}
        </form>
      </div>
    </div>
  );
}
