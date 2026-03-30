"use client";

import Papa from "papaparse";
import { ChangeEvent, useMemo, useState } from "react";
import { buildOgUrl, sanitizeMeta } from "@/lib/og";
import { PostMeta } from "@/lib/types";

const EXAMPLE: PostMeta = {
  title: "How Hardal Designs Better Product Narratives",
  author: "Stelios Kotzampasis",
  category: "Hardal Setup",
  date: "2026-03-30"
};

const CATEGORY_OPTIONS = [
  "All Posts",
  "Data Import",
  "Data Strategy",
  "Developer Guide",
  "Google Chrome vs Tracking",
  "Hardal Setup",
  "Meta Signals Gateway",
  "Privacy First Marketing",
  "Privacy Sandbox",
  "Server-side GTM Deep Dive",
  "Server-side GTM Setup",
  "Server-side Tagging",
  "Session Calculation",
  "Product",
  "Marketing",
  "Engineering"
] as const;

export default function HomePage() {
  const [form, setForm] = useState<PostMeta>(EXAMPLE);
  const [batchPosts, setBatchPosts] = useState<PostMeta[]>([]);
  const [message, setMessage] = useState<string>("");
  const [isExporting, setIsExporting] = useState(false);
  const [previewVersion, setPreviewVersion] = useState(1);

  const previewUrl = useMemo(() => {
    const base = buildOgUrl("/api/og", form);
    return `${base}&preview=1&v=${previewVersion}`;
  }, [form, previewVersion]);

  const onField = (field: keyof PostMeta, value: string) => {
    setForm((current) => ({ ...current, [field]: value }));
    setPreviewVersion((current) => current + 1);
  };

  const addCurrentToBatch = () => {
    setBatchPosts((current) => [...current, sanitizeMeta(form)]);
    setMessage("Current post added to batch queue.");
  };

  const onCsvUpload = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) {
      return;
    }

    Papa.parse<Partial<PostMeta>>(file, {
      header: true,
      skipEmptyLines: true,
      complete: (results) => {
        const parsed = results.data.map((row) =>
          sanitizeMeta({
            title: row.title,
            author: row.author,
            category: row.category,
            date: row.date
          })
        );

        setBatchPosts(parsed);
        setMessage(`Loaded ${parsed.length} posts from CSV.`);
      },
      error: () => {
        setMessage("Could not parse CSV. Use columns: title, author, category, date.");
      }
    });

    event.target.value = "";
  };

  const exportZip = async () => {
    if (batchPosts.length === 0) {
      setMessage("Add some posts before exporting.");
      return;
    }

    setIsExporting(true);
    setMessage("Generating zip. This can take a few seconds for large batches.");

    try {
      const response = await fetch("/api/batch", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ posts: batchPosts })
      });

      if (!response.ok) {
        const body = (await response.json().catch(() => ({}))) as { error?: string };
        throw new Error(body.error ?? "Batch generation failed");
      }

      const blob = await response.blob();
      const href = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = href;
      link.download = "hardal-og-images.zip";
      link.click();
      URL.revokeObjectURL(href);

      setMessage(`Exported ${batchPosts.length} image(s) as ZIP.`);
    } catch (error) {
      const err = error as Error;
      setMessage(err.message);
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <main>
      <div className="card" style={{ marginBottom: 16 }}>
        <img
          src="/hardal-logo-black.svg"
          alt="Hardal logo"
          style={{ width: 190, height: "auto", display: "block", marginBottom: 12 }}
        />
        <h1 style={{ fontSize: 30, marginBottom: 6 }}>OG Image Generator</h1>
        <p className="kicker">
          Generate branded Open Graph images at scale with metadata input, CSV batch upload,
          preview and ZIP export.
        </p>
      </div>

      <div className="grid">
        <section className="card">
          <h2 style={{ marginBottom: 12 }}>Single Post Generator</h2>

          <label htmlFor="title">Title</label>
          <input
            id="title"
            value={form.title}
            onChange={(event) => onField("title", event.target.value)}
          />

          <label htmlFor="author" style={{ marginTop: 10 }}>
            Author
          </label>
          <input
            id="author"
            value={form.author}
            onChange={(event) => onField("author", event.target.value)}
          />

          <label htmlFor="category" style={{ marginTop: 10 }}>
            Category
          </label>
          <select
            id="category"
            value={form.category}
            onChange={(event) => onField("category", event.target.value)}
            style={{
              width: "100%",
              padding: "10px 12px",
              border: "1px solid var(--border)",
              borderRadius: 10,
              background: "white",
              font: "inherit"
            }}
          >
            {CATEGORY_OPTIONS.map((category) => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </select>

          <label htmlFor="date" style={{ marginTop: 10 }}>
            Date
          </label>
          <input
            id="date"
            type="date"
            value={form.date}
            onChange={(event) => onField("date", event.target.value)}
          />

          <div className="toolbar">
            <a className="button-link primary" href={buildOgUrl("/api/og", form, true)}>
              Download PNG
            </a>
            <button className="secondary" type="button" onClick={addCurrentToBatch}>
              Add To Batch
            </button>
          </div>

          <div className="preview-wrap">
            <img key={previewUrl} src={previewUrl} alt="Live OG preview" />
          </div>
        </section>

        <section className="card">
          <h2 style={{ marginBottom: 12 }}>Batch Automation</h2>
          <p className="kicker">CSV columns: `title`, `author`, `category`, `date`</p>

          <div className="toolbar">
            <label htmlFor="csv-file" className="button-link secondary" style={{ marginBottom: 0 }}>
              Upload CSV
            </label>
            <input
              id="csv-file"
              type="file"
              accept=".csv,text/csv"
              onChange={onCsvUpload}
              style={{ display: "none" }}
            />

            <button
              type="button"
              className="primary"
              onClick={exportZip}
              disabled={isExporting || batchPosts.length === 0}
            >
              {isExporting ? "Generating..." : "Download Batch ZIP"}
            </button>
          </div>

          <table className="table">
            <thead>
              <tr>
                <th>Title</th>
                <th>Category</th>
                <th>Author</th>
              </tr>
            </thead>
            <tbody>
              {batchPosts.length === 0 ? (
                <tr>
                  <td colSpan={3} className="kicker">
                    No posts queued yet.
                  </td>
                </tr>
              ) : (
                batchPosts.map((post, index) => (
                  <tr key={`${post.title}-${index}`}>
                    <td>{post.title}</td>
                    <td>{post.category}</td>
                    <td>{post.author}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>

          <div style={{ marginTop: 16 }}>
            <h3 style={{ marginBottom: 8 }}>Integration Endpoints</h3>
            <p className="kicker">Generate one image: GET `/api/og?title=...&author=...&category=...&date=...`</p>
            <p className="kicker">Generate ZIP batch: POST `/api/batch` with `{`"posts": [...]`}`</p>
          </div>
        </section>
      </div>

      {message ? (
        <div className="card" style={{ marginTop: 16 }}>
          <p>{message}</p>
        </div>
      ) : null}
    </main>
  );
}
