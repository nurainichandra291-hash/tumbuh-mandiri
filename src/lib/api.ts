import type { EvaluationRecord, Gender, RatingCode, Student } from '../types/evaluation';

async function requestJson<T>(url: string, options?: RequestInit): Promise<T> {
  const res = await fetch(url, {
    headers: {
      'Content-Type': 'application/json',
      ...(options?.headers ?? {}),
    },
    ...options,
  });
  const data = (await res.json()) as T & { error?: string };
  if (!res.ok) {
    throw new Error(data.error || 'Terjadi kesalahan saat memproses permintaan.');
  }
  return data;
}

export async function fetchStudents(): Promise<Student[]> {
  const data = await requestJson<{ students: Student[] }>('/api/students');
  return data.students;
}

export async function createStudent(payload: {
  name: string;
  gender: Gender;
  group: string;
  ageLabel: string;
  parentName: string;
}): Promise<Student> {
  const data = await requestJson<{ student: Student }>('/api/students', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
  return data.student;
}

export async function updateStudent(
  id: string,
  payload: Partial<Omit<Student, 'id' | 'createdAt'>>
): Promise<Student> {
  const data = await requestJson<{ student: Student }>(`/api/students/${encodeURIComponent(id)}`, {
    method: 'PUT',
    body: JSON.stringify(payload),
  });
  return data.student;
}

export async function deleteStudent(id: string): Promise<void> {
  await requestJson<{ deletedId: string }>(`/api/students/${encodeURIComponent(id)}`, {
    method: 'DELETE',
  });
}

export async function fetchEvaluations(params?: {
  studentId?: string;
  date?: string;
}): Promise<EvaluationRecord[]> {
  const qs = new URLSearchParams();
  if (params?.studentId) qs.set('studentId', params.studentId);
  if (params?.date) qs.set('date', params.date);
  const query = qs.toString() ? `?${qs.toString()}` : '';
  const data = await requestJson<{ evaluations: EvaluationRecord[] }>(`/api/evaluations${query}`);
  return data.evaluations;
}

export async function saveEvaluation(payload: {
  studentId: string;
  date: string;
  periodLabel: string;
  teacherName: string;
  scores: Record<string, RatingCode>;
  teacherNote: string;
  homeTip: string;
}): Promise<{ evaluation: EvaluationRecord; updatedExisting: boolean }> {
  return requestJson<{ evaluation: EvaluationRecord; updatedExisting: boolean }>(
    '/api/evaluations',
    {
      method: 'POST',
      body: JSON.stringify(payload),
    }
  );
}

export async function updateEvaluation(
  id: string,
  payload: Partial<Omit<EvaluationRecord, 'id' | 'studentId' | 'updatedAt'>>
): Promise<EvaluationRecord> {
  const data = await requestJson<{ evaluation: EvaluationRecord }>(
    `/api/evaluations/${encodeURIComponent(id)}`,
    {
      method: 'PUT',
      body: JSON.stringify(payload),
    }
  );
  return data.evaluation;
}

export async function deleteEvaluation(id: string): Promise<void> {
  await requestJson<{ deletedId: string }>(`/api/evaluations/${encodeURIComponent(id)}`, {
    method: 'DELETE',
  });
}

const BULAN_ID = [
  'Januari',
  'Februari',
  'Maret',
  'April',
  'Mei',
  'Juni',
  'Juli',
  'Agustus',
  'September',
  'Oktober',
  'November',
  'Desember',
];

export function formatTanggalIndonesia(dateStr: string): string {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) return dateStr;
  const [y, m, d] = dateStr.split('-').map(Number);
  const monthName = BULAN_ID[m - 1] ?? '';
  return `${d} ${monthName} ${y}`;
}
