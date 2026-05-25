import { FormEvent, useEffect, useMemo, useState } from 'react';

const API_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:3001';

type WorkType = {
  id: number;
  name: string;
  defaultUnit: string;
};

type User = {
  id: number;
  fullName: string;
  role: string;
};

type WorkLog = {
  id: number;
  workDate: string;
  workTypeId: number;
  workTypeName: string;
  quantity: string;
  unit: string;
  userId: number;
  userFullName: string;
  userRole: string;
  comment: string | null;
};

type FormState = {
  workDate: string;
  workTypeId: string;
  quantity: string;
  unit: string;
  userId: string;
  comment: string;
};

const today = new Date().toISOString().slice(0, 10);
const emptyForm: FormState = {
  workDate: today,
  workTypeId: '',
  quantity: '',
  unit: '',
  userId: '',
  comment: '',
};

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const res = await fetch(`${API_URL}${path}`, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  });

  if (!res.ok) {
    const error = await res.text();
    throw new Error(error || 'Request failed');
  }

  return res.json();
}

export default function App() {
  const [workTypes, setWorkTypes] = useState<WorkType[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [logs, setLogs] = useState<WorkLog[]>([]);
  const [form, setForm] = useState<FormState>(emptyForm);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [sort, setSort] = useState<'asc' | 'desc'>('desc');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const selectedWorkType = useMemo(
    () => workTypes.find((item) => String(item.id) === form.workTypeId),
    [form.workTypeId, workTypes],
  );

  async function loadRefs() {
    const [typesData, usersData] = await Promise.all([
      request<WorkType[]>('/work-types'),
      request<User[]>('/users'),
    ]);

    setWorkTypes(typesData);
    setUsers(usersData);
  }

  async function loadLogs() {
    const params = new URLSearchParams();
    if (dateFrom) params.set('dateFrom', dateFrom);
    if (dateTo) params.set('dateTo', dateTo);
    params.set('sort', sort);

    setLogs(await request<WorkLog[]>(`/work-logs?${params.toString()}`));
  }

  useEffect(() => {
    loadRefs().catch((err) => setError(err.message));
  }, []);

  useEffect(() => {
    loadLogs().catch((err) => setError(err.message));
  }, [dateFrom, dateTo, sort]);

  function updateForm(name: keyof FormState, value: string) {
    setForm((current) => ({ ...current, [name]: value }));
  }

  function onWorkTypeChange(value: string) {
    const type = workTypes.find((item) => String(item.id) === value);
    setForm((current) => ({
      ...current,
      workTypeId: value,
      unit: type?.defaultUnit ?? current.unit,
    }));
  }

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    setError('');
    setLoading(true);

    try {
      const payload = {
        workDate: form.workDate,
        workTypeId: Number(form.workTypeId),
        quantity: Number(form.quantity),
        unit: form.unit.trim(),
        userId: Number(form.userId),
        comment: form.comment.trim(),
      };

      if (editingId) {
        await request(`/work-logs/${editingId}`, {
          method: 'PATCH',
          body: JSON.stringify(payload),
        });
      } else {
        await request('/work-logs', {
          method: 'POST',
          body: JSON.stringify(payload),
        });
      }

      resetForm();
      await loadLogs();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unknown error');
    } finally {
      setLoading(false);
    }
  }

  function startEdit(log: WorkLog) {
    setEditingId(log.id);
    setForm({
      workDate: log.workDate,
      workTypeId: String(log.workTypeId),
      quantity: String(Number(log.quantity)),
      unit: log.unit,
      userId: String(log.userId),
      comment: log.comment ?? '',
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  async function removeLog(id: number) {
    if (!confirm('Удалить запись?')) return;

    setError('');
    try {
      await request(`/work-logs/${id}`, { method: 'DELETE' });
      await loadLogs();
      if (editingId === id) resetForm();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unknown error');
    }
  }

  function resetForm() {
    setEditingId(null);
    setForm(emptyForm);
  }

  return (
    <main className="page">
      <header className="header">
        <div>
          <p className="eyebrow">construction diary</p>
          <h1>work_log</h1>
        </div>
        <span className="badge">Nest + React + Drizzle</span>
      </header>

      {error && <div className="error">{error}</div>}

      <section className="card">
        <h2>{editingId ? 'Редактирование записи' : 'Новая запись'}</h2>

        <form className="form" onSubmit={onSubmit}>
          <label>
            Дата
            <input required type="date" value={form.workDate} onChange={(e) => updateForm('workDate', e.target.value)} />
          </label>

          <label>
            Вид работ
            <select required value={form.workTypeId} onChange={(e) => onWorkTypeChange(e.target.value)}>
              <option value="">Выберите работу</option>
              {workTypes.map((type) => (
                <option key={type.id} value={type.id}>
                  {type.name}
                </option>
              ))}
            </select>
          </label>

          <label>
            Объём
            <input required min="0.01" step="0.01" type="number" value={form.quantity} onChange={(e) => updateForm('quantity', e.target.value)} />
          </label>

          <label>
            Ед. изм.
            <input required value={form.unit || selectedWorkType?.defaultUnit || ''} onChange={(e) => updateForm('unit', e.target.value)} />
          </label>

          <label>
            Исполнитель
            <select required value={form.userId} onChange={(e) => updateForm('userId', e.target.value)}>
              <option value="">Выберите исполнителя</option>
              {users.map((user) => (
                <option key={user.id} value={user.id}>
                  {user.fullName} — {user.role}
                </option>
              ))}
            </select>
          </label>

          <label className="wide">
            Комментарий
            <input value={form.comment} placeholder="Например: секция А, 2 этаж" onChange={(e) => updateForm('comment', e.target.value)} />
          </label>

          <div className="actions wide">
            <button disabled={loading}>{editingId ? 'Сохранить' : 'Добавить'}</button>
            {editingId && (
              <button type="button" className="secondary" onClick={resetForm}>
                Отмена
              </button>
            )}
          </div>
        </form>
      </section>

      <section className="card">
        <div className="toolbar">
          <h2>Журнал работ</h2>
          <div className="filters">
            <input type="date" value={dateFrom} onChange={(e) => setDateFrom(e.target.value)} />
            <input type="date" value={dateTo} onChange={(e) => setDateTo(e.target.value)} />
            <select value={sort} onChange={(e) => setSort(e.target.value as 'asc' | 'desc')}>
              <option value="desc">Сначала новые</option>
              <option value="asc">Сначала старые</option>
            </select>
          </div>
        </div>

        <div className="tableWrap">
          <table>
            <thead>
              <tr>
                <th>Дата</th>
                <th>Вид работ</th>
                <th>Объём</th>
                <th>Исполнитель</th>
                <th>Комментарий</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {logs.map((log) => (
                <tr key={log.id}>
                  <td>{log.workDate}</td>
                  <td>{log.workTypeName}</td>
                  <td>
                    {Number(log.quantity)} {log.unit}
                  </td>
                  <td>
                    {log.userFullName}
                    <span>{log.userRole}</span>
                  </td>
                  <td>{log.comment || '—'}</td>
                  <td className="rowActions">
                    <button className="link" onClick={() => startEdit(log)}>Изменить</button>
                    <button className="danger" onClick={() => removeLog(log.id)}>Удалить</button>
                  </td>
                </tr>
              ))}

              {!logs.length && (
                <tr>
                  <td colSpan={6} className="empty">Записей пока нет</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </main>
  );
}
