import Database from 'better-sqlite3';
import path from 'path';

const dbPath = path.resolve(process.cwd(), 'medicare.db');

let db: Database.Database;

if (process.env.NODE_ENV === 'production') {
  db = new Database(dbPath);
} else {
  const globalWithDb = global as typeof globalThis & {
    _sqliteDb?: Database.Database;
  };
  if (!globalWithDb._sqliteDb) {
    globalWithDb._sqliteDb = new Database(dbPath);
  }
  db = globalWithDb._sqliteDb;
}

// Enable foreign keys
db.pragma('foreign_keys = ON');

// Initialize database schema
export function initDb() {
  db.exec(`
    CREATE TABLE IF NOT EXISTS doctors (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      specialty TEXT NOT NULL,
      email TEXT NOT NULL,
      phone TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS patients (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      document TEXT UNIQUE NOT NULL,
      email TEXT NOT NULL,
      phone TEXT NOT NULL,
      birth_date TEXT NOT NULL,
      gender TEXT NOT NULL,
      active INTEGER DEFAULT 1 NOT NULL
    );

    CREATE TABLE IF NOT EXISTS appointments (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      patient_id INTEGER NOT NULL,
      doctor_id INTEGER NOT NULL,
      date TEXT NOT NULL,
      time TEXT NOT NULL,
      reason TEXT NOT NULL,
      status TEXT NOT NULL,
      FOREIGN KEY (patient_id) REFERENCES patients(id) ON DELETE CASCADE,
      FOREIGN KEY (doctor_id) REFERENCES doctors(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS clinical_histories (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      patient_id INTEGER NOT NULL,
      doctor_id INTEGER NOT NULL,
      date TEXT NOT NULL,
      diagnosis TEXT NOT NULL,
      prescription TEXT,
      notes TEXT,
      exams TEXT,
      FOREIGN KEY (patient_id) REFERENCES patients(id) ON DELETE CASCADE,
      FOREIGN KEY (doctor_id) REFERENCES doctors(id) ON DELETE CASCADE
    );
  `);

  // Check if we need to seed
  const doctorCount = db.prepare('SELECT COUNT(*) as count FROM doctors').get() as { count: number };

  if (doctorCount.count === 0) {
    console.log('Seeding database with Medicare CRM test data...');

    // 1. Seed Doctors
    const insertDoctor = db.prepare('INSERT INTO doctors (name, specialty, email, phone) VALUES (?, ?, ?, ?)');
    const doctors = [
      ['Dr. Alejandro Gómez', 'Medicina General', 'alejandro.gomez@medicare.com', '3001112222'],
      ['Dra. Beatríz Rodríguez', 'Pediatría', 'beatriz.rod@medicare.com', '3003334444'],
      ['Dr. Carlos Mendoza', 'Cardiología', 'carlos.mendoza@medicare.com', '3005556666'],
      ['Dra. Diana López', 'Ginecología', 'diana.lopez@medicare.com', '3007778888'],
      ['Dr. Eduardo Silva', 'Dermatología', 'eduardo.silva@medicare.com', '3009990000']
    ];
    for (const doc of doctors) {
      insertDoctor.run(doc[0], doc[1], doc[2], doc[3]);
    }

    // 2. Seed Patients
    const insertPatient = db.prepare(
      'INSERT INTO patients (name, document, email, phone, birth_date, gender, active) VALUES (?, ?, ?, ?, ?, ?, ?)'
    );
    const patients = [
      ['Juan Pérez', '10101010', 'juan.perez@email.com', '3001234567', '1985-05-12', 'Masculino', 1],
      ['María Rodríguez', '20202020', 'maria.rod@email.com', '3007654321', '1990-08-25', 'Femenino', 1],
      ['Carlos García', '30303030', 'carlos.garcia@email.com', '3101112222', '1978-12-03', 'Masculino', 1],
      ['Ana Martínez', '40404040', 'ana.mtz@email.com', '3153334444', '1995-02-14', 'Femenino', 1],
      ['Luis Fernández', '50505050', 'luis.fndz@email.com', '3205556666', '1965-10-30', 'Masculino', 1],
      ['Laura Sánchez', '60606060', 'laura.sanchez@email.com', '3012223333', '1988-04-18', 'Femenino', 1],
      ['Pedro Gómez', '70707070', 'pedro.gomez@email.com', '3044445555', '1972-07-22', 'Masculino', 1],
      ['Sofía Castro', '80808080', 'sofia.castro@email.com', '3056667777', '2000-09-09', 'Femenino', 1],
      ['Jorge Ruiz', '90909090', 'jorge.ruiz@email.com', '3128889999', '1983-11-15', 'Masculino', 1],
      ['Elena Ramírez', '11112222', 'elena.ram@email.com', '3139990000', '1992-01-20', 'Femenino', 1],
      ['Roberto Díaz', '33334444', 'roberto.diaz@email.com', '3142224444', '1959-06-25', 'Masculino', 1],
      ['Clara Torres', '55556666', 'clara.torres@email.com', '3167778888', '1980-03-05', 'Femenino', 1],
      ['Gabriel Ortiz', '77778888', 'gabriel.ortiz@email.com', '3179991111', '2010-05-15', 'Masculino', 1],
      ['Valentina Vargas', '99990000', 'valentina.vargas@email.com', '3182223333', '1998-07-12', 'Femenino', 1],
      ['Diego Morales', '12123434', 'diego.morales@email.com', '3194445555', '1975-09-19', 'Masculino', 1],
      ['Patricia Herrera', '56567878', 'patricia.herrera@email.com', '3216667777', '1968-11-28', 'Femenino', 1],
      ['Fernando Castro', '90901212', 'fernando.castro@email.com', '3228889999', '1993-04-05', 'Masculino', 1],
      ['Isabel Muñoz', '34345656', 'isabel.munoz@email.com', '3231112222', '2005-12-10', 'Femenino', 1],
      ['Andrés Silva', '78789090', 'andres.silva@email.com', '3243334444', '1987-02-28', 'Masculino', 1],
      ['Camila Medina', '12345678', 'camila.medina@email.com', '3255556666', '1994-06-30', 'Femenino', 0]
    ];
    for (const pat of patients) {
      insertPatient.run(pat[0], pat[1], pat[2], pat[3], pat[4], pat[5], pat[6]);
    }

    // 3. Seed Appointments
    // Since current time is June 5th 2026, let's distribute 30 appointments throughout June 2026.
    const insertAppt = db.prepare(
      'INSERT INTO appointments (patient_id, doctor_id, date, time, reason, status) VALUES (?, ?, ?, ?, ?, ?)'
    );

    // List of appointments to insert (patient_id, doctor_id, date, time, reason, status)
    // Doctor specialties: 1: General (Gómez), 2: Pediatría (Rodríguez), 3: Cardio (Mendoza), 4: Gineco (López), 5: Dermato (Silva)
    const appts = [
      // Completed in the past (June 1 - June 4)
      [1, 1, '2026-06-01', '08:00', 'Control de hipertensión arterial', 'completed'],
      [2, 4, '2026-06-01', '10:00', 'Chequeo anual ginecológico', 'completed'],
      [3, 3, '2026-06-01', '14:30', 'Evaluación de dolor torácico', 'completed'],
      [4, 5, '2026-06-02', '09:00', 'Consulta por dermatitis de contacto', 'completed'],
      [13, 2, '2026-06-02', '11:15', 'Vacunación y control de crecimiento', 'completed'],
      [6, 1, '2026-06-02', '16:00', 'Seguimiento de migrañas', 'completed'],
      [7, 3, '2026-06-03', '08:30', 'Electrocardiograma de rutina', 'completed'],
      [8, 4, '2026-06-03', '11:00', 'Control de embarazo de primer trimestre', 'completed'],
      [9, 5, '2026-06-03', '15:00', 'Revisión de lunares', 'completed'],
      [10, 1, '2026-06-04', '10:30', 'Fiebre persistente y tos', 'completed'],
      [11, 3, '2026-06-04', '13:00', 'Ajuste de dosis de medicamento cardíaco', 'completed'],
      [12, 4, '2026-06-04', '15:30', 'Asesoría en planificación familiar', 'completed'],

      // Cancelled
      [5, 1, '2026-06-02', '10:00', 'Dolor de garganta agudo', 'cancelled'],
      [14, 2, '2026-06-03', '10:00', 'Control de otitis', 'cancelled'],
      [15, 5, '2026-06-04', '09:30', 'Consulta por acné severo', 'cancelled'],

      // Active / In Progress / Pending today (June 5)
      [16, 1, '2026-06-05', '08:00', 'Examen físico general', 'completed'],
      [17, 3, '2026-06-05', '10:00', 'Disnea al caminar', 'in_progress'],
      [18, 5, '2026-06-05', '11:30', 'Tratamiento de verrugas', 'pending'],
      [1, 1, '2026-06-05', '14:00', 'Lectura de exámenes de laboratorio', 'pending'],
      [2, 4, '2026-06-05', '16:00', 'Revisión ecográfica', 'pending'],

      // Future appointments (June 6 - June 20)
      [3, 3, '2026-06-08', '09:00', 'Revisión holter de 24 horas', 'pending'],
      [4, 5, '2026-06-08', '11:00', 'Seguimiento de psoriasis', 'pending'],
      [13, 2, '2026-06-09', '09:30', 'Consulta pediátrica por alergia alimentaria', 'pending'],
      [6, 1, '2026-06-09', '14:00', 'Control de diabetes tipo 2', 'pending'],
      [7, 3, '2026-06-10', '10:30', 'Evaluación prequirúrgica cardiológica', 'pending'],
      [8, 4, '2026-06-11', '08:30', 'Control prenatal recurrente', 'pending'],
      [9, 5, '2026-06-11', '13:00', 'Crioterapia en lesiones de piel', 'pending'],
      [10, 1, '2026-06-12', '11:00', 'Revisión por fatiga crónica', 'pending'],
      [11, 3, '2026-06-15', '15:00', 'Seguimiento post-infarto', 'pending'],
      [12, 4, '2026-06-16', '10:00', 'Chequeo anual y citología', 'pending']
    ];

    for (const app of appts) {
      insertAppt.run(app[0], app[1], app[2], app[3], app[4], app[5]);
    }

    // 4. Seed Clinical Histories
    const insertHistory = db.prepare(
      'INSERT INTO clinical_histories (patient_id, doctor_id, date, diagnosis, prescription, notes, exams) VALUES (?, ?, ?, ?, ?, ?, ?)'
    );

    const histories = [
      [1, 1, '2026-06-01 08:30', 'Hipertensión Esencial Estadio 1', 'Losartán 50mg diario, disminuir consumo de sal', 'Paciente refiere cumplimiento del tratamiento, presión actual 135/85.', 'Creatinina, Potasio sérico'],
      [2, 4, '2026-06-01 10:45', 'Chequeo preventivo normal', 'Continuar hábitos saludables', 'Examen físico ginecológico sin hallazgos patológicos.', 'Citología vaginal programada'],
      [3, 3, '2026-06-01 15:15', 'Angina de pecho estable bajo esfuerzo', 'Nitroglicerina sublingual SOS, Aspirina 100mg diaria', 'Episodios leves durante caminatas empinadas. Se solicita prueba de esfuerzo.', 'Prueba de esfuerzo cardíaco'],
      [4, 5, '2026-06-02 09:30', 'Dermatitis alérgica de contacto', 'Hidrocortisona crema 1% cada 12h por 5 días', 'Lesiones eritematosas en antebrazos tras uso de jabón industrial.', 'Ninguno'],
      [13, 2, '2026-06-02 11:45', 'Desarrollo infantil adecuado', 'Suplemento de Vitamina D3 gotas 400 UI diarias', 'Peso y talla en percentil 75. Esquema de vacunación al día para la edad.', 'Ninguno'],
      [6, 1, '2026-06-02 16:30', 'Migraña común recurrente', 'Almotriptán 12.5mg al inicio del dolor', 'Paciente reporta 3 crisis al mes. Se aconseja bitácora de desencadenantes.', 'RMN cerebral sugerida si persisten crisis'],
      [7, 3, '2026-06-03 09:00', 'Ritmo sinusal normal con extrasístoles ventriculares aisladas', 'Beta-bloqueador Metoprolol 25mg diario', 'Extrasístoles no representan riesgo hemodinámico por ahora.', 'Holter ECG de 24 horas'],
      [8, 4, '2026-06-03 11:30', 'Embarazo normal de 10 semanas', 'Ácido fólico 400mcg y Sulfato Ferroso diario', 'Útero gestante compatible con amenorrea. Sin sangrados ni alarmas.', 'Ecografía obstétrica de primer trimestre'],
      [9, 5, '2026-06-03 15:30', 'Lentigo solar benigno', 'Uso estricto de protector solar FPS 50+ cada 4 horas', 'Lunares en espalda y hombros sin criterios ABCDE de malignidad.', 'Mapeo dermatológico anual'],
      [10, 1, '2026-06-04 11:00', 'Faringoamigdalitis aguda bacteriana', 'Amoxicilina 500mg cada 8 horas por 7 días, Ibuprofeno 400mg', 'Presencia de placas purulentas en amígdalas, fiebre de 38.5°C.', 'Ninguno'],
      [11, 3, '2026-06-04 13:30', 'Cardiopatía isquémica crónica controlada', 'Carvedilol 6.25mg cada 12h, Enalapril 10mg diario', 'Presión arterial y frecuencia cardíaca en metas. Paciente asintomático.', 'Perfil lipídico completo'],
      [12, 4, '2026-06-04 16:00', 'Asesoramiento anticonceptivo', 'Anticonceptivos orales combinados (drospirenona/etinilestradiol)', 'Se inicia toma el primer día del siguiente ciclo menstrual.', 'Citología vaginal'],
      [16, 1, '2026-06-05 08:30', 'Examen de salud de rutina satisfactorio', 'Mantener dieta balanceada y ejercicio regular', 'Paciente sano de 35 años, examen físico completo normal.', 'Hemograma completo, Glucemia, Perfil lipídico'],
      [1, 1, '2026-05-15 09:00', 'Gripe común en resolución', 'Paracetamol 500mg si hay malestar o cefalea', 'Cuadro respiratorio alto de 5 días de evolución, mejoría notable.', 'Ninguno'],
      [2, 4, '2026-05-18 14:00', 'Candidiasis vaginal recurrente', 'Fluconazol 150mg cápsula única oral, Clotrimazol crema vaginal', 'Paciente reporta prurito y secreción blanquecina característica.', 'Ninguno']
    ];

    for (const hist of histories) {
      insertHistory.run(hist[0], hist[1], hist[2], hist[3], hist[4], hist[5], hist[6]);
    }

    console.log('Database seeded successfully.');
  }
}

// Call initDb on startup
initDb();

export default db;
