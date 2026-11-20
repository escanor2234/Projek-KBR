export const site = {
  name: "Knowledge-Based Curriculum",
  shortName: "KBC",
  tagline:
    "Sistem pakar untuk mengevaluasi keselarasan kurikulum akademik dengan kebutuhan kompetensi pekerjaan IT.",
  description:
    "Aplikasi ini menghubungkan kebutuhan kompetensi O*NET dengan bukti pembelajaran dari kurikulum, lalu menghitung tingkat cakupan berbobot serta kesenjangan kompetensi secara dapat dijelaskan.",
  footer: {
    copyright: `© ${new Date().getFullYear()} Knowledge-Based Curriculum. Proyek akademik berbasis O*NET.`,
  },
  references: [
    {
      label: "O*NET Database",
      href: "https://www.onetcenter.org/database.html",
    },
  ],
};

export type SiteContent = typeof site;
