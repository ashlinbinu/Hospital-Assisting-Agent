const BASE = '/api';

async function request(path, options = {}) {
  const response = await fetch(`${BASE}${path}`, {
    ...options,
    headers: { 'Content-Type': 'application/json', ...options.headers }
  });
  if (!response.ok) {
    let detail = `Request failed (${response.status})`;
    try {
      const body = await response.json();
      detail = body.detail || detail;
    } catch {
      // response had no JSON body
    }
    const error = new Error(detail);
    error.status = response.status;
    throw error;
  }
  return response.json();
}

// ---- Triage / Check-in ----
export function checkInPatient(payload) {
  return request('/triage/check-in', {
    method: 'POST',
    body: JSON.stringify(payload)
  });
}

// ---- Reports / Analytics ----
export function fetchDailyReport() {
  return request('/reports/daily');
}

// ---- Doctors / Departments ----
export function fetchDepartments() {
  return request('/departments');
}

export function fetchDoctorsByDepartment(department) {
  return request(`/departments/${encodeURIComponent(department)}/doctors`);
}

export function fetchDoctorSchedule(doctorId) {
  return request(`/doctors/${doctorId}/schedule`);
}

export function fetchAllDoctors() {
  return request('/doctors');
}

// ---- Wait time prediction ----
export function fetchWaitTimePrediction({ queueLength, department, averageDuration = 15 }) {
  const params = new URLSearchParams({
    queue_length: queueLength,
    department,
    average_duration: averageDuration
  });
  return request(`/predictions/wait-time?${params.toString()}`);
}

// ---- Appointments ----
export function bookAppointment(payload) {
  return request('/appointments/book', {
    method: 'POST',
    body: JSON.stringify(payload)
  });
}

// ---- Maintenance (admin) ----
async function adminRequest(path) {
  const token = sessionStorage.getItem('adminToken') || '';
  try {
    return await request(path, { method: 'POST', headers: { 'X-Admin-Token': token } });
  } catch (err) {
    if (err.status !== 401) throw err;
    const entered = window.prompt('Admin password');
    if (!entered) throw err;
    const result = await request(path, { method: 'POST', headers: { 'X-Admin-Token': entered } });
    sessionStorage.setItem('adminToken', entered);
    return result;
  }
}

export function archivePreviousDay() {
  return adminRequest('/maintenance/archive-previous-day');
}

export function resetCurrentPatients() {
  return adminRequest('/maintenance/reset-current-patients');
}

export function seedDoctors() {
  return adminRequest('/maintenance/seed-doctors');
}

// ---- Health ----
export function fetchHealthCheck() {
  return request('/health-check');
}
