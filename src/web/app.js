const form = document.querySelector("#evaluation");
const controls = document.querySelector("#controls");
const review = document.querySelector("#review");
const status = document.querySelector("#status");
const results = document.querySelector("#results");
const placeholder = document.querySelector("#placeholder");
const number = new Intl.NumberFormat("id-ID", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

async function fetchJson(url, options) {
  const response = await fetch(url, options);
  if (!response.ok) {
    const error = await response.json().catch(() => ({}));
    throw new Error(typeof error.detail === "string" ? error.detail : `Permintaan gagal (HTTP ${response.status}).`);
  }
  return response.json();
}

function showError(message) {
  status.textContent = message;
  status.hidden = false;
}

fetchJson("/api/competencies").then(({ occupation, competencies }) => {
  document.querySelector("#occupation").textContent = `Pekerjaan target: ${occupation.label} (${occupation.code})`;
  const rows = competencies.map((item) => {
    const row = document.createElement("div");
    row.className = "skill";
    const header = document.createElement("label");
    header.className = "skill-header";
    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.name = "competency";
    checkbox.value = item.id;
    const label = document.createElement("span");
    label.textContent = item.label;
    const importance = document.createElement("span");
    importance.className = "number";
    importance.textContent = `IM ${number.format(item.importance)}`;
    header.append(checkbox, label, importance);

    const depth = document.createElement("div");
    depth.className = "depth";
    const levelLabel = document.createElement("label");
    const level = document.createElement("input");
    level.type = "number";
    level.name = `level:${item.id}`;
    level.min = "0";
    level.max = "7";
    level.step = "0.01";
    level.required = true;
    level.setAttribute("aria-label", `Level kurikulum untuk ${item.label} (0-7)`);
    levelLabel.append("Level kurikulum ", level);
    const target = document.createElement("div");
    target.className = "hint";
    target.textContent = `Target Level O*NET: ${number.format(item.required_level)}`;
    depth.append(levelLabel, target);
    if (item.level_anchors.length) {
      const guide = document.createElement("details");
      const summary = document.createElement("summary");
      summary.textContent = "Contoh perilaku O*NET (bahasa Inggris)";
      const examples = document.createElement("ul");
      examples.lang = "en";
      for (const anchor of item.level_anchors) {
        const example = document.createElement("li");
        example.textContent = `Level ${anchor.level}: ${anchor.description}`;
        examples.append(example);
      }
      guide.append(summary, examples);
      depth.append(guide);
    }
    const syncLevel = () => {
      level.disabled = depth.hidden = !checkbox.checked;
    };
    checkbox.addEventListener("change", syncLevel);
    syncLevel();
    row.append(header, depth);
    return row;
  });
  document.querySelector("#competencies").replaceChildren(...rows);
  controls.disabled = false;
}).catch((error) => {
  document.querySelector("#occupation").textContent = "Pekerjaan target tidak dapat dimuat.";
  showError(error.message);
});

form.addEventListener("input", () => {
  results.hidden = true;
  placeholder.hidden = false;
});

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  const fields = new FormData(form);
  const selected_ids = fields.getAll("competency");
  const curriculum_levels = Object.fromEntries(selected_ids.map((id) => [id, Number(fields.get(`level:${id}`))]));
  controls.disabled = true;
  status.hidden = true;
  try {
    const result = await fetchJson("/api/evaluate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ selected_ids, curriculum_levels, review_complete: review.checked }),
    });
    const gaps = result.gaps.map((item) => {
      const row = document.createElement("li");
      row.textContent = `${item.label} (IM ${number.format(item.importance)})`;
      return row;
    });
    document.querySelector("#gaps").replaceChildren(...gaps);
    document.querySelector("#no-gaps").hidden = gaps.length !== 0;
    const depthRows = result.depth_results.map((item) => {
      const row = document.createElement("li");
      const outcome = item.meets_target ? "Memenuhi target" : `Kurang ${number.format(item.shortfall)} poin`;
      row.textContent = `${item.label}: ${number.format(item.curriculum_level)} / ${number.format(item.required_level)}. ${outcome}.`;
      return row;
    });
    const meetsTarget = result.depth_results.filter((item) => item.meets_target).length;
    document.querySelector("#depth-summary").textContent = depthRows.length
      ? `${meetsTarget} dari ${depthRows.length} kompetensi yang diajarkan memenuhi target O*NET. Angka menunjukkan level kurikulum / target.`
      : "Tidak ada kompetensi yang diajarkan untuk dibandingkan dengan target.";
    document.querySelector("#depth-results").replaceChildren(...depthRows);
    placeholder.hidden = true;
    results.hidden = false;
    document.querySelector("#score").textContent = `${number.format(result.weighted_coverage_percent)}%`;
    document.querySelector("#summary").textContent =
      `Coverage berbobot IM. ${result.selected_count} dari ${result.total_count} kompetensi diajarkan ` +
      `(${number.format(result.unweighted_coverage_percent)}% tanpa bobot). ` +
      `Jumlah IM: ${number.format(result.selected_importance)} dari ${number.format(result.total_importance)}.`;
  } catch (error) {
    showError(error.message);
  } finally {
    controls.disabled = false;
  }
});
