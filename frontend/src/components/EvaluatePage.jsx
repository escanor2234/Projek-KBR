import { useEffect, useMemo, useRef, useState } from "react";
import { fmt, int, Tag } from "./ui";
import Results from "./Results";

const PAGE_SIZE = 25;
const EXTRA_KINDS = [
  { key: "task", label: "Task" },
  { key: "workstyle", label: "Work Style" },
  { key: "workcontext", label: "Work Context" },
  { key: "software", label: "Software" },
];

function measure(row) {
  if (row.scored) {
    const level =
      row.required_level === null ? "—" : fmt.format(row.required_level);
    return `IM ${fmt.format(row.importance)} · LV ${level}`;
  }
  if (row.kind === "task") {
    return `IM ${row.importance == null ? "—" : fmt.format(row.importance)} · RT ${
      row.relevance == null ? "—" : fmt.format(row.relevance)
    }`;
  }
  if (row.kind === "workstyle") {
    return `DR ${row.dr == null ? "—" : fmt.format(row.dr)} · WI ${
      row.wi == null ? "—" : fmt.format(row.wi)
    }`;
  }
  if (row.kind === "workcontext") {
    return `CX ${row.cx == null ? "—" : fmt.format(row.cx)}`;
  }
  return [row.hot ? "Hot" : "", row.inDemand ? "In demand" : ""]
    .filter(Boolean)
    .join(" · ") || "—";
}

