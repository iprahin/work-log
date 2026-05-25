import { sql } from 'drizzle-orm';
import { db, pool } from './db';

const workTypes = [
  ['Подготовка основания', 'м²'],
  ['Разработка грунта', 'м³'],
  ['Обратная засыпка', 'м³'],
  ['Устройство песчаной подушки', 'м³'],
  ['Армирование фундамента', 'т'],
  ['Монтаж опалубки', 'м²'],
  ['Бетонирование фундамента', 'м³'],
  ['Гидроизоляция фундамента', 'м²'],
  ['Кладка кирпичных стен', 'м²'],
  ['Кладка перегородок', 'м²'],
  ['Монтаж металлоконструкций', 'т'],
  ['Монтаж плит перекрытия', 'шт'],
  ['Устройство кровли', 'м²'],
  ['Монтаж оконных блоков', 'шт'],
  ['Монтаж дверных блоков', 'шт'],
  ['Штукатурные работы', 'м²'],
  ['Шпаклёвка стен', 'м²'],
  ['Покраска стен', 'м²'],
  ['Укладка плитки', 'м²'],
  ['Устройство стяжки пола', 'м²'],
  ['Монтаж гипсокартона', 'м²'],
  ['Монтаж электропроводки', 'п.м.'],
  ['Монтаж розеток и выключателей', 'шт'],
  ['Монтаж освещения', 'шт'],
  ['Монтаж водопровода', 'п.м.'],
  ['Монтаж канализации', 'п.м.'],
  ['Монтаж отопления', 'п.м.'],
  ['Установка радиаторов', 'шт'],
  ['Монтаж вентиляции', 'п.м.'],
  ['Благоустройство территории', 'м²'],
];

const users = [
  ['Иван Петров', 'Прораб'],
  ['Алексей Смирнов', 'Бригадир'],
  ['Сергей Иванов', 'Бригадир'],
  ['Дмитрий Кузнецов', 'Работник'],
  ['Николай Соколов', 'Работник'],
  ['Павел Морозов', 'Работник'],
  ['Андрей Волков', 'Мастер участка'],
  ['Олег Фёдоров', 'Инженер ПТО'],
];

async function migrate() {
  await db.execute(sql`
    CREATE TABLE IF NOT EXISTS users (
      id SERIAL PRIMARY KEY,
      full_name TEXT NOT NULL,
      role TEXT NOT NULL,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
  `);

  await db.execute(sql`
    CREATE TABLE IF NOT EXISTS work_types (
      id SERIAL PRIMARY KEY,
      name TEXT NOT NULL UNIQUE,
      default_unit TEXT NOT NULL,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
  `);

  await db.execute(sql`
    CREATE TABLE IF NOT EXISTS work_logs (
      id SERIAL PRIMARY KEY,
      work_date TEXT NOT NULL,
      work_type_id INTEGER NOT NULL REFERENCES work_types(id) ON DELETE RESTRICT,
      quantity NUMERIC(12, 2) NOT NULL,
      unit TEXT NOT NULL,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
      comment TEXT,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
  `);

  for (const [name, defaultUnit] of workTypes) {
    await db.execute(sql`
      INSERT INTO work_types (name, default_unit)
      VALUES (${name}, ${defaultUnit})
      ON CONFLICT (name) DO UPDATE SET default_unit = EXCLUDED.default_unit;
    `);
  }

  for (const [fullName, role] of users) {
    await db.execute(sql`
      INSERT INTO users (full_name, role)
      SELECT ${fullName}, ${role}
      WHERE NOT EXISTS (SELECT 1 FROM users WHERE full_name = ${fullName});
    `);
  }

  await db.execute(sql`
    INSERT INTO work_logs (work_date, work_type_id, quantity, unit, user_id, comment)
    SELECT '2026-05-24', wt.id, 24, wt.default_unit, u.id, 'Демо-запись: секция А, 2 этаж'
    FROM work_types wt, users u
    WHERE wt.name = 'Кладка перегородок' AND u.full_name = 'Алексей Смирнов'
      AND NOT EXISTS (SELECT 1 FROM work_logs);
  `);
}

migrate()
  .then(async () => {
    console.log('Database migrated and seeded');
    await pool.end();
  })
  .catch(async (error) => {
    console.error(error);
    await pool.end();
    process.exit(1);
  });
