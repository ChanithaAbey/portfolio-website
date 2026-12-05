import { certifications } from "./certifications";

export const skills: { label: string; items: string[] }[] = [
  { label: "Languages", items: ["Python", "TypeScript", "JavaScript", "Java", "C++", "SQL", "HTML/CSS"] },
  {
    label: "Backend & Web",
    items: [
      "FastAPI", "Fastify", "Node.js", "React", "Next.js", "Pydantic", "Zustand", "TanStack Query",
      "Tailwind CSS", "REST", "SSE", "WebRTC (LiveKit)", "PWA", "Electron",
    ],
  },
  {
    label: "AI & ML",
    items: [
      "LLM agents and tool calling", "RAG", "FAISS", "embeddings", "QLoRA fine-tuning (Unsloth)", "Ollama",
      "Gemma", "Gemini API", "IBM Granite", "LLaMA 3", "OpenAI API", "Whisper", "Piper", "ElevenLabs", "PaddleOCR",
    ],
  },
  {
    label: "Data & Vision",
    items: ["Pandas", "NumPy", "scikit-learn", "XGBoost", "Matplotlib", "seaborn", "OpenCV", "YOLOv8 Pose"],
  },
  {
    label: "Infrastructure",
    items: [
      "Docker", "gVisor", "AWS EC2", "nginx", "systemd", "Linux", "GitHub Actions", "Git",
      "PostgreSQL (Supabase)", "SQLite", "Vercel", "Railway", "Azure", "pytest",
    ],
  },
  { label: "Certified", items: certifications.map((c) => `${c.name} (${c.year})`) },
];
