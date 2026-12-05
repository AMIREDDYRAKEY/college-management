import { delay, loadStore, pushActivity, resetStore, saveStore } from './localStore';
import { apiRequest, isApiMode, listFromApi } from './apiClient';

function generateId(prefix) {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
}

export const dashboardService = {
  async getSummary() {
    if (isApiMode()) return apiRequest('/dashboard');
    await delay(80);
    const store = loadStore();
    const totalStudents = store.students.length;
    const totalFaculty = store.faculty.length;
    const totalCourses = store.courses.length;

    const totalAttendance = store.attendance.length;
    const presentCount = store.attendance.filter((a) => a.status === 'Present').length;
    const absentCount = totalAttendance - presentCount;
    const attendanceRate =
      totalAttendance > 0 ? Math.round((presentCount / totalAttendance) * 100) : 0;

    const totalFeeExpected = store.fees.reduce((sum, f) => sum + Number(f.totalAmount || 0), 0);
    const totalFeeCollected = store.fees.reduce((sum, f) => sum + Number(f.paidAmount || 0), 0);
    const totalFeePending = Math.max(0, totalFeeExpected - totalFeeCollected);
    const collectionRate =
      totalFeeExpected > 0 ? Math.round((totalFeeCollected / totalFeeExpected) * 100) : 0;

    return {
      totalStudents,
      totalFaculty,
      totalCourses,
      attendance: {
        totalRecords: totalAttendance,
        presentCount,
        absentCount,
        rate: attendanceRate,
      },
      fees: {
        totalExpected: totalFeeExpected,
        collected: totalFeeCollected,
        pending: totalFeePending,
        collectionRate,
      },
      recentActivities: store.activities || [],
    };
  },

  async resetDemoData() {
    if (isApiMode()) return apiRequest('/testing/reset', { method: 'POST' });
    await delay(80);
    return resetStore();
  },
};

export const studentService = {
  async list() {
    if (isApiMode()) return listFromApi(await apiRequest('/students?limit=100'));
    await delay(60);
    return [...loadStore().students];
  },

  async create(payload) {
    if (isApiMode()) return apiRequest('/students', { method: 'POST', body: payload });
    await delay(80);
    const store = loadStore();
    const sid = payload.studentId.trim();
    const email = payload.email.trim().toLowerCase();

    if (store.students.some((s) => s.studentId.toLowerCase() === sid.toLowerCase())) {
      throw new Error('Duplicate Student ID is not allowed.');
    }
    if (store.students.some((s) => s.email.toLowerCase() === email)) {
      throw new Error('Duplicate email address is not allowed.');
    }

    const record = {
      id: generateId('stu'),
      studentId: sid,
      fullName: payload.fullName.trim(),
      email,
      mobile: payload.mobile.trim(),
      department: payload.department,
      course: payload.course,
      year: payload.year,
      gender: payload.gender,
      dob: payload.dob,
      createdAt: new Date().toISOString(),
    };

    store.students = [record, ...store.students];
    pushActivity(store, {
      action: 'Student Added',
      detail: `${record.fullName} (${record.studentId}) enrolled in ${record.course}`,
      module: 'Students',
    });
    saveStore(store);
    return record;
  },

  async update(id, payload) {
    if (isApiMode()) return apiRequest(`/students/${id}`, { method: 'PUT', body: payload });
    await delay(80);
    const store = loadStore();
    const idx = store.students.findIndex((s) => s.id === id);
    if (idx === -1) throw new Error('Student record not found.');

    const sid = payload.studentId.trim();
    const email = payload.email.trim().toLowerCase();

    if (store.students.some((s) => s.id !== id && s.studentId.toLowerCase() === sid.toLowerCase())) {
      throw new Error('Duplicate Student ID is not allowed.');
    }
    if (store.students.some((s) => s.id !== id && s.email.toLowerCase() === email)) {
      throw new Error('Duplicate email address is not allowed.');
    }

    const updated = {
      ...store.students[idx],
      studentId: sid,
      fullName: payload.fullName.trim(),
      email,
      mobile: payload.mobile.trim(),
      department: payload.department,
      course: payload.course,
      year: payload.year,
      gender: payload.gender,
      dob: payload.dob,
    };

    store.students[idx] = updated;
    pushActivity(store, {
      action: 'Student Updated',
      detail: `Updated profile for ${updated.fullName} (${updated.studentId})`,
      module: 'Students',
    });
    saveStore(store);
    return updated;
  },

  async remove(id) {
    if (isApiMode()) {
      await apiRequest(`/students/${id}`, { method: 'DELETE' });
      return true;
    }
    await delay(80);
    const store = loadStore();
    const target = store.students.find((s) => s.id === id);
    if (!target) throw new Error('Student record not found.');

    store.students = store.students.filter((s) => s.id !== id);
    pushActivity(store, {
      action: 'Student Deleted',
      detail: `Removed student ${target.fullName} (${target.studentId})`,
      module: 'Students',
    });
    saveStore(store);
    return true;
  },
};

