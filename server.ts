import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { createServer as createViteServer } from 'vite';
import { createInitialEvaluations, createInitialStudents } from './src/data/seedData.ts';
import type { EvaluationRecord, Gender, RatingCode, Student } from './src/types/evaluation.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const DATA_DIR = path.resolve(__dirname, 'data');
const STORE_PATH = path.join(DATA_DIR, 'tumbuh_mandiri_store.json');

interface StoreState {
  students: Student[];
  evaluations: EvaluationRecord[];
}

function ensureStore(): StoreState {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(STORE_PATH)) {
    const initial: StoreState = {
      students: createInitialStudents(),
      evaluations: createInitialEvaluations(),
    };
    fs.writeFileSync(STORE_PATH, JSON.stringify(initial, null, 2), 'utf-8');
    return initial;
  }
  try {
    const raw = fs.readFileSync(STORE_PATH, 'utf-8');
    const parsed = JSON.parse(raw) as StoreState;
    if (!Array.isArray(parsed.students) || !Array.isArray(parsed.evaluations)) {
      throw new Error('Invalid store structure');
    }
    return parsed;
  } catch {
    const fallback: StoreState = {
      students: createInitialStudents(),
      evaluations: createInitialEvaluations(),
    };
    fs.writeFileSync(STORE_PATH, JSON.stringify(fallback, null, 2), 'utf-8');
    return fallback;
  }
}

function saveStore(state: StoreState): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  fs.writeFileSync(STORE_PATH, JSON.stringify(state, null, 2), 'utf-8');
}

