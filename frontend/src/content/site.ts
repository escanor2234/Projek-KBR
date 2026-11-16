export const site = {
  name: "Knowledge-Based Curriculum",
  shortName: "KBC",
  tagline:
    "Sistem pakar untuk mengevaluasi keselarasan kurikulum akademik dengan kebutuhan kompetensi pekerjaan IT.",
  description:
    "Aplikasi ini menghubungkan kebutuhan kompetensi dari ESCO dan O*NET dengan bukti pembelajaran dari kurikulum, lalu menghitung tingkat cakupan berbobot serta kesenjangan kompetensi secara dapat dijelaskan.",
  developer: {
    name: "Nama Pengembang",
    role: "Mahasiswa / Peneliti Sistem Informasi",
    bio: "Ganti teks ini dengan perkenalan singkat: latar belakang, minat pada sistem berbasis pengetahuan, dan alasan mengerjakan proyek ini.",
    contribution:
      "Bertanggung jawab pada perancangan model pengetahuan, aturan inferensi, perhitungan coverage, serta antarmuka evaluasi kurikulum.",
    links: [
      { label: "GitHub", href: "https://github.com/" },
      { label: "LinkedIn", href: "https://www.linkedin.com/" },
      { label: "Email", href: "mailto:nama@contoh.ac.id" },
    ],
  },
  footer: {
    copyright: `© ${new Date().getFullYear()} Knowledge-Based Curriculum. Proyek akademik berbasis ESCO dan O*NET.`,
  },
  references: [
    {
      label: "ESCO Classification",
      href: "https://esco.ec.europa.eu/en/classification",
    },
    {
      label: "O*NET Database",
      href: "https://www.onetcenter.org/database.html",
    },
    {
      label: "O*NET Crosswalks",
      href: "https://www.onetcenter.org/crosswalks.html",
    },
  ],
};

export type SiteContent = typeof site;