export default function EvaluatePage({
  occupations,
  occupation,
  occupationCode,
  onOccupationChange,
  competencies,
  tasks,
  workstyles,
  workcontexts,
  software,
  kinds,
  selected,
  setSelected,
  covered,
  setCovered,
  results,
  courseName,
  setCourseName,
  loading,
  error,
  onEvaluate,
  focusToken,
  onOpenElements,
}) {
  const [search, setSearch] = useState("");
  const [kindFilter, setKindFilter] = useState("all");
  const [page, setPage] = useState(1);
  const [review, setReview] = useState(false);
  const [status, setStatus] = useState("");
  const [statusInfo, setStatusInfo] = useState(false);
  const [invalidId, setInvalidId] = useState(null);
  const tableRef = useRef(null);
  const resultsRef = useRef(null);
  const bodyRef = useRef(null);

  const allKinds = useMemo(
    () => [
      ...(kinds || []),
      ...EXTRA_KINDS.filter(
        (extra) => !(kinds || []).some((kind) => kind.key === extra.key),
      ),
    ],
    [kinds],
  );

  const elements = useMemo(
    () => [
      ...competencies.map((row) => ({ ...row, scored: true })),
      ...tasks.map((row) => ({
        ...row,
        scored: false,
        kind: "task",
        kindLabel: "Task",
      })),
      ...workstyles.map((row) => ({
        ...row,
        scored: false,
        kind: "workstyle",
        kindLabel: "Work Style",
      })),
      ...workcontexts.map((row) => ({
        ...row,
        scored: false,
        kind: "workcontext",
        kindLabel: "Work Context",
      })),
      ...software.map((row) => ({
        ...row,
        scored: false,
        kind: "software",
        kindLabel: "Software",
      })),
    ],
    [competencies, tasks, workstyles, workcontexts, software],
  );

  useEffect(() => {
    setSearch("");
    setKindFilter("all");
    setPage(1);
    setReview(false);
    setStatus("");
    setStatusInfo(false);
    setInvalidId(null);
  }, [occupationCode]);

  useEffect(() => {
    if (focusToken > 0) {
      tableRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }, [focusToken]);

  useEffect(() => {
    if (results) {
      resultsRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }, [results]);

  const counts = useMemo(() => {
    const values = new Map(allKinds.map((kind) => [kind.key, 0]));
    elements.forEach((row) => {
      values.set(row.kind, (values.get(row.kind) || 0) + 1);
    });
    return values;
  }, [allKinds, elements]);

  const filtered = useMemo(() => {
    const needle = search.trim().toLowerCase();
    return elements.filter((row) => {
      if (kindFilter !== "all" && row.kind !== kindFilter) return false;
      if (!needle) return true;
      return `${row.id || ""} ${row.label} ${row.kindLabel}`
        .toLowerCase()
        .includes(needle);
    });
  }, [elements, kindFilter, search]);

  const pages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const currentPage = Math.min(page, pages);
  const start = (currentPage - 1) * PAGE_SIZE;
  const pageRows = filtered.slice(start, start + PAGE_SIZE);

  const isSelected = (row) =>
    row.scored ? selected.has(row.id) : covered.has(row.id);

  const selectedOnPage = pageRows.filter(isSelected).length;
  const missing = [...selected.values()].filter(
    (value) => value === "" || value === null || value === undefined,
  ).length;
  const selectedCount = selected.size;
  const supportCount = covered.size;
  const message = status || error;

  const showMessage = (text, info = false) => {
    setStatus(text);
    setStatusInfo(info);
  };

  const toggle = (row) => {
    setInvalidId(null);
    if (row.scored) {
      setSelected((previous) => {
        const next = new Map(previous);
        if (next.has(row.id)) next.delete(row.id);
        else next.set(row.id, "");
        return next;
      });
      return;
    }
    setCovered((previous) => {
      const next = new Set(previous);
      if (next.has(row.id)) next.delete(row.id);
      else next.add(row.id);
      return next;
    });
  };

  const setLevel = (id, value) => {
    setInvalidId(null);
    setSelected((previous) => new Map(previous).set(id, value));
  };

  const selectVisible = () => {
    setSelected((previous) => {
      const next = new Map(previous);
      for (const row of pageRows) {
        if (row.scored && !next.has(row.id)) {
          next.set(row.id, String(row.required_level ?? 4));
        }
      }
      return next;
    });
    setCovered((previous) => {
      const next = new Set(previous);
      for (const row of pageRows) {
        if (!row.scored) next.add(row.id);
      }
      return next;
    });
    showMessage(
      "Level kompetensi yang baru dipilih diisi target O*NET; sesuaikan bila perlu.",
      true,
    );
  };

  const clearAll = () => {
    setSelected(new Map());
    setCovered(new Set());
    setStatus("");
    setInvalidId(null);
  };

  const togglePage = () => {
    const allSelected = pageRows.every(isSelected);
    setSelected((previous) => {
      const next = new Map(previous);
      for (const row of pageRows) {
        if (!row.scored) continue;
        if (allSelected) next.delete(row.id);
        else if (!next.has(row.id)) next.set(row.id, String(row.required_level ?? 4));
      }
      return next;
    });
    setCovered((previous) => {
      const next = new Set(previous);
      for (const row of pageRows) {
        if (row.scored) continue;
        if (allSelected) next.delete(row.id);
        else next.add(row.id);
      }
      return next;
    });
  };

  const submit = async (event) => {
    event.preventDefault();
    setStatus("");
    const ids = [...selected.keys()];
    const levels = {};
    for (const id of ids) {
      const value = selected.get(id);
      if (
        value === "" ||
        value === null ||
        value === undefined ||
        Number.isNaN(Number(value))
      ) {
        const row = competencies.find((item) => item.id === id);
        const index = filtered.findIndex((item) => item.id === id);
        if (index >= 0) setPage(Math.floor(index / PAGE_SIZE) + 1);
        setInvalidId(id);
        showMessage(`Isi level untuk ${row?.label || id} terlebih dahulu.`);
        window.requestAnimationFrame(() => {
          bodyRef.current
            ?.querySelector(`tr[data-id="${id}"] input.cell-input`)
            ?.focus();
        });
        return;
      }
      levels[id] = Number(value);
    }
    if (!review) {
      showMessage("Centang konfirmasi peninjauan sebelum menghitung.");
      return;
    }
    try {
      await onEvaluate({
        occupation: occupation.code,
        selected_ids: ids,
        curriculum_levels: levels,
        covered_ids: [...covered],
        review_complete: true,
      });
    } catch (problem) {
      showMessage(problem.message);
    }
  };

  return (
    <section>
      <div className="page-head">
        <div>
          <div className="breadcrumb">Evaluasi / Course</div>
          <h1>Evaluasi Cakupan Course</h1>
          <p>
            Nilai keselarasan course dengan seluruh elemen O*NET. Importance (IM)
            menjadi bobot; Level (LV) menjadi target kedalaman.
          </p>
          <p className="occupation-summary" id="occupation-summary">
            {occupation
              ? `${occupation.label} (${occupation.code}) · ${int.format(competencies.length)} kompetensi IM/LV + ${int.format(elements.length - competencies.length)} elemen pendukung`
              : "Memuat pekerjaan…"}
          </p>
        </div>
        <div className="page-actions">
          <button className="btn" type="button" onClick={() => window.print()}>
            Cetak laporan
          </button>
        </div>
      </div>

      <details className="panel guide" open>
        <summary>Panduan singkat — 4 langkah</summary>
        <div className="guide-grid">
          <div>
            <b>1.</b> Pilih pekerjaan target. Seluruh elemen O*NET di bawah
            otomatis menyesuaikan pekerjaan itu.
          </div>
          <div>
            <b>2.</b> Cari atau filter kategori, lalu centang elemen yang
            benar-benar dicakup course.
          </div>
          <div>
            <b>3.</b> Isi level course 0–7 untuk kompetensi IM/LV. Task, work
            style, work context, dan software cukup dicentang.
          </div>
          <div>
            <b>4.</b> Centang konfirmasi peninjauan, lalu klik{" "}
            <b>Hitung evaluasi</b>.
          </div>
        </div>
      </details>

      <div className="panel">
        <div className="panel-head">
          <h2>Identitas evaluasi</h2>
          <span className="sub">
            {int.format(competencies.length)} kompetensi IM/LV
          </span>
        </div>
        <div className="form-grid">
          <div className="field">
            <label htmlFor="occupation">1. Pekerjaan target</label>
            <select
              id="occupation"
              value={occupationCode}
              disabled={!occupations.length}
              onChange={(event) => onOccupationChange(event.target.value)}
            >
              {occupations.map((item) => (
                <option key={item.code} value={item.code}>
                  {item.label} ({item.code})
                </option>
              ))}
            </select>
          </div>
          <div className="field">
            <label htmlFor="course-name">2. Nama course (opsional)</label>
            <input
              id="course-name"
              value={courseName}
              onChange={(event) => setCourseName(event.target.value)}
              placeholder="Mis. Data Science Fundamentals"
            />
          </div>
        </div>
      </div>

      <form id="evaluation" onSubmit={submit}>
        <div className="panel" id="competency-panel" ref={tableRef}>
          <div className="panel-head">
            <h2>
              Elemen untuk {occupation?.label || "pekerjaan terpilih"}{" "}
              <span className="sub">
                {int.format(elements.length)} elemen
              </span>
            </h2>
            <div className="toolbar">
              <input
                className="search"
                type="search"
                value={search}
                onChange={(event) => {
                  setSearch(event.target.value);
                  setPage(1);
                }}
                placeholder="Cari kode atau nama elemen…"
                aria-label="Cari elemen"
              />
              <select
                id="kind-filter"
                value={kindFilter}
                onChange={(event) => {
                  setKindFilter(event.target.value);
                  setPage(1);
                }}
                aria-label="Filter kategori"
              >
                <option value="all">
                  Semua kategori ({int.format(elements.length)})
                </option>
                {allKinds.map((kind) => (
                  <option key={kind.key} value={kind.key}>
                    {kind.label} ({int.format(counts.get(kind.key) || 0)})
                  </option>
                ))}
              </select>
              <button
                className="btn"
                type="button"
                onClick={selectVisible}
                title="Centang semua elemen yang tampil di halaman ini"
              >
                Centang halaman ini
              </button>
              <button className="btn" type="button" onClick={clearAll}>
                Kosongkan semua
              </button>
            </div>
          </div>

          <div className="level-guide">
            <b>Panduan:</b> kompetensi IM/LV memakai level 0–7 (0 tidak
            diajarkan · 2 pengenalan · 4 penerapan terbimbing · 6 mandiri · 7
            ahli). Task, work style, work context, dan software cukup dicentang.
            <span className="guide-note">
              Skor berbobot dihitung dari {int.format(competencies.length)}{" "}
              kompetensi IM/LV; elemen pendukung dilaporkan terpisah.
            </span>
            <button className="link-btn" type="button" onClick={onOpenElements}>
              Lihat detail elemen O*NET →
            </button>
          </div>

          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th style={{ width: 34 }}>
                    <input
                      type="checkbox"
                      checked={pageRows.length > 0 && selectedOnPage === pageRows.length}
                      ref={(element) => {
                        if (element) {
                          element.indeterminate =
                            selectedOnPage > 0 && selectedOnPage < pageRows.length;
                        }
                      }}
                      onChange={togglePage}
                      aria-label="Pilih semua di halaman ini"
                    />
                  </th>
                  <th>Elemen</th>
                  <th style={{ width: 180 }}>Ukuran</th>
                  <th className="num" style={{ width: 96 }}>
                    Level course
                  </th>
                  <th style={{ width: 96 }}>Status</th>
                </tr>
              </thead>
              <tbody id="competency-body" ref={bodyRef}>
                {loading ? (
                  <tr>
                    <td colSpan={5} className="empty">
                      Memuat elemen…
                    </td>
                  </tr>
                ) : pageRows.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="empty">
                      Tidak ada elemen yang cocok dengan filter.
                    </td>
                  </tr>
                ) : (
                  pageRows.map((row) => {
                    const active = isSelected(row);
                    const value = row.scored ? selected.get(row.id) ?? "" : "";
                    const statusText = !active
                      ? ["—", ""]
                      : row.scored
                        ? value === ""
                          ? ["Belum diisi", "warn"]
                          : ["Terisi", "ok"]
                        : ["Tercakup", "ok"];
                    return (
                      <tr
                        key={row.id}
                        data-id={row.id}
                        className={active ? "selected" : ""}
                      >
                        <td>
                          <input
                            type="checkbox"
                            checked={active}
                            onChange={() => toggle(row)}
                            aria-label={`Pilih ${row.label}`}
                          />
                        </td>
                        <td>
                          <span className="name">{row.label}</span>
                          <span className="sub">
                            {row.id} · {row.kindLabel}
                          </span>
                        </td>
                        <td className="measure">{measure(row)}</td>
                        <td className="num">
                          {row.scored ? (
                            <input
                              type="number"
                              min="0"
                              max="7"
                              step="0.01"
                              className={`cell-input ${invalidId === row.id ? "invalid" : ""}`}
                              value={value}
                              disabled={!active}
                              onChange={(event) =>
                                setLevel(row.id, event.target.value)
                              }
                              placeholder="0–7"
                              aria-label={`Level course untuk ${row.label}`}
                              title="0 tidak diajarkan · 2 pengenalan · 4 penerapan terbimbing · 6 mandiri · 7 ahli"
                            />
                          ) : (
                            "—"
                          )}
                        </td>
                        <td>
                          <Tag tone={statusText[1]}>{statusText[0]}</Tag>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>

          <div className="table-foot">
            <span id="table-info">
              {filtered.length
                ? `${int.format(start + 1)}–${int.format(start + pageRows.length)} dari ${int.format(filtered.length)} · ${int.format(selectedCount)} kompetensi${supportCount ? ` + ${int.format(supportCount)} elemen pendukung` : ""}${missing ? ` · ${int.format(missing)} belum diisi level` : ""}`
                : "Tidak ada elemen yang cocok."}
            </span>
            <div className="pager">
              <button
                type="button"
                onClick={() => setPage((value) => Math.max(1, value - 1))}
                disabled={currentPage <= 1}
                aria-label="Halaman sebelumnya"
              >
                ‹
              </button>
              <span>
                {currentPage} / {pages}
              </span>
              <button
                type="button"
                onClick={() => setPage((value) => Math.min(pages, value + 1))}
                disabled={currentPage >= pages}
                aria-label="Halaman berikutnya"
              >
                ›
              </button>
            </div>
          </div>

          <div className="review-row">
            <label>
              <input
                type="checkbox"
                checked={review}
                onChange={(event) => setReview(event.target.checked)}
              />{" "}
              Saya sudah meninjau seluruh daftar. Elemen yang tidak dicentang
              berarti tidak dicakup course ini.
            </label>
            <button className="btn primary" type="submit">
              Hitung evaluasi
            </button>
          </div>
          {message ? (
            <p id="status" className={statusInfo ? "info" : ""} role="alert">
              {message}
            </p>
          ) : null}
        </div>
      </form>

      <div ref={resultsRef}>
        <Results
          results={results}
          occupation={occupation}
          courseName={courseName}
        />
      </div>
    </section>
  );
}
