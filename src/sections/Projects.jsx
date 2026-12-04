import { useState } from 'react';
import './Projects.css';
import Reveal from '../components/Reveal';
import GithubContributions from '../components/GithubContributions';

const CATEGORIES = ["All", "Systems", "AI", "Mobile", "Web App", "Tools"];

const projects = [
  {
    id: "justfit",
    categories: ["Mobile"],
    title: "JustFit",
    fullTitle: "JustFit — Gym Management App",
    kind: "Gym Management App",
    highlight: "Runs a whole gym — members, plans, payments, attendance, fingerprint check-ins",
    description: "A Flutter + Supabase app that runs a whole gym: branches, members, plans and memberships, payments and expenses, attendance, trainers and staff with role-based access, classes, reports (PDF/Excel with charts), notifications, subscription/trial, and a member portal. Fingerprint/face machine check-ins work live in the app. Backend: Node.js/Express + Supabase Edge Functions (TypeScript), PostgreSQL with row-level security.",
    tags: ["Flutter", "Dart", "Riverpod", "GoRouter", "Supabase", "PostgreSQL", "Node.js", "Express", "TypeScript", "Next.js"],
    actions: [
      { label: "Download APK", href: "https://github.com/mah3shbishnoi/JustFit/releases/latest", variant: "secondary", icon: "download" },
      { label: "GitHub", href: "https://github.com/mah3shbishnoi/JustFit", variant: "primary", icon: "github" }
    ]
  },
  {
    id: "krypton",
    categories: ["AI", "Systems", "Mobile"],
    title: "Krypton",
    fullTitle: "Krypton — AI Audio Pendant",
    kind: "AI Audio Pendant",
    highlight: "Wearable pendant that turns audio into meeting notes, reminders and a daily summary",
    description: "I built the whole application end-to-end as a freelancer: the Zephyr firmware and the Flutter app. A DIY AI audio pendant: the pendant records audio, and the app turns it into meeting notes, reminders, a daily summary, and tells up to 4 speakers apart. Firmware: Zephyr RTOS in C on Seeed XIAO nRF52840 Sense, BLE audio streaming, PDM mic, IMU sleep/wake, microSD self-test. App: Flutter with local voice activity detection, SQLite, hold-to-talk notes and reminders, daily recap, Memories search, and speaker diarization for up to 4 voices; speech recognition via Groq Whisper, Sarvam, or on-device Qwen3-ASR.",
    tags: ["Flutter", "Dart", "Zephyr", "Embedded C", "BLE", "SQLite", "Python"],
    images: [
      "images/krypton/home.png",
      "images/krypton/settings.png",
      "images/krypton/reminder.png",
      "images/krypton/Pendant.png"
    ],
    actions: [
      { label: "Source Code", href: "https://github.com/mah3shbishnoi/krypton", variant: "primary", icon: "github" },
      { label: "Download APK", href: "https://github.com/mah3shbishnoi/krypton/releases/latest", variant: "secondary", icon: "download" }
    ]
  },
  {
    id: "iron-eye",
    categories: ["AI", "Systems", "Mobile"],
    title: "Iron Eye",
    fullTitle: "Iron Eye — AI Gym Coach",
    kind: "AI Gym Coach",
    highlight: "Phone-camera gym coach that counts only full, correct reps",
    description: "I built the whole application end-to-end as a freelancer: the Zephyr firmware and the Flutter app. An AI gym coach app: Google ML Kit Pose Detection (33 landmarks) with a live skeleton overlay, joint-angle math and a rep state machine count squats, push-ups and bench presses — a rep only counts when the full movement is done. A BLE IMU sensor with Zephyr firmware adds barbell velocity, e1RM and fatigue tracking. Camera mode works without the sensor.",
    tags: ["Flutter", "Dart", "Riverpod", "ML Kit", "Zephyr", "Embedded C", "BLE", "SQLite"],
    images: [
      "images/iron-eye/workout.png",
      "images/iron-eye/recovery.png",
      "images/iron-eye/workoutIMG.png"
    ],
    actions: [
      { label: "Source Code", href: "https://github.com/mah3shbishnoi/Iron-Eyes", variant: "primary", icon: "github" },
      { label: "Download APK", href: "https://github.com/mah3shbishnoi/Iron-Eyes/releases/latest", variant: "secondary", icon: "download" }
    ]
  },
  {
    id: "relay",
    categories: ["Systems"],
    title: "Relay",
    fullTitle: "Relay — Distributed Job Scheduler",
    kind: "Distributed Systems & Fault-Tolerant Backend",
    description: "Single-node task runners fail silently under worker crashes and cannot distribute or retry workloads. Built a distributed job scheduler from scratch with task queueing, worker heartbeats, fault-tolerant retries, and state persistence—improving throughput from 128 to 550 jobs/s with automatic recovery on node failure.",
    highlight: "550 jobs/s throughput with automatic recovery on node failure",
    tags: ["Java 21", "Spring Boot", "PostgreSQL"],
    github: "https://github.com/mah3shbishnoi/relay",
    demo: ""
  },
  {
    id: "codesense-eval",
    categories: ["AI"],
    title: "CodeSense Eval",
    fullTitle: "CodeSense Eval — LLM Bug-Detection Study",
    kind: "LLM Evaluation & Static Analysis",
    description: "Teams adopt LLMs for code review without knowing which models actually catch real bugs versus false positives. Built an automated evaluation harness to benchmark LLMs on real buggy code samples, measuring precision, recall, and failure modes—tested across 7 configs with 27 pytest tests.",
    highlight: "Tested 7 LLM evaluation configs with 27 pytest tests",
    tags: ["Python", "Pydantic", "AST", "BM25", "Ruff"],
    github: "https://github.com/mah3shbishnoi/codesense",
    demo: ""
  },
  {
    id: "barge-in",
    categories: ["AI"],
    title: "Real-Time Barge-In Voice AI",
    fullTitle: "Real-Time Barge-In Detection for Voice AI",
    kind: "Voice AI & Low-Latency Audio Pipeline",
    description: "Voice assistants feel robotic when they keep talking over a user who tries to interrupt. Built an end-to-end streaming voice pipeline that monitors mic audio while the AI speaks and halts text-to-speech the moment user speech starts—cutting interruption response to ~100ms using local Silero VAD and sentence-level LLM token streaming with 32ms frames.",
    highlight: "~100ms interruption response via Silero VAD & 32ms frames",
    tags: ["Python", "Silero VAD", "Groq Whisper", "LLM APIs", "Edge TTS", "SoundDevice"],
    github: "https://github.com/mah3shbishnoi/real-time-barge-in-detection",
    demo: ""
  },
  {
    id: "opslens",
    categories: ["Web App"],
    title: "OpsLens",
    fullTitle: "OpsLens — Engineering Operations Console",
    kind: "Repository Observability & Telemetry Platform",
    description: "Editorial engineering operations and repository observability console connecting directly to GitHub REST API telemetry. Visualizes real-time PR merge velocity, issue resolution flow, 30-day commit trends, and release cadence through Pinia state management and Apache ECharts.",
    highlight: "Production telemetry with Apache ECharts & GitHub REST API",
    tags: ["Vue 3", "TypeScript", "Pinia", "Apache ECharts", "GitHub API"],
    github: "https://github.com/mah3shbishnoi/opslens",
    demo: "https://opslens-mah3sh.vercel.app",
    demoLabel: "Open App",
    image: "images/opslens.png"
  },
  {
    id: "devnote",
    categories: ["Web App"],
    title: "DevNote",
    fullTitle: "DevNote — Professional Developer Workspace",
    kind: "Local-First Technical Documentation IDE",
    description: "A browser-native, local-first technical documentation IDE engineered for software developers. Features native IndexedDB persistence, live GFM rendering, Prism.js syntax highlighting, fast in-memory full-text search (⌘P), and ZIP workspace archive exports.",
    highlight: "Zero-tracking, local-first IndexedDB persistence with ⌘P search",
    tags: ["JavaScript", "IndexedDB", "Marked.js", "Prism.js", "Vite"],
    github: "https://github.com/mah3shbishnoi/devnote",
    demo: "https://devnote-mah3sh.vercel.app",
    demoLabel: "Open App",
    image: "images/devnote.png"
  },
  {
    id: "wlayout",
    categories: ["Tools"],
    title: "wlayout",
    fullTitle: "wlayout — State-Aware Hyprland Workspace Manager",
    kind: "Linux Systems & Wayland Window Management",
    description: "Smart, state-aware workspace layout manager for Hyprland. Preserves pixel-accurate floating/tiled window geometry, traverses the process tree to restore active shell working directories (cd), and recovers running foreground commands like btop and nvim.",
    highlight: "Process tree traversal with shell cwd recovery & Lua dispatch",
    tags: ["Hyprland", "Lua", "Bash", "Linux", "Wayland"],
    github: "https://github.com/mah3shbishnoi/wlayout",
    demo: ""
  },
  {
    id: "license-key",
    categories: ["Web App"],
    title: "License Key Management System",
    fullTitle: "Hardware-Locked License Key Management",
    kind: "Enterprise Security & Hardware-Locked Licensing",
    description: "Built a software licensing system to generate and securely verify activation keys, controlling application access based on credentials. Implemented device-specific hardware validation by associating activated licenses with the system's NIC MAC address.",
    highlight: "Cryptographic verification with NIC MAC-bound hardware restrictions",
    tags: ["C#", ".NET Framework", "MVC", "MySQL", "Cryptography"],
    github: "https://github.com/mah3shbishnoi",
    demo: ""
  },
  {
    id: "activity-tracker",
    categories: ["Web App"],
    title: "Activity Tracker",
    fullTitle: "Real-Time User Activity & Telemetry Tracker",
    kind: "Browser Diagnostics & Client Telemetry",
    description: "Real-time browser and device telemetry tracker inspecting hardware specs, network capabilities, screen geometry, input methods, and active browser APIs with instant visual telemetry metrics.",
    highlight: "Live client diagnostics & hardware capability discovery",
    tags: ["JavaScript", "Browser APIs", "HTML5", "CSS3", "Telemetry"],
    github: "https://github.com/mah3shbishnoi/Activity-Tracker-Website",
    demo: "https://mah3shbishnoi.github.io/Activity-Tracker-Website/",
    demoLabel: "Visit Site",
    image: "images/activity-tracker.png"
  },
  {
    id: "browser-device-info",
    categories: ["Web App"],
    title: "Device Information",
    fullTitle: "Device & Browser Information",
    kind: "Device & Browser Info Viewer",
    description: "A web tool that detects and displays detailed information about the user's device and browser, including operating system, screen resolution, browser version, and hardware capabilities in real time.",
    tags: ["JavaScript", "Browser APIs", "HTML5", "CSS3"],
    github: "https://github.com/mah3shbishnoi/Browser-Device-Information-Website",
    demo: "https://mah3shbishnoi.github.io/Browser-Device-Information-Website/",
    demoLabel: "Visit Site",
    image: "images/device-information.png"
  }
];

