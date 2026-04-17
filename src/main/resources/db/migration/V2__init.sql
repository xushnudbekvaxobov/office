INSERT INTO users (
    id,
    department_id,
    first_name,
    last_name,
    email,
    password,
    role,
    status,
    created_at,
    updated_at
) VALUES (
             gen_random_uuid(),
             NULL,
             'Admin',
             'System',
             'admin@gmail.com',
             '$2a$10$PYWKc5wpTBZAKzKIsniCV.U0iIJtd9h3ympQj84.liN6SXTwutUQq',
             'ADMIN',
             'ACTIVE',
             NOW(),
             NOW()
         );
