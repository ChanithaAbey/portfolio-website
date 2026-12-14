export const skills: { label: string; items: string[] }[] = [
  {
    label: "Languages",
    items: ["Python", "Java", "C++", "TypeScript", "JavaScript", "Rust", "Go", "SQL", "HTML/CSS"],
  },
  {
    label: "Backend and Web",
    items: [
      "FastAPI",
      "Fastify",
      "Node.js",
      "Express",
      "Spring Boot",
      "ASP.NET Core",
      "React",
      "Next.js",
      "Vite",
      "Pydantic",
      "Zustand",
      "Tailwind CSS",
      "JavaFX",
      "Electron",
    ],
  },
  {
    label: "AI and ML",
    items: [
      "LLM agents and tool calling",
      "RAG",
      "FAISS",
      "embeddings",
      "QLoRA fine-tuning (Unsloth)",
      "Ollama",
      "Gemini API",
      "OpenAI API",
      "Whisper",
      "PaddleOCR",
      "Classical ML (scikit-learn)",
    ],
  },
  {
    label: "Data and Vision",
    items: ["Pandas", "NumPy", "scikit-learn", "XGBoost", "Matplotlib", "OpenCV", "PyTorch", "YOLOv8 Pose", "YOLOX", "PatchCore"],
  },
  {
    label: "Storage",
    items: ["PostgreSQL (Supabase)", "MySQL", "MariaDB", "SQLite", "Redis"],
  },
  {
    label: "Infrastructure",
    items: [
      "Docker",
      "gVisor",
      "AWS EC2",
      "nginx",
      "systemd",
      "Linux",
      "GitHub Actions",
      "Git",
      "Vercel",
      "Railway",
      "Cloudflare",
      "Azure",
      "JUnit",
      "pytest",
      "Vitest",
    ],
  },
];

const profileSkillNames = new Set([
  "Python", "C++", "TypeScript", "FastAPI", "React", "Next.js",
  "Ollama", "OpenCV", "PostgreSQL (Supabase)", "Docker",
]);

export const profileSkills = skills.flatMap(({ items }) => items.filter((item) => profileSkillNames.has(item)));
