"use client";

import { useState, useTransition } from "react";
import type { FormEvent } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { useRouter } from "next/navigation";
import Select from "react-select";
import { useDropzone } from "react-dropzone";
import toast from "react-hot-toast";
import "react-quill-new/dist/quill.snow.css";
import {
  createBlogPostAction,
  updateBlogPostAction,
} from "@/app/actions/blogPosts";
import { CATEGORIES } from "@/lib/categories";
import { MAX_COVER_SIZE, uploadCover } from "@/lib/uploadCover";

const ReactQuill = dynamic(() => import("react-quill-new"), {
  ssr: false,
  loading: () => <div className="form-control quill-placeholder" />,
});

type CoverMode = "file" | "url" | "keep";

type InitialArticle = {
  id: string;
  title: string;
  cover: string;
  category: string;
  content: string;
};

export default function NewArticleForm({
  initial,
}: {
  initial?: InitialArticle;
}) {
  const router = useRouter();

  const [title, setTitle] = useState(initial?.title ?? "");
  const [coverMode, setCoverMode] = useState<CoverMode>(
    initial ? "keep" : "file",
  );
  const [coverUrl, setCoverUrl] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [category, setCategory] = useState(initial?.category ?? "");
  const [content, setContent] = useState(initial?.content ?? "");
  const [error, setError] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [isPending, startTransition] = useTransition();

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    multiple: false,
    maxSize: MAX_COVER_SIZE,
    accept: { "image/jpeg": [], "image/png": [], "image/webp": [] },
    onDrop: (accepted) => {
      setFile(accepted[0] ?? null);
      setError(null);
    },
    onDropRejected: () => setError("Use a JPG, PNG or WebP image up to 5 MB"),
  });

  const switchCoverMode = (mode: CoverMode) => {
    setCoverMode(mode);
    if (mode !== "url") setCoverUrl("");
    if (mode !== "file") setFile(null);
  };

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);

    if (!category) {
      setError("Please select a category");
      return;
    }

    startTransition(async () => {
      let cover = coverMode === "keep" ? (initial?.cover ?? "") : coverUrl;

      if (coverMode === "file") {
        if (!file) {
          toast.error("Please select an image");
          return;
        }
        try {
          setIsUploading(true);
          cover = await uploadCover(file);
        } catch (err) {
          setError(err instanceof Error ? err.message : "Image upload failed");
          return;
        } finally {
          setIsUploading(false);
        }
      }

      const data = { title, cover, category, content };
      const result = initial
        ? await updateBlogPostAction(initial.id, data)
        : await createBlogPostAction(data);

      if (result.error) {
        setError(result.error);
        return;
      }

      if (initial) {
        toast.success("Blog post updated successfully!");
        router.push(`/detailsArticlePage/${initial.id}`);
        router.refresh();
      } else {
        toast.success("Blog post created successfully!");
        router.push("/");
      }
    });
  };

  return (
    <div className="container py-5">
      <div className="row">
        <div className="col">
          <form onSubmit={handleSubmit}>
            <div className="mb-3">
              <label className="form-label" htmlFor="article-title">
                Title
              </label>
              <input
                id="article-title"
                className="form-control"
                type="text"
                name="title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                maxLength={200}
                required
              />
            </div>

            <div className="mb-3">
              <div className="d-flex justify-content-between align-items-center mb-2">
                <span className="form-label m-0">Cover image</span>
                <div className="d-flex gap-2">
                  {initial && (
                    <>
                      <button
                        type="button"
                        className={`btn btn-link p-0 ${coverMode === "keep" ? "text-decoration-underline text-body" : "text-body-secondary"}`}
                        onClick={() => switchCoverMode("keep")}
                      >
                        Keep current
                      </button>
                      <span>|</span>
                    </>
                  )}
                  <button
                    type="button"
                    className={`btn btn-link p-0 ${coverMode === "file" ? "text-decoration-underline text-body" : "text-body-secondary"}`}
                    onClick={() => switchCoverMode("file")}
                  >
                    Upload
                  </button>
                  <span>|</span>
                  <button
                    type="button"
                    className={`btn btn-link p-0 ${coverMode === "url" ? "text-decoration-underline text-body" : "text-body-secondary"}`}
                    onClick={() => switchCoverMode("url")}
                  >
                    URL
                  </button>
                </div>
              </div>

              {coverMode === "keep" && initial ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  className="img-thumbnail"
                  style={{ maxHeight: 160 }}
                  src={initial.cover}
                  alt="current cover"
                />
              ) : coverMode === "url" ? (
                <input
                  className="form-control"
                  type="url"
                  name="cover"
                  value={coverUrl}
                  onChange={(e) => setCoverUrl(e.target.value)}
                  required
                />
              ) : (
                <div
                  {...getRootProps()}
                  className={`dropzone-container ${isDragActive ? "active" : ""}`}
                >
                  <input {...getInputProps()} />
                  {file ? (
                    <p className="m-0">Selected: {file.name}</p>
                  ) : (
                    <p className="m-0">
                      Drag & drop or click to select (JPG, PNG or WebP, max 5
                      MB)
                    </p>
                  )}
                </div>
              )}
            </div>

            <div className="mb-3">
              <label className="form-label" htmlFor="article-category">
                Category
              </label>
              <Select
                instanceId="article-category"
                inputId="article-category"
                classNamePrefix="react-select"
                options={CATEGORIES}
                value={CATEGORIES.find((c) => c.value === category) ?? null}
                onChange={(option) => setCategory(option ? option.value : "")}
                placeholder="Select category..."
                isClearable
              />
            </div>

            <div className="mb-3">
              <span className="form-label">Content</span>
              <div className="quill-editor-wrapper">
                <ReactQuill
                  theme="snow"
                  value={content}
                  onChange={setContent}
                  placeholder="Write your article here..."
                />
              </div>
            </div>

            {error && (
              <div className="alert alert-danger" role="alert">
                {error}
              </div>
            )}

            <button
              type="submit"
              className="btn btn-dark w-100"
              disabled={isPending}
            >
              {isPending ? (
                <>
                  <span className="spinner-border spinner-border-sm me-2" />
                  {isUploading
                    ? "Uploading image..."
                    : initial
                      ? "Saving changes..."
                      : "Creating post..."}
                </>
              ) : initial ? (
                "Save changes"
              ) : (
                "Create Post"
              )}
            </button>
            {initial && (
              <Link
                href={`/detailsArticlePage/${initial.id}`}
                className="btn btn-outline-dark w-100 mt-2"
              >
                Cancel
              </Link>
            )}
          </form>
        </div>
      </div>
    </div>
  );
}