const ActionIcon = ({ kind }) => {
  if (kind === "download") {
    return (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
        <polyline points="7 10 12 15 17 10" />
        <line x1="12" y1="15" x2="12" y2="3" />
      </svg>
    );
  }
  if (kind === "globe") {
    return (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="12" r="10" />
        <line x1="2" y1="12" x2="22" y2="12" />
        <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
      </svg>
    );
  }
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.403 5.403 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4"/>
      <path d="M9 18c-4.51 2-5-2-7-2"/>
    </svg>
  );
};

const ProjectImageGallery = ({ images, title }) => {
  const [activeIndex, setActiveIndex] = useState(0);
  const currentSrc = images[activeIndex] || images[0];

  return (
    <div className="project-gallery">
      <div className="project-card-image-wrap project-gallery-stage">
        <img
          src={currentSrc}
          alt={`${title} Preview ${activeIndex + 1}`}
          className="project-card-image project-gallery-img"
          loading="lazy"
        />
      </div>
      {images.length > 1 && (
        <div className="project-gallery-thumbs" role="tablist" aria-label={`${title} screenshots`}>
          {images.map((src, idx) => (
            <button
              key={src}
              type="button"
              role="tab"
              aria-selected={idx === activeIndex}
              aria-label={`View ${title} screenshot ${idx + 1}`}
              className={`project-gallery-thumb ${idx === activeIndex ? 'active' : ''}`}
              onClick={() => setActiveIndex(idx)}
            >
              <img src={src} alt={`${title} thumbnail ${idx + 1}`} loading="lazy" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

const Projects = () => {
  const [activeCategory, setActiveCategory] = useState("All");
  const [selectedId, setSelectedId] = useState(projects[0].id);

  // Filter projects by active category
  const filteredProjects = projects.filter((project) => {
    if (activeCategory === "All") return true;
    return project.categories.includes(activeCategory);
  });

  // Ensure selectedProject is always valid within filtered list
  const selectedProject =
    filteredProjects.find((p) => p.id === selectedId) || filteredProjects[0] || projects[0];

  const handleCategoryChange = (cat) => {
    setActiveCategory(cat);
    const inFiltered = projects.filter((p) => cat === "All" || p.categories.includes(cat));
    if (inFiltered.length > 0 && !inFiltered.some((p) => p.id === selectedId)) {
      setSelectedId(inFiltered[0].id);
    }
  };

  const handleProjectSelect = (id) => {
    setSelectedId((prev) => (prev === id ? null : id));
  };

  // Reusable Project Card markup used for both Desktop sticky preview and Mobile inline accordion
  const renderProjectCardContent = (project) => (
    <div className="project-detail-card">
      {/* Project Image Preview if available */}
      {project.images?.length > 0 ? (
        <ProjectImageGallery key={project.id} images={project.images} title={project.title} />
      ) : project.image ? (
        <div className="project-card-image-wrap">
          <img
            src={project.image}
            alt={`${project.title} Preview`}
            className="project-card-image"
            loading="lazy"
          />
        </div>
      ) : null}

      {/* Detail Information */}
      <div className="project-detail-body">
        <h3 className="project-detail-title">{project.fullTitle}</h3>
        {project.highlight && (
          <p className="project-detail-highlight" style={{ fontSize: '0.88rem', fontWeight: 500, color: 'var(--accent-color)', margin: 0 }}>
            {project.highlight}
          </p>
        )}
        <p className="project-detail-desc">{project.description}</p>
        
        <div className="project-detail-tech">
          <span className="tech-heading">Built with</span>
          <div className="project-detail-tags">
            {project.tags.map((tag) => (
              <span key={tag} className="tech-tag">
                {tag}
              </span>
            ))}
          </div>
        </div>

        <div className="project-detail-actions">
          {project.actions?.length > 0 ? (
            project.actions.map((action) => (
              <a
                key={action.label}
                href={action.href}
                target="_blank"
                rel="noopener noreferrer"
                className={`project-action-btn ${action.variant || "primary"}`}
              >
                <ActionIcon kind={action.icon} />
                <span>{action.label}</span>
                <span className="action-arrow">↗</span>
              </a>
            ))
          ) : (
            <>
              {project.github && (
                <a
                  href={project.github}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="project-action-btn primary"
                >
                  <ActionIcon kind="github" />
                  <span>Source Code</span>
                  <span className="action-arrow">↗</span>
                </a>
              )}
              {project.demo && (
                <a
                  href={project.demo}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="project-action-btn secondary"
                >
                  <ActionIcon kind="globe" />
                  <span>{project.demoLabel || "Visit App"}</span>
                  <span className="action-arrow">↗</span>
                </a>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );

  return (
    <section id="projects" className="projects-section">
      <div className="projects-container">
        {/* Header with Title and Category Filters */}
        <Reveal>
          <div className="projects-header">
            <h2 className="section-title">Projects</h2>
            
            {/* Category Filter Pills */}
            <div className="projects-category-filter">
              {CATEGORIES.map((category) => {
                const count = projects.filter(
                  (p) => category === "All" || p.categories.includes(category)
                ).length;
                const isActive = activeCategory === category;
                return (
                  <button
                    key={category}
                    className={`category-pill ${isActive ? 'active' : ''}`}
                    onClick={() => handleCategoryChange(category)}
                    aria-pressed={isActive}
                  >
                    <span>{category}</span>
                    <span className="category-count">{count}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </Reveal>

        {/* Master-Detail Layout */}
        <Reveal delay={0.15}>
          <div className="projects-master-detail">
            {/* Project Rows Index */}
            <div className="projects-index-column">
              {filteredProjects.map((project) => {
                const isSelected = project.id === selectedProject.id;
                return (
                  <div key={project.id} className={`project-item-wrapper ${isSelected ? 'active' : ''}`}>
                    <button
                      className={`project-index-row ${isSelected ? 'active' : ''}`}
                      onClick={() => handleProjectSelect(project.id)}
                      onMouseEnter={() => setSelectedId(project.id)}
                      onFocus={() => setSelectedId(project.id)}
                      aria-expanded={isSelected}
                    >
                      <div className="project-row-left">
                        <span className="project-row-title">{project.title}</span>
                        <span className="project-row-kind">{project.kind}</span>
                      </div>
                      <div className="project-row-right">
                        {/* Desktop row indicator arrow */}
                        <span className="project-row-arrow" aria-hidden="true">
                          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <line x1="5" y1="12" x2="19" y2="12" />
                            <polyline points="12 5 19 12 12 19" />
                          </svg>
                        </span>

                        {/* Mobile accordion chevron */}
                        <span className="accordion-chevron" aria-hidden="true">
                          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                            <polyline points="6 9 12 15 18 9" />
                          </svg>
                        </span>
                      </div>
                    </button>

                    {/* Mobile-Only Inline Accordion Panel: Expands right beneath clicked row */}
                    <div className={`project-mobile-accordion ${isSelected ? 'expanded' : ''}`}>
                      <div className="project-mobile-accordion-inner">
                        {renderProjectCardContent(project)}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Desktop-Only Sticky Detail & Preview Card */}
            <aside className="project-detail-panel">
              {renderProjectCardContent(selectedProject)}
            </aside>
          </div>
        </Reveal>

        {/* Live GitHub Contributions Heatmap */}
        <Reveal delay={0.25}>
          <GithubContributions />
        </Reveal>
      </div>
    </section>
  );
};

export default Projects;