export const facultyService = {
  async list() {
    if (isApiMode()) return listFromApi(await apiRequest('/faculty?limit=100'));
    await delay(60);
    return [...loadStore().faculty];
  },

  async create(payload) {
    if (isApiMode()) return apiRequest('/faculty', { method: 'POST', body: payload });
    await delay(80);
    const store = loadStore();
    const fid = payload.facultyId.trim();
    const email = payload.email.trim().toLowerCase();

    if (store.faculty.some((f) => f.facultyId.toLowerCase() === fid.toLowerCase())) {
      throw new Error('Duplicate Faculty ID is not allowed.');
    }
    if (store.faculty.some((f) => f.email.toLowerCase() === email)) {
      throw new Error('Duplicate email address is not allowed.');
    }

    const record = {
      id: generateId('fac'),
      facultyId: fid,
      name: payload.name.trim(),
      email,
      department: payload.department,
      designation: payload.designation,
      createdAt: new Date().toISOString(),
    };

    store.faculty = [record, ...store.faculty];
    pushActivity(store, {
      action: 'Faculty Added',
      detail: `${record.name} (${record.facultyId}) joined ${record.department}`,
      module: 'Faculty',
    });
    saveStore(store);
    return record;
  },

  async update(id, payload) {
    if (isApiMode()) return apiRequest(`/faculty/${id}`, { method: 'PUT', body: payload });
    await delay(80);
    const store = loadStore();
    const idx = store.faculty.findIndex((f) => f.id === id);
    if (idx === -1) throw new Error('Faculty record not found.');

    const fid = payload.facultyId.trim();
    const email = payload.email.trim().toLowerCase();

    if (store.faculty.some((f) => f.id !== id && f.facultyId.toLowerCase() === fid.toLowerCase())) {
      throw new Error('Duplicate Faculty ID is not allowed.');
    }
    if (store.faculty.some((f) => f.id !== id && f.email.toLowerCase() === email)) {
      throw new Error('Duplicate email address is not allowed.');
    }

    const updated = {
      ...store.faculty[idx],
      facultyId: fid,
      name: payload.name.trim(),
      email,
      department: payload.department,
      designation: payload.designation,
    };

    store.faculty[idx] = updated;
    pushActivity(store, {
      action: 'Faculty Updated',
      detail: `Updated faculty details for ${updated.name} (${updated.facultyId})`,
      module: 'Faculty',
    });
    saveStore(store);
    return updated;
  },

  async remove(id) {
    if (isApiMode()) {
      await apiRequest(`/faculty/${id}`, { method: 'DELETE' });
      return true;
    }
    await delay(80);
    const store = loadStore();
    const target = store.faculty.find((f) => f.id === id);
    if (!target) throw new Error('Faculty record not found.');

    store.faculty = store.faculty.filter((f) => f.id !== id);
    pushActivity(store, {
      action: 'Faculty Deleted',
      detail: `Removed faculty ${target.name} (${target.facultyId})`,
      module: 'Faculty',
    });
    saveStore(store);
    return true;
  },
};

export const courseService = {
  async list() {
    if (isApiMode()) return listFromApi(await apiRequest('/courses?limit=100'));
    await delay(60);
    return [...loadStore().courses];
  },

  async create(payload) {
    if (isApiMode()) return apiRequest('/courses', { method: 'POST', body: payload });
    await delay(80);
    const store = loadStore();
    const cid = payload.courseId.trim();

    if (store.courses.some((c) => c.courseId.toLowerCase() === cid.toLowerCase())) {
      throw new Error('Duplicate Course ID is not allowed.');
    }

    const record = {
      id: generateId('crs'),
      courseId: cid,
      courseName: payload.courseName.trim(),
      department: payload.department,
      duration: payload.duration.trim(),
      credits: Number(payload.credits),
      createdAt: new Date().toISOString(),
    };

    store.courses = [record, ...store.courses];
    pushActivity(store, {
      action: 'Course Added',
      detail: `${record.courseId}: ${record.courseName} (${record.credits} credits)`,
      module: 'Courses',
    });
    saveStore(store);
    return record;
  },

  async update(id, payload) {
    if (isApiMode()) return apiRequest(`/courses/${id}`, { method: 'PUT', body: payload });
    await delay(80);
    const store = loadStore();
    const idx = store.courses.findIndex((c) => c.id === id);
    if (idx === -1) throw new Error('Course record not found.');

    const cid = payload.courseId.trim();
    if (store.courses.some((c) => c.id !== id && c.courseId.toLowerCase() === cid.toLowerCase())) {
      throw new Error('Duplicate Course ID is not allowed.');
    }

    const updated = {
      ...store.courses[idx],
      courseId: cid,
      courseName: payload.courseName.trim(),
      department: payload.department,
      duration: payload.duration.trim(),
      credits: Number(payload.credits),
    };

    store.courses[idx] = updated;
    pushActivity(store, {
      action: 'Course Updated',
      detail: `Updated course ${updated.courseId}: ${updated.courseName}`,
      module: 'Courses',
    });
    saveStore(store);
    return updated;
  },

  async remove(id) {
    if (isApiMode()) {
      await apiRequest(`/courses/${id}`, { method: 'DELETE' });
      return true;
    }
    await delay(80);
    const store = loadStore();
    const target = store.courses.find((c) => c.id === id);
    if (!target) throw new Error('Course record not found.');

    store.courses = store.courses.filter((c) => c.id !== id);
    pushActivity(store, {
      action: 'Course Deleted',
      detail: `Deleted course ${target.courseId}: ${target.courseName}`,
      module: 'Courses',
    });
    saveStore(store);
    return true;
  },
};

