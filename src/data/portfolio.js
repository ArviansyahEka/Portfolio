/**
 * Central Portfolio Data Store — Populated from Arviansyah Eka Pasyutra Kaerumantana's CV.
 * Supports bilingual editorial copy ('en' default matching raflymaulana.com, plus 'id' Bahasa Indonesia).
 */

export const portfolioData = {
  profile: {
    fullName: "Arviansyah Eka Pasyutra Kaerumantana",
    displayLines: ["Arviansyah Eka", "Pasyutra Kaerumantana"],
    shortName: "Arviansyah",
    email: "arviansyahekapk@gmail.com",
    phone: "+6287780849448",
    whatsappUrl: "https://wa.me/6287780849448",
    linkedinUrl: "https://www.linkedin.com/in/arviansyaheka/",
    githubUrl: "https://github.com/arviansyaheka",
    location: {
      en: "Surabaya & Yogyakarta, Indonesia",
      id: "Surabaya & Yogyakarta, Indonesia"
    },
    eyebrow: {
      en: "UI/UX Designer, Fullstack Developer & AI Researcher  ·  Surabaya & Yogyakarta, Indonesia",
      id: "UI/UX Designer, Fullstack Developer & AI Researcher  ·  Surabaya & Yogyakarta, Indonesia"
    },
    roleSummary: {
      en: "UI/UX Designer, Fullstack Developer, AI Trainer & Researcher",
      id: "UI/UX Designer, Fullstack Developer, AI Trainer & Researcher"
    },
    bio: {
      en: [
        `Arviansyah Eka Pasyutra Kaerumantana is a software designer and engineer based in Surabaya and Yogyakarta, Indonesia. Pursuing <strong>Applied Software Engineering Technology</strong> at <a href="https://ugm.ac.id" target="_blank" rel="noopener noreferrer">Universitas Gadjah Mada</a>, he crafts user-centered digital products, comprehensive design systems, and dual-sided operational dashboards that bridge human clarity with engineering rigor.`,
        `His work spans <em>UI/UX architecture, full-stack web engineering, and data-driven operations</em>, often simultaneously. He has co-developed civic waste-management ecosystems and structured Figma component systems at <a href="https://citiasiainc.id/" target="_blank" rel="noopener noreferrer"><strong>Citiasia Inc.</strong></a>, delivered public-service portals and cloud-integrated CCTV infrastructure for <strong>Central Mamuju Regency</strong>, and engineered harvest &amp; logistics platforms at <a href="https://www.senyumcerdas.id/" target="_blank" rel="noopener noreferrer"><strong>Senyum Cerdas</strong></a>.`,
        `Arviansyah’s current focus lies at the intersection of <strong>privacy-first artificial intelligence and human-computer interaction</strong>—translating local document processing, AI output evaluation, and knowledge-management workflows into interfaces people can genuinely trust.`
      ],
      id: [
        `Arviansyah Eka Pasyutra Kaerumantana adalah perancang antarmuka dan pengembang perangkat lunak yang berbasis di Surabaya dan Yogyakarta, Indonesia. Menempuh pendidikan <strong>Teknologi Rekayasa Perangkat Lunak</strong> di <a href="https://ugm.ac.id" target="_blank" rel="noopener noreferrer">Universitas Gadjah Mada</a>, ia merancang produk digital berpusat pada pengguna, sistem desain terstruktur, serta dasbor operasional dua sisi yang menyelaraskan estetika desain dengan kebutuhan teknis.`,
        `Karyanya mencakup <em>arsitektur UI/UX, pengembangan web full-stack, dan analisis data</em> secara terpadu. Ia turut mengembangkan ekosistem pengelolaan sampah digital di <a href="https://citiasiainc.id/" target="_blank" rel="noopener noreferrer"><strong>Citiasia Inc.</strong></a>, membangun portal layanan publik dan pemantauan CCTV berbasis cloud untuk <strong>Pemerintah Kabupaten Mamuju Tengah</strong>, serta merancang sistem informasi panen dan logistik kelapa sawit di <a href="https://www.senyumcerdas.id/" target="_blank" rel="noopener noreferrer"><strong>Senyum Cerdas</strong></a>.`,
        `Fokus Arviansyah saat ini berada pada persimpangan <strong>kecerdasan buatan berorientasi privasi dan interaksi manusia-komputer</strong>—menerjemahkan pemrosesan dokumen lokal, evaluasi keluaran AI, dan manajemen basis pengetahuan menjadi antarmuka yang aksesibel dan tepercaya.`
      ]
    }
  },

  navigation: [
    {
      href: "/projects",
      label: { en: "Projects", id: "Proyek" }
    },
    {
      href: "/professional-works",
      label: { en: "Professional Works", id: "Pengalaman Kerja" }
    },
    {
      href: "/credentials",
      label: { en: "Credentials", id: "Kredensial" }
    },
    {
      href: "/consultancy",
      label: { en: "Work with Arviansyah", id: "Kolaborasi" }
    },
    {
      href: "/blog",
      label: { en: "Blog", id: "Catatan" }
    }
  ],

  socials: [
    { label: "LinkedIn", url: "https://www.linkedin.com/in/arviansyaheka/" },
    { label: "GitHub", url: "https://github.com/arviansyaheka" },
    { label: "WhatsApp", url: "https://wa.me/6287780849448" }
  ],

  projects: [
    {
      slug: "streamer-donation-overlays",
      title: "Streamer Donation Overlays",
      category: {
        en: "REAL-TIME BROADCAST & TAKO.ID ALERT WIDGETS",
        id: "WIDGET OVERLAY DONASI STREAMER & OBS"
      },
      status: {
        type: "active",
        label: { en: "Active", id: "Aktif" }
      },
      period: {
        en: "2025 to present",
        id: "2025 – Sekarang"
      },
      organization: "Independent · Tako.id / OBS",
      image: "/images/project-streamer-overlays.svg",
      stack: ["HTML5", "CSS3 Keyframes", "Tailwind CSS v4", "Vanilla JS", "OBS Browser Source", "Tako.id"],
      url: "/projects/streamer-donation-overlays",
      description: {
        en: "Custom real-time donation alert overlays engineered for OBS Studio and Tako.id live streams. Features four distinct visual themes—Midnight Neon, Solar Ember Gold, Crimson Rose Burst, and Esports Neo-Brutalist HUD—with procedural particles, glassmorphism & solid brutalist cards, and inline sticker parsing.",
        id: "Kustomisasi widget overlay notifikasi donasi real-time untuk live streaming di OBS Studio dan Tako.id. Menghadirkan empat tema visual—Midnight Neon, Solar Ember Gold, Crimson Rose Burst, dan Esports Neo-Brutalist HUD—dengan partikel api, efek ledakan logo, kartu glassmorphism & esports, serta parser stiker otomatis."
      }
    },
    {
      slug: "sirkular",
      title: "Sirkular",
      category: {
        en: "DIGITAL WASTE MANAGEMENT PLATFORM",
        id: "PLATFORM PENGELOLAAN SAMPAH DIGITAL"
      },
      status: {
        type: "active",
        label: { en: "Featured", id: "Unggulan" }
      },
      period: {
        en: "Aug 2025 to Dec 2025",
        id: "Agu 2025 – Des 2025"
      },
      organization: "Citiasia Inc.",
      image: "/images/project-sirkular.jpg",
      stack: ["Figma", "Design Systems", "Blender", "Illustrator", "After Effects", "Photoshop"],
      url: null,
      description: {
        en: "A dual-sided civic waste-management ecosystem connecting citizens and collection couriers, developed for the Citiasia Inc. internship programme. Anchored by a modular Figma design system and structured UI handoff documentation that reduced engineering handoff time by ~30%.",
        id: "Platform pengelolaan sampah digital dua sisi untuk warga dan kurir yang dikembangkan dalam program magang Citiasia Inc. Dilengkapi sistem desain lengkap di Figma dan dokumentasi UI terstruktur yang memangkas waktu serah terima pengembangan sekitar 30%."
      }
    },
    {
      slug: "aifa",
      title: "AIFA — AI For All",
      category: {
        en: "PRIVACY-FIRST LOCAL DOCUMENT AI",
        id: "CHATBOT AI DOKUMEN LOKAL & BASIS PENGETAHUAN"
      },
      status: {
        type: "active",
        label: { en: "Featured", id: "Unggulan" }
      },
      period: {
        en: "Aug 2025 to Dec 2025",
        id: "Agu 2025 – Des 2025"
      },
      organization: "Citiasia Inc.",
      image: "/images/project-aifa.jpg",
      stack: ["Figma", "Illustrator", "Photoshop", "Privacy-First AI UX"],
      url: null,
      description: {
        en: "Secure AI-powered chat platform built strictly around local documents without relying on external online chatbot databases. Encompasses seamless document upload pipelines, transparent conversational querying, and a dedicated knowledge-base management interface.",
        id: "Platform chatbot AI aman berbasis dokumen lokal tanpa bergantung pada basis data chatbot daring eksternal. Mencakup alur unggah dokumen, percakapan AI yang intuitif, serta antarmuka pengelolaan basis pengetahuan berorientasi privasi dan keamanan data."
      }
    },
    {
      slug: "palongaan",
      title: "Palongaan.go.id",
      category: {
        en: "E-GOVERNMENT & CLOUD CCTV PORTAL",
        id: "PORTAL PEMERINTAHAN DESA & CCTV CLOUD"
      },
      status: {
        type: "active",
        label: { en: "Active", id: "Aktif" }
      },
      period: {
        en: "Jun 2025 to Aug 2025",
        id: "Jun 2025 – Agu 2025"
      },
      organization: "Pemerintah Kabupaten Mamuju Tengah",
      image: "/images/project-palongaan.jpg",
      stack: ["Laravel", "Tailwind CSS", "Bootstrap", "Proxmox", "TP-Link VIGI", "Figma"],
      url: "https://palongaan.go.id",
      description: {
        en: "Official public-sector web portal for Central Mamuju Regency delivering village profiles, regional document governance, citizen services, and live cloud-integrated CCTV monitoring built atop Proxmox and TP-Link VIGI infrastructure.",
        id: "Platform digital pemerintah untuk profil desa, layanan publik, pengelolaan dokumen, serta integrasi pemantauan CCTV berbasis cloud. Dirancang sesuai standar aksesibilitas sektor publik dan keamanan pemerintah dengan dukungan server Proxmox dan sistem TP-Link VIGI."
      }
    },
    {
      slug: "avara",
      title: "AVARA",
      category: {
        en: "SMART HOME IOT AUTOMATION APP",
        id: "APLIKASI MOBILE SMART HOME IOT"
      },
      status: {
        type: "active",
        label: { en: "Featured", id: "Unggulan" }
      },
      period: {
        en: "Feb 2025 to Jun 2025",
        id: "Feb 2025 – Jun 2025"
      },
      organization: "Universitas Gadjah Mada",
      image: "/images/project-avara.jpg",
      stack: ["Figma", "Flutter", "Kotlin", "Firebase", "ESP32"],
      url: null,
      description: {
        en: "Intelligent home automation mobile dashboard built by a self-initiated 24-person team at Universitas Gadjah Mada. Led UI/UX design and Android implementation—translating ESP32 IoT telemetry, early warning alerts, and AI energy monitoring into a sleek mobile experience.",
        id: "Aplikasi dasbor otomatisasi rumah pintar yang dibangun bersama tim beranggotakan 24 orang di Universitas Gadjah Mada. Berperan sebagai UI/UX Designer dan Android Developer untuk menerjemahkan fitur IoT ESP32, peringatan dini, dan pemantauan energi AI ke antarmuka mobile yang intuitif."
      }
    },
    {
      slug: "acms",
      title: "ACMS — TBS Operations",
      category: {
        en: "AUTOMATIC CONTROLLING & MONITORING SYSTEM",
        id: "SISTEM INFORMASI PANEN & LOGISTIK SAWIT"
      },
      status: {
        type: "past",
        label: { en: "Delivered", id: "Selesai" }
      },
      period: {
        en: "Aug 2024 to Dec 2024",
        id: "Agu 2024 – Des 2024"
      },
      organization: "Senyum Cerdas Indonesia",
      image: "/images/project-acms.jpg",
      stack: ["React", "Full-Stack Web", "Cloud Deployment", "Data Analytics"],
      url: null,
      description: {
        en: "Automatic Controlling and Monitoring System for palm oil Fresh Fruit Bunch (TBS) operations—covering harvest transactions, pricing charts, fleet logistics, and production analytics. Built within a 10-person team using React and integrated cloud deployment workflows.",
        id: "Sistem informasi pengelolaan kelapa sawit (Tandan Buah Segar / TBS) yang dibangun bersama tim beranggotakan 10 orang di Senyum Cerdas Indonesia. Mengelola transaksi panen, grafik harga & produksi, serta logistik pengiriman menggunakan antarmuka React dan layanan cloud."
      }
    },
    {
      slug: "denteksi",
      title: "Denteksi",
      category: {
        en: "AI-ASSISTED DENTAL SCREENING PLATFORM",
        id: "PLATFORM SKRINING KESEHATAN GIGI BERBASIS AI"
      },
      status: {
        type: "past",
        label: { en: "Delivered", id: "Selesai" }
      },
      period: {
        en: "Aug 2024 to Dec 2024",
        id: "Agu 2024 – Des 2024"
      },
      organization: "Senyum Cerdas Indonesia",
      image: "/images/project-denteksi.jpg",
      stack: ["VGG Image Annotator", "Google Colab", "AI Training", "Data Analysis"],
      url: null,
      description: {
        en: "Web-based AI dental screening platform supporting accessible oral health detection across clinics and communities. Contributed as AI Trainer and Data Analyst—performing structured dental image annotation and dataset preprocessing for AI-assisted diagnosis.",
        id: "Platform skrining kesehatan gigi berbasis AI untuk memperluas akses deteksi dini di puskesmas, klinik, dan masyarakat. Berkontribusi sebagai AI Trainer dan Data Analyst melalui anotasi citra gigi serta penyiapan dataset terstruktur untuk diagnosis berbantuan AI."
      }
    }
  ],

  experiences: [
    {
      period: { en: "Aug 2025 – Dec 2025", id: "Agu 2025 – Des 2025" },
      company: "Citiasia Inc.",
      companyUrl: "https://citiasiainc.id/",
      location: "Jakarta, Indonesia",
      role: {
        en: "UI/UX Designer Intern",
        id: "UI/UX Designer Intern"
      },
      summary: {
        en: "Co-developed Sirkular, a dual-sided digital waste-management platform for citizens and couriers within a 15-member cohort, while designing AIFA—a privacy-oriented AI document chatbot with local processing and a dedicated knowledge-base console. Established an organized Figma design system and UI documentation that cut developer handoff time by roughly 30%, collaborating closely with engineers and crafting visual assets across Figma, Blender, Illustrator, Photoshop, and After Effects.",
        id: "Mengembangkan platform pengelolaan sampah digital (Sirkular) untuk warga dan kurir bersama 15 anggota tim, serta merancang AIFA—chatbot AI berbasis dokumen lokal dengan fokus privasi dan antarmuka pengelolaan basis pengetahuan. Membangun sistem desain lengkap di Figma yang memangkas waktu serah terima pengembangan sekitar 30%, menggunakan Figma, Blender, Adobe Illustrator, Photoshop, dan After Effects."
      },
      highlights: {
        en: [
          "Reduced design-to-development handoff time by ~30% via modular Figma components & structured UI specs.",
          "Designed two-sided dashboards for citizens & couriers focused on intuitive usability and sustainable habits.",
          "Translated local AI document-processing & privacy-first UX principles into accessible conversational workflows."
        ],
        id: [
          "Memangkas waktu serah terima pengembangan ~30% melalui komponen Figma terorganisasi dan dokumentasi UI.",
          "Membangun dasbor dua sisi yang intuitif bagi warga dan kurir untuk mendorong perilaku berkelanjutan.",
          "Menerapkan prinsip UX berorientasi privasi dan aksesibilitas pada alur chatbot AI pemrosesan dokumen lokal."
        ]
      }
    },
    {
      period: { en: "Jun 2025 – Aug 2025", id: "Jun 2025 – Agu 2025" },
      company: "Pemerintah Kabupaten Mamuju Tengah",
      location: "Mamuju Tengah, Indonesia",
      role: {
        en: "IT Support & Web Developer",
        id: "IT Support & Web Developer"
      },
      summary: {
        en: "Engineered and maintained Palongaan.go.id, an integrated e-government platform serving village profiles, public administration, document management, and live cloud-based CCTV feeds. Designed accessible citizen interfaces compliant with public-sector security guidelines while supporting network virtualization and surveillance deployment with Laravel, Tailwind CSS, Bootstrap, Proxmox, and TP-Link VIGI.",
        id: "Mengembangkan dan memelihara Palongaan.go.id untuk profil desa, layanan publik, pengelolaan dokumen, dan pemantauan CCTV berbasis cloud. Merancang antarmuka yang mudah diakses sesuai standar aksesibilitas sektor publik dan persyaratan keamanan pemerintah, serta mendukung penerapan jaringan dan server menggunakan Laravel, Bootstrap, Tailwind CSS, Proxmox, dan TP-Link VIGI."
      },
      highlights: {
        en: [
          "Integrated cloud-streamed TP-Link VIGI CCTV monitoring directly into the public service web portal.",
          "Aligned civic interfaces with public-sector accessibility benchmarks and government security requirements.",
          "Supported server virtualization and on-premise network administration using Proxmox."
        ],
        id: [
          "Mengintegrasikan sistem pemantauan CCTV berbasis cloud langsung ke dalam platform layanan publik.",
          "Menyelaraskan antarmuka dengan standar aksesibilitas sektor publik dan keamanan pemerintah.",
          "Mendukung infrastruktur jaringan dan virtualisasi server menggunakan Proxmox serta TP-Link VIGI."
        ]
      }
    },
    {
      period: { en: "Aug 2024 – Dec 2024", id: "Agu 2024 – Des 2024" },
      company: "Senyum Cerdas",
      companyUrl: "https://www.senyumcerdas.id/",
      location: "Indonesia",
      role: {
        en: "Full Stack Developer, AI Trainer & Data Analyst Intern",
        id: "Full Stack Developer, AI Trainer & Data Analyst Intern"
      },
      summary: {
        en: "Collaborated inside a 10-person engineering team to deliver a palm oil (TBS) operational information system spanning harvest data capture, fleet logistics, and delivery tracking. Built responsive React frontends, coordinated cloud service integrations and deployment pipelines, evaluated AI outputs and operational datasets, and led frontend optimization and QA testing.",
        id: "Berkolaborasi dalam tim pengembangan beranggotakan 10 orang untuk membangun sistem informasi pengelolaan kelapa sawit (TBS) mencakup data panen, logistik, dan pengiriman. Membangun antarmuka responsif dengan React, mengoordinasikan deployment serta integrasi cloud, mengevaluasi data & keluaran AI, serta mendukung optimasi frontend dan pengujian sistem."
      },
      highlights: {
        en: [
          "Built responsive React interfaces for end-to-end harvest recording, logistics scheduling, and dispatch.",
          "Coordinated cloud service integration and deployment workflows across a 10-member engineering squad.",
          "Conducted AI output evaluation, operational data analysis, and frontend QA optimization."
        ],
        id: [
          "Membangun antarmuka React responsif untuk pengelolaan data panen, logistik, dan pengiriman.",
          "Mengoordinasikan alur deployment dan integrasi layanan cloud bersama tim beranggotakan 10 orang.",
          "Mendukung evaluasi keluaran AI, analisis data, optimasi frontend, dan pengujian sistem."
        ]
      }
    },
    {
      period: { en: "Feb 2024 – Feb 2025", id: "Feb 2024 – Feb 2025" },
      company: "Universitas Gadjah Mada",
      location: "Yogyakarta, Indonesia",
      role: {
        en: "Assistant Lecturer — Basic Application Project",
        id: "Asisten Dosen — Proyek Aplikasi Dasar"
      },
      summary: {
        en: "Mentored undergraduate Software Engineering Technology cohorts in conceiving, architecting, and shipping foundational software projects. Guided technical debugging, agile team coordination, and milestone tracking—bridging communication between student teams and faculty lecturers while instilling real-world software engineering standards.",
        id: "Membimbing mahasiswa mengembangkan dan menerapkan proyek perangkat lunak hingga memahami seluruh tahapan rekayasa perangkat lunak. Mengarahkan pemecahan masalah teknis, koordinasi tim, dan pencapaian milestone sebagai jembatan komunikasi antara mahasiswa dan dosen."
      },
      highlights: {
        en: [
          "Guided student teams across architecture, troubleshooting, version control, and structured delivery.",
          "Bridged milestone evaluations and technical reviews between undergraduate squads and supervising faculty."
        ],
        id: [
          "Mengarahkan pemecahan masalah teknis, koordinasi tim, dan pengelolaan proyek secara terstruktur.",
          "Membantu mahasiswa menerapkan alur kerja dan praktik terbaik pengembangan perangkat lunak dunia nyata."
        ]
      }
    }
  ],

  credentials: {
    education: [
      {
        period: { en: "Aug 2022 – Jan 2027", id: "Agu 2022 – Jan 2027" },
        institution: "Universitas Gadjah Mada",
        location: "Yogyakarta, Indonesia",
        degree: {
          en: "Bachelor of Applied Software Engineering Technology (D4 / Sarjana Terapan TRPL)",
          id: "Sarjana Terapan Teknologi Rekayasa Perangkat Lunak (TRPL)"
        },
        details: {
          en: "Focused on human-centered software design, full-stack web systems, data analysis, and applied software engineering methodology; served as Assistant Lecturer for Basic Application Project (2024–2025).",
          id: "Berfokus pada perancangan antarmuka berpusat pada pengguna, pengembangan sistem web full-stack, analisis data, dan rekayasa perangkat lunak terapan; aktif sebagai Asisten Dosen Proyek Aplikasi Dasar (2024–2025)."
        }
      }
    ],
    certifications: [
      {
        year: "2025",
        title: "Programming and Software Development Certification",
        issuer: "Badan Nasional Sertifikasi Profesi (BNSP)",
        details: {
          en: "National professional competency certification verifying structured programming, software construction, debugging, and production engineering standards.",
          id: "Sertifikasi kompetensi profesi nasional yang memvalidasi standar pemrograman terstruktur, konstruksi perangkat lunak, dan praktik rekayasa sistem."
        }
      }
    ],
    skills: [
      {
        name: { en: "UI/UX Design & Design Systems", id: "UI/UX Design & Sistem Desain" },
        level: 5,
        max: 5,
        tools: "Figma, Design Systems, Prototyping, Privacy-First AI UX, Accessibility, Blender, Adobe CC"
      },
      {
        name: { en: "Backend & Infrastructure Engineering", id: "Pengembangan Backend & Infrastruktur" },
        level: 4,
        max: 5,
        tools: "Node.js, Laravel, REST APIs, Cloud Deployment, Proxmox, TP-Link VIGI"
      },
      {
        name: { en: "AI Output Evaluation & Data Research", id: "Evaluasi Keluaran AI & Analisis Data" },
        level: 4,
        max: 5,
        tools: "AI Training, LLM/RAG Output Evaluation, Knowledge-Base UX, Operational Data Analysis"
      },
      {
        name: { en: "Frontend Web Development", id: "Pengembangan Frontend" },
        level: 4,
        max: 5,
        tools: "React, Modern JavaScript (ES2024), HTML5/CSS3, Tailwind CSS, Bootstrap"
      }
    ],
    languages: [
      {
        name: { en: "Bahasa Indonesia", id: "Bahasa Indonesia" },
        proficiency: { en: "Native proficiency", id: "Penutur asli" },
        level: 5
      },
      {
        name: { en: "English", id: "Bahasa Inggris" },
        proficiency: { en: "Professional working proficiency", id: "Kemahiran kerja profesional" },
        level: 4
      }
    ]
  },

  consultancy: {
    subtitle: {
      en: "Product design, full-stack engineering, and AI UX collaboration.",
      id: "Kolaborasi desain produk, rekayasa web full-stack, dan evaluasi AI UX."
    },
    paragraphs: {
      en: [
        `Arviansyah partners with startups, research teams, and public-sector organizations to take software products from early ambiguity to clean, deployable reality—combining <strong>structured UI/UX design systems</strong> with hands-on <strong>full-stack implementation</strong>.`,
        `Most teams lose velocity at the seam between design and engineering: components drift, edge cases surface late, and AI features overwhelm end users. By designing modular Figma systems built around real technical constraints—proven to cut handoff time by up to <strong>30%</strong>—Arviansyah helps teams ship cohesive interfaces without friction.`,
        `He is available for select engagements across <strong>UI/UX product design &amp; design systems</strong>, <strong>full-stack web development</strong> (Node.js, React, Laravel), and <strong>privacy-first AI interface design &amp; output evaluation</strong>.`,
        `Whether you need an embedded product designer-engineer for a new platform, an accessible civic portal, or human-centered evaluation of an AI workflow, write directly with a brief note about what you are building.`
      ],
      id: [
        `Arviansyah berkolaborasi dengan startup, tim riset, dan institusi layanan publik untuk menerjemahkan gagasan produk digital menjadi sistem yang rapi, aksesibel, dan siap diterapkan—menggabungkan <strong>sistem desain UI/UX terstruktur</strong> dengan <strong>implementasi full-stack</strong>.`,
        `Banyak tim kehilangan kecepatan pada titik serah terima antara desain dan kode. Dengan merancang sistem komponen Figma yang sejak awal selaras dengan batasan teknis—terbukti memangkas waktu serah terima pengembangan hingga <strong>30%</strong>—Arviansyah membantu tim merilis antarmuka yang konsisten dan efisien.`,
        `Ia terbuka untuk kolaborasi terpilih pada ranah <strong>desain produk UI/UX &amp; sistem desain</strong>, <strong>pengembangan aplikasi web full-stack</strong> (Node.js, React, Laravel), serta <strong>perancangan antarmuka AI berorientasi privasi &amp; evaluasi keluaran AI</strong>.`,
        `Silakan kirimkan pesan singkat mengenai produk atau masalah yang sedang Anda bangun melalui surel atau formulir kolaborasi di bawah ini.`
      ]
    }
  }
};