const VALID_RATINGS = new Set<RatingCode>(['BB', 'MB', 'BSH', 'BSB']);
const VALID_GENDERS = new Set<Gender>(['Laki-laki', 'Perempuan']);

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true });
  });

  // Get all students & evaluations in one bootstrap or separate endpoints
  app.get('/api/students', (_req, res) => {
    const store = ensureStore();
    const sorted = [...store.students].sort((a, b) => a.name.localeCompare(b.name, 'id'));
    res.json({ students: sorted });
  });

  app.post('/api/students', (req, res) => {
    const body = req.body as Partial<Student>;
    const name = typeof body.name === 'string' ? body.name.trim() : '';
    const gender = body.gender as Gender;
    const group = typeof body.group === 'string' && body.group.trim() ? body.group.trim() : 'Kelompok B1';
    const ageLabel =
      typeof body.ageLabel === 'string' && body.ageLabel.trim()
        ? body.ageLabel.trim()
        : '5 tahun 6 bulan';
    const parentName =
      typeof body.parentName === 'string' && body.parentName.trim()
        ? body.parentName.trim()
        : 'Orang Tua / Wali';

    if (!name || name.length < 2) {
      res.status(400).json({ error: 'Nama anak wajib diisi minimal 2 karakter.' });
      return;
    }
    if (!VALID_GENDERS.has(gender)) {
      res.status(400).json({ error: 'Jenis kelamin harus Laki-laki atau Perempuan.' });
      return;
    }

    const store = ensureStore();
    const newStudent: Student = {
      id: `std-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      name,
      gender,
      group,
      ageLabel,
      parentName,
      createdAt: new Date().toISOString(),
    };
    store.students.push(newStudent);
    saveStore(store);
    res.status(201).json({ student: newStudent });
  });

  app.put('/api/students/:id', (req, res) => {
    const { id } = req.params;
    const body = req.body as Partial<Student>;
    const store = ensureStore();
    const idx = store.students.findIndex((s) => s.id === id);
    if (idx === -1) {
      res.status(404).json({ error: 'Data anak tidak ditemukan.' });
      return;
    }

    const existing = store.students[idx];
    const name = typeof body.name === 'string' ? body.name.trim() : existing.name;
    const gender = body.gender && VALID_GENDERS.has(body.gender) ? body.gender : existing.gender;
    const group =
      typeof body.group === 'string' && body.group.trim() ? body.group.trim() : existing.group;
    const ageLabel =
      typeof body.ageLabel === 'string' && body.ageLabel.trim()
        ? body.ageLabel.trim()
        : existing.ageLabel;
    const parentName =
      typeof body.parentName === 'string' && body.parentName.trim()
        ? body.parentName.trim()
        : existing.parentName;

    if (!name || name.length < 2) {
      res.status(400).json({ error: 'Nama anak wajib diisi minimal 2 karakter.' });
      return;
    }

    const updated: Student = {
      ...existing,
      name,
      gender,
      group,
      ageLabel,
      parentName,
    };
    store.students[idx] = updated;
    saveStore(store);
    res.json({ student: updated });
  });

  app.delete('/api/students/:id', (req, res) => {
    const { id } = req.params;
    const store = ensureStore();
    const exists = store.students.some((s) => s.id === id);
    if (!exists) {
      res.status(404).json({ error: 'Data anak tidak ditemukan.' });
      return;
    }
    store.students = store.students.filter((s) => s.id !== id);
    store.evaluations = store.evaluations.filter((ev) => ev.studentId !== id);
    saveStore(store);
    res.json({ deletedId: id });
  });

  app.get('/api/evaluations', (req, res) => {
    const store = ensureStore();
    const studentId = typeof req.query.studentId === 'string' ? req.query.studentId : '';
    const date = typeof req.query.date === 'string' ? req.query.date : '';

    let list = [...store.evaluations];
    if (studentId) {
      list = list.filter((ev) => ev.studentId === studentId);
    }
    if (date) {
      list = list.filter((ev) => ev.date === date);
    }
    list.sort((a, b) => b.date.localeCompare(a.date));
    res.json({ evaluations: list });
  });

  app.post('/api/evaluations', (req, res) => {
    const body = req.body as Partial<EvaluationRecord>;
    const studentId = typeof body.studentId === 'string' ? body.studentId : '';
    const date = typeof body.date === 'string' ? body.date.trim() : '';
    const periodLabel =
      typeof body.periodLabel === 'string' && body.periodLabel.trim()
        ? body.periodLabel.trim()
        : `Evaluasi ${date}`;
    const teacherName =
      typeof body.teacherName === 'string' && body.teacherName.trim()
        ? body.teacherName.trim()
        : 'Ibu Sari Dewi, S.Pd';
    const teacherNote = typeof body.teacherNote === 'string' ? body.teacherNote.trim() : '';
    const homeTip = typeof body.homeTip === 'string' ? body.homeTip.trim() : '';
    const rawScores = body.scores ?? {};

    const store = ensureStore();
    if (!store.students.some((s) => s.id === studentId)) {
      res.status(400).json({ error: 'Anak belum dipilih atau tidak ditemukan.' });
      return;
    }
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
      res.status(400).json({ error: 'Format tanggal evaluasi tidak valid.' });
      return;
    }

    const cleanScores: Record<string, RatingCode> = {};
    for (const [k, v] of Object.entries(rawScores)) {
      if (VALID_RATINGS.has(v)) {
        cleanScores[k] = v;
      }
    }
    if (Object.keys(cleanScores).length === 0) {
      res.status(400).json({ error: 'Minimal satu indikator kemandirian harus dinilai.' });
      return;
    }

    // If evaluation already exists for the same student & date, update it cleanly
    const existingIdx = store.evaluations.findIndex(
      (ev) => ev.studentId === studentId && ev.date === date
    );

    const nowIso = new Date().toISOString();
    if (existingIdx !== -1) {
      const updated: EvaluationRecord = {
        ...store.evaluations[existingIdx],
        periodLabel,
        teacherName,
        scores: cleanScores,
        teacherNote,
        homeTip,
        updatedAt: nowIso,
      };
      store.evaluations[existingIdx] = updated;
      saveStore(store);
      res.json({ evaluation: updated, updatedExisting: true });
      return;
    }

    const created: EvaluationRecord = {
      id: `eval-${studentId}-${date}-${Date.now().toString(36)}`,
      studentId,
      date,
      periodLabel,
      teacherName,
      scores: cleanScores,
      teacherNote,
      homeTip,
      updatedAt: nowIso,
    };
    store.evaluations.push(created);
    saveStore(store);
    res.status(201).json({ evaluation: created, updatedExisting: false });
  });

  app.put('/api/evaluations/:id', (req, res) => {
    const { id } = req.params;
    const body = req.body as Partial<EvaluationRecord>;
    const store = ensureStore();
    const idx = store.evaluations.findIndex((ev) => ev.id === id);
    if (idx === -1) {
      res.status(404).json({ error: 'Laporan evaluasi tidak ditemukan.' });
      return;
    }

    const existing = store.evaluations[idx];
    const cleanScores: Record<string, RatingCode> = { ...existing.scores };
    if (body.scores) {
      for (const [k, v] of Object.entries(body.scores)) {
        if (VALID_RATINGS.has(v)) {
          cleanScores[k] = v;
        }
      }
    }

    const updated: EvaluationRecord = {
      ...existing,
      date:
        typeof body.date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(body.date)
          ? body.date
          : existing.date,
      periodLabel:
        typeof body.periodLabel === 'string' && body.periodLabel.trim()
          ? body.periodLabel.trim()
          : existing.periodLabel,
      teacherName:
        typeof body.teacherName === 'string' && body.teacherName.trim()
          ? body.teacherName.trim()
          : existing.teacherName,
      scores: cleanScores,
      teacherNote:
        typeof body.teacherNote === 'string' ? body.teacherNote.trim() : existing.teacherNote,
      homeTip: typeof body.homeTip === 'string' ? body.homeTip.trim() : existing.homeTip,
      updatedAt: new Date().toISOString(),
    };

    store.evaluations[idx] = updated;
    saveStore(store);
    res.json({ evaluation: updated });
  });

  app.delete('/api/evaluations/:id', (req, res) => {
    const { id } = req.params;
    const store = ensureStore();
    const exists = store.evaluations.some((ev) => ev.id === id);
    if (!exists) {
      res.status(404).json({ error: 'Laporan evaluasi tidak ditemukan.' });
      return;
    }
    store.evaluations = store.evaluations.filter((ev) => ev.id !== id);
    saveStore(store);
    res.json({ deletedId: id });
  });

  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  const PORT = 3000;
  app.listen(PORT, '0.0.0.0', () => {
    console.log(`TUMBUH MANDIRI server running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
