import { Badge } from "../ui/Feedback";

export function KnowledgeDiagram() {
  return (
    <figure className="select-none">
      <svg
        viewBox="0 0 480 382"
        role="img"
        aria-labelledby="knowledge-diagram-title knowledge-diagram-desc"
        className="h-auto w-full"
      >
        <title id="knowledge-diagram-title">
          Diagram alur pengetahuan kurikulum
        </title>
        <desc id="knowledge-diagram-desc">
          Occupation dan competency terhubung ke curriculum dan evidence, lalu
          menghasilkan evaluasi cakupan.
        </desc>

        <defs>
          <pattern
            id="dot-grid"
            width="22"
            height="22"
            patternUnits="userSpaceOnUse"
          >
            <circle cx="1.4" cy="1.4" r="1.1" fill="#dbe4f0" />
          </pattern>
        </defs>

        <rect x="0" y="0" width="480" height="382" rx="24" fill="#f8fafc" />
        <rect
          x="0"
          y="0"
          width="480"
          height="382"
          rx="24"
          fill="url(#dot-grid)"
          opacity="0.7"
        />

        <g
          stroke="#b9c8dc"
          strokeWidth="1.4"
          strokeDasharray="5 6"
          fill="none"
        >
          <path d="M240 193 L122 74" />
          <path d="M240 193 L358 74" />
          <path d="M240 193 L122 310" />
          <path d="M240 193 L358 310" />
        </g>

        <g fill="#ffffff" stroke="#d7e1ee" strokeWidth="1.2">
          <rect x="26" y="36" width="164" height="64" rx="14" />
          <rect x="290" y="36" width="164" height="64" rx="14" />
          <rect x="26" y="282" width="164" height="64" rx="14" />
          <rect x="290" y="282" width="164" height="64" rx="14" />
        </g>

        <g fill="#5b8def">
          <circle cx="122" cy="74" r="4" />
          <circle cx="358" cy="74" r="4" />
          <circle cx="122" cy="310" r="4" />
          <circle cx="358" cy="310" r="4" />
        </g>

        <g>
          <rect
            x="168"
            y="155"
            width="144"
            height="76"
            rx="18"
            fill="#243b64"
          />
          <rect
            x="168"
            y="155"
            width="144"
            height="76"
            rx="18"
            fill="none"
            stroke="#f5c96a"
            strokeWidth="2"
            opacity="0.9"
          />
          <text
            x="240"
            y="184"
            textAnchor="middle"
            fontFamily="Plus Jakarta Sans, Inter, sans-serif"
            fontSize="13"
            fontWeight="700"
            fill="#ffffff"
          >
            Evaluasi
          </text>
          <text
            x="240"
            y="202"
            textAnchor="middle"
            fontFamily="Inter, sans-serif"
            fontSize="10.5"
            fill="#c9d6ea"
          >
            Silang bukti + aturan
          </text>
          <circle cx="240" cy="217" r="5" fill="#f5c96a" />
        </g>

        <g fontFamily="Inter, sans-serif">
          <text x="44" y="65" fontSize="13" fontWeight="700" fill="#243b64">
            Occupation
          </text>
          <text x="44" y="84" fontSize="10.5" fill="#718096">
            Profil pekerjaan target
          </text>

          <text x="308" y="65" fontSize="13" fontWeight="700" fill="#243b64">
            Competency
          </text>
          <text x="308" y="84" fontSize="10.5" fill="#718096">
            Bobot &amp; level kebutuhan
          </text>

          <text x="44" y="311" fontSize="13" fontWeight="700" fill="#243b64">
            Curriculum
          </text>
          <text x="44" y="330" fontSize="10.5" fill="#718096">
            CPL · CPMK · RPS · SKS
          </text>

          <text x="308" y="311" fontSize="13" fontWeight="700" fill="#243b64">
            Evidence
          </text>
          <text x="308" y="330" fontSize="10.5" fill="#718096">
            Materi · praktik · asesmen
          </text>
        </g>

        <g>
          <rect x="203" y="252" width="74" height="22" rx="11" fill="#ffffff" stroke="#e2e8f0" />
          <text
            x="240"
            y="267"
            textAnchor="middle"
            fontFamily="Inter, sans-serif"
            fontSize="10"
            fontWeight="700"
            fill="#243b64"
          >
            WCR + gap
          </text>
        </g>
        <path
          d="M240 231 L240 249"
          stroke="#b9c8dc"
          strokeWidth="1.4"
          strokeDasharray="3 4"
        />

        <g fill="#f5c96a">
          <rect x="70" y="132" width="9" height="9" rx="2" />
          <rect x="399" y="222" width="9" height="9" rx="2" />
          <rect x="254" y="112" width="6" height="6" rx="1.5" />
        </g>
      </svg>
      <figcaption className="mt-4 flex flex-wrap items-center gap-2">
        <Badge tone="navy">Explainable</Badge>
        <Badge tone="blue">Evidence-based</Badge>
        <Badge tone="yellow">Human-in-the-loop</Badge>
      </figcaption>
    </figure>
  );
}
