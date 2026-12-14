/**
 * Modul contoh untuk demo: satu course lengkap dengan 12 task O*NET,
 * level, dan tools. Dipakai tombol "Muat contoh" di halaman evaluasi.
 *
 * ID task/tool mengikuti `src/data/index.json`, jadi pemetaan ke ontologi
 * tetap eksak (bukan teks bebas).
 */

export interface DemoTask {
  /** ID task pada index O*NET, mis. task-21826. */
  taskId: string;
  /** Level materi 0–7. */
  level: number;
  /** ID software pada index O*NET. */
  toolIds: string[];
}

export interface DemoCourse {
  occupation: string;
  occupationLabel: string;
  name: string;
  description: string;
  tasks: DemoTask[];
}

export const DEMO_COURSE: DemoCourse = {
  occupation: "15-2051.00",
  occupationLabel: "Data Scientists",
  name: "Data Science Fundamentals",
  description:
    "Modul pengantar sains data: pembersihan data, analisis, visualisasi, validasi model, dan presentasi hasil.",
  tasks: [
    {
      taskId: "task-21826",
      level: 5,
      toolIds: [
        "sw-python",
        "sw-structured-query-language-sql",
        "sw-microsoft-excel",
      ],
    },
    { taskId: "task-21823", level: 4, toolIds: ["sw-python", "sw-r"] },
    {
      taskId: "task-21828",
      level: 6,
      toolIds: ["sw-tableau", "sw-microsoft-power-bi"],
    },
    { taskId: "task-21829", level: 5, toolIds: ["sw-microsoft-powerpoint"] },
    { taskId: "task-21827", level: 4, toolIds: ["sw-python", "sw-r"] },
    { taskId: "task-21837", level: 4, toolIds: ["sw-python"] },
    { taskId: "task-21836", level: 4, toolIds: ["sw-microsoft-powerpoint"] },
    { taskId: "task-21838", level: 5, toolIds: ["sw-python", "sw-git"] },
    { taskId: "task-21831", level: 4, toolIds: ["sw-microsoft-excel"] },
    { taskId: "task-21832", level: 4, toolIds: ["sw-tableau"] },
    { taskId: "task-21833", level: 4, toolIds: [] },
    { taskId: "task-21835", level: 4, toolIds: [] },
  ],
};
