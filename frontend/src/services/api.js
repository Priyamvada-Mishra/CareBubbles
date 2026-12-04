import axios from 'axios';

const api = axios.create({
  baseURL: '/api',
  timeout: 15000,
  headers: { 'Content-Type': 'application/json' },
  withCredentials: true,  // send cookies
});

api.interceptors.response.use(
  (res) => res.data,
  (err) => {
    const message = err.response?.data?.message || err.message || 'Network error';
    // If 401 and not on auth endpoints, redirect to login
    if (err.response?.status === 401 &&
        !err.config.url.includes('/auth/')) {
      window.location.href = '/login';
    }
    return Promise.reject(new Error(message));
  }
);

// ---- Auth ----
export const authApi = {
  login:               (data)   => api.post('/auth/login', data),
  register:            (data)   => api.post('/auth/register', data),
  logout:              ()       => api.post('/auth/logout'),
  me:                  ()       => api.get('/auth/me'),
  forgotPassword:      (data)   => api.post('/auth/forgot-password', data),
  resetPassword:       (data)   => api.post('/auth/reset-password', data),
  changePassword:      (data)   => api.put('/auth/change-password', data),
  createDoctorAccount: (data)   => api.post('/auth/create-doctor-account', data),
};

// ---- Patient Portal ----
export const patientPortalApi = {
  getDashboard:    ()       => api.get('/portal/patient/dashboard'),
  getAppointments: (params) => api.get('/portal/patient/appointments', { params }),
  bookAppointment: (data)   => api.post('/portal/patient/appointments', data),
  getMedicalHistory: ()     => api.get('/portal/patient/medical-history'),
  getPrescriptions:  ()     => api.get('/portal/patient/prescriptions'),
  getLabRecords:     ()     => api.get('/portal/patient/lab-records'),
  getPayments:       ()     => api.get('/portal/patient/payments'),
  getProfile:        ()     => api.get('/portal/patient/profile'),
  updateProfile:    (data)  => api.put('/portal/patient/profile', data),
};

// ---- Doctor Portal ----
export const doctorPortalApi = {
  getDashboard:      ()       => api.get('/portal/doctor/dashboard'),
  getAppointments:   (params) => api.get('/portal/doctor/appointments', { params }),
  getPatients:       ()       => api.get('/portal/doctor/patients'),
  getPatientRecord:  (id)     => api.get(`/portal/doctor/patients/${id}`),
  getProfile:        ()       => api.get('/portal/doctor/profile'),
  getMyDiagnoses:    ()       => api.get('/portal/doctor/diagnoses'),
  createDiagnosis:   (data)   => api.post('/portal/doctor/diagnoses', data),
  getMyPrescriptions:()       => api.get('/portal/doctor/prescriptions'),
  createPrescription:(data)   => api.post('/portal/doctor/prescriptions', data),
  getMyLabs:         ()       => api.get('/portal/doctor/lab-records'),
  orderLabTest:      (data)   => api.post('/portal/doctor/lab-records', data),
};

// ---- Patients (admin) ----
export const patientApi = {
  getAll:  (params) => api.get('/patients', { params }),
  getById: (id)     => api.get(`/patients/${id}`),
  create:  (data)   => api.post('/patients', data),
  update:  (id, d)  => api.put(`/patients/${id}`, d),
  delete:  (id)     => api.delete(`/patients/${id}`),
};

// ---- Doctors (admin) ----
export const doctorApi = {
  getAll:  (params) => api.get('/doctors', { params }),
  getById: (id)     => api.get(`/doctors/${id}`),
  create:  (data)   => api.post('/doctors', data),
  update:  (id, d)  => api.put(`/doctors/${id}`, d),
  delete:  (id)     => api.delete(`/doctors/${id}`),
};

// ---- Departments ----
export const departmentApi = {
  getAll:  (params) => api.get('/departments', { params }),
  getById: (id)     => api.get(`/departments/${id}`),
  create:  (data)   => api.post('/departments', data),
  update:  (id, d)  => api.put(`/departments/${id}`, d),
  delete:  (id)     => api.delete(`/departments/${id}`),
};

// ---- Appointments (admin) ----
export const appointmentApi = {
  getAll:       (params)  => api.get('/appointments', { params }),
  getById:      (id)      => api.get(`/appointments/${id}`),
  create:       (data)    => api.post('/appointments', data),
  update:       (id, d)   => api.put(`/appointments/${id}`, d),
  updateStatus: (id, s)   => api.patch(`/appointments/${id}/status`, { appointment_status: s }),
  delete:       (id)      => api.delete(`/appointments/${id}`),
};

// ---- Admissions ----
export const admissionApi = {
  getAll:    (params) => api.get('/admissions', { params }),
  getById:   (id)     => api.get(`/admissions/${id}`),
  create:    (data)   => api.post('/admissions', data),
  update:    (id, d)  => api.put(`/admissions/${id}`, d),
  discharge: (id, d)  => api.patch(`/admissions/${id}/discharge`, d),
};

// ---- Rooms ----
export const roomApi = {
  getAll:         (params) => api.get('/rooms', { params }),
  getById:        (id)     => api.get(`/rooms/${id}`),
  create:         (data)   => api.post('/rooms', data),
  update:         (id, d)  => api.put(`/rooms/${id}`, d),
  allocate:       (data)   => api.post('/rooms/allocations', data),
  transfer:       (data)   => api.post('/rooms/allocations/transfer', data),
  getAllocations: (params)  => api.get('/rooms/allocations', { params }),
};

// ---- Diagnoses ----
export const diagnosisApi = {
  getAll:  (params) => api.get('/diagnoses', { params }),
  create:  (data)   => api.post('/diagnoses', data),
  update:  (id, d)  => api.put(`/diagnoses/${id}`, d),
};

// ---- Medicines ----
export const medicineApi = {
  getAll:  (params) => api.get('/medicines', { params }),
  create:  (data)   => api.post('/medicines', data),
  update:  (id, d)  => api.put(`/medicines/${id}`, d),
  delete:  (id)     => api.delete(`/medicines/${id}`),
};

// ---- Prescriptions ----
export const prescriptionApi = {
  getAll:  (params) => api.get('/prescriptions', { params }),
  getById: (id)     => api.get(`/prescriptions/${id}`),
  create:  (data)   => api.post('/prescriptions', data),
};

// ---- Laboratory ----
export const laboratoryApi = {
  getTests:     (params) => api.get('/laboratory/tests', { params }),
  createTest:   (data)   => api.post('/laboratory/tests', data),
  updateTest:   (id, d)  => api.put(`/laboratory/tests/${id}`, d),
  getRecords:   (params) => api.get('/laboratory/records', { params }),
  createRecord: (data)   => api.post('/laboratory/records', data),
  updateRecord: (id, d)  => api.put(`/laboratory/records/${id}`, d),
};

// ---- Payments (admin) ----
export const paymentApi = {
  getAll:  (params) => api.get('/payments', { params }),
  create:  (data)   => api.post('/payments', data),
  update:  (id, d)  => api.put(`/payments/${id}`, d),
};

// ---- Dashboard (admin) ----
export const dashboardApi = {
  getStats:  () => api.get('/dashboard/stats'),
  getCharts: () => api.get('/dashboard/charts'),
  getRecent: () => api.get('/dashboard/recent'),
};

// ---- DBMS Queries ----
export const dbmsApi = {
  doctorPatientCount:        () => api.get('/dbms-queries/doctor-patient-count'),
  highestAvgConsultationFee: () => api.get('/dbms-queries/highest-avg-consultation-fee'),
  threeDepartments:          () => api.get('/dbms-queries/three-departments'),
};