export const attendanceService = {
  async list() {
    if (isApiMode()) return listFromApi(await apiRequest('/attendance?limit=100'));
    await delay(60);
    return [...loadStore().attendance];
  },

  async mark({ studentId, date, status, markedBy = 'System Admin' }) {
    if (isApiMode()) {
      return apiRequest('/attendance', { method: 'POST', body: { studentId, date, status, markedBy } });
    }
    await delay(80);
    const store = loadStore();
    const student = store.students.find((s) => s.studentId === studentId);
    if (!student) throw new Error('Selected student was not found.');

    const existingIdx = store.attendance.findIndex(
      (a) => a.studentId === studentId && a.date === date
    );

    if (existingIdx !== -1) {
      store.attendance[existingIdx] = {
        ...store.attendance[existingIdx],
        status,
        markedBy,
      };
      pushActivity(store, {
        action: 'Attendance Updated',
        detail: `${student.fullName} (${student.studentId}) updated to ${status} for ${date}`,
        module: 'Attendance',
      });
      saveStore(store);
      return store.attendance[existingIdx];
    }

    const record = {
      id: generateId('att'),
      studentId: student.studentId,
      studentName: student.fullName,
      department: student.department,
      date,
      status,
      markedBy,
    };

    store.attendance = [record, ...store.attendance];
    pushActivity(store, {
      action: 'Attendance Marked',
      detail: `${student.fullName} (${student.studentId}) marked ${status} on ${date}`,
      module: 'Attendance',
    });
    saveStore(store);
    return record;
  },
};

export const feeService = {
  async list() {
    if (isApiMode()) return listFromApi(await apiRequest('/fees?limit=100'));
    await delay(60);
    return [...loadStore().fees];
  },

  async create(payload) {
    if (isApiMode()) return apiRequest('/fees', { method: 'POST', body: payload });
    await delay(80);
    const store = loadStore();
    const student = store.students.find((s) => s.studentId === payload.studentId);
    if (!student) throw new Error('Selected student was not found.');

    const totalAmount = Number(payload.totalAmount);
    const record = {
      id: generateId('fee'),
      studentId: student.studentId,
      studentName: student.fullName,
      course: student.course,
      title: payload.title.trim(),
      totalAmount,
      paidAmount: 0,
      dueDate: payload.dueDate,
      status: 'Pending',
      payments: [],
    };

    store.fees = [record, ...store.fees];
    pushActivity(store, {
      action: 'Fee Record Added',
      detail: `Created ${record.title} (${totalAmount}) for ${student.fullName}`,
      module: 'Fees',
    });
    saveStore(store);
    return record;
  },

  async recordPayment(feeId, { amount, method, note = '' }) {
    if (isApiMode()) {
      return apiRequest(`/fees/${feeId}/payments`, { method: 'POST', body: { amount, method, note } });
    }
    await delay(80);
    const store = loadStore();
    const idx = store.fees.findIndex((f) => f.id === feeId);
    if (idx === -1) throw new Error('Fee record not found.');

    const fee = store.fees[idx];
    const payAmount = Number(amount);
    const remaining = fee.totalAmount - fee.paidAmount;

    if (payAmount <= 0 || payAmount > remaining) {
      throw new Error(`Payment amount must be between 1 and ${remaining}.`);
    }

    const newPaid = fee.paidAmount + payAmount;
    const status = newPaid >= fee.totalAmount ? 'Paid' : 'Partial';
    const paymentEntry = {
      id: generateId('pay'),
      amount: payAmount,
      method,
      note: note.trim(),
      reference: `SIM-TXN-${Math.floor(10000 + Math.random() * 89999)}`,
      paidAt: new Date().toISOString(),
    };

    const updated = {
      ...fee,
      paidAmount: newPaid,
      status,
      payments: [paymentEntry, ...(fee.payments || [])],
    };

    store.fees[idx] = updated;
    pushActivity(store, {
      action: 'Simulated Payment Recorded',
      detail: `${fee.studentName} paid ${payAmount} via ${method} (${status})`,
      module: 'Fees',
    });
    saveStore(store);
    return updated;
  },
};
