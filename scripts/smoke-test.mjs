const baseUrl = process.argv[2] ?? 'http://localhost:8080/api/v1';
const suffix = Date.now();

async function request(path, options = {}) {
  const response = await fetch(`${baseUrl}${path}`, {
    ...options,
    headers: {
      'content-type': 'application/json',
      ...(options.headers ?? {}),
    },
  });

  const text = await response.text();
  const data = text ? JSON.parse(text) : null;

  if (!response.ok) {
    throw new Error(
      `${options.method ?? 'GET'} ${path} failed with ${response.status}: ${text}`,
    );
  }

  return data;
}

const login = await request('/auth/login', {
  method: 'POST',
  body: JSON.stringify({
    username: 'admin',
    password: 'admin123',
  }),
});

const auth = {
  Authorization: `Bearer ${login.accessToken}`,
};

const student = await request('/students', {
  method: 'POST',
  headers: auth,
  body: JSON.stringify({
    firstName: 'Ada',
    lastName: 'Lovelace',
    email: `ada.${suffix}@campus.local`,
    dni: `DNI${suffix}`,
    phone: '+34 600 000 000',
  }),
});

const course = await request('/courses', {
  method: 'POST',
  headers: auth,
  body: JSON.stringify({
    code: `NEST-${suffix}`,
    title: 'Arquitectura de Microservicios con NestJS',
    description: 'Curso practico para construir gateways y servicios TCP.',
    hours: 48,
    capacity: 30,
    level: 'advanced',
  }),
});

const enrollment = await request('/enrollments', {
  method: 'POST',
  headers: auth,
  body: JSON.stringify({
    studentId: student.id,
    courseId: course.id,
  }),
});

const enrollments = await request(`/enrollments?studentId=${student.id}`, {
  headers: auth,
});

console.log(
  JSON.stringify(
    {
      ok: true,
      baseUrl,
      created: {
        studentId: student.id,
        courseId: course.id,
        enrollmentId: enrollment.id,
      },
      enrollmentsFound: enrollments.length,
    },
    null,
    2,
  ),
);
