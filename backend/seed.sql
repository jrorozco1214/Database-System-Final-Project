-- =====================================================================
-- (C)Lock-In sample data script (PostgreSQL)
--
-- Run AFTER the tables exist (flask shell -> db.create_all(), or the
-- CREATE TABLE script). WARNING: this wipes all existing rows and
-- restarts every ID at 1, so the IDs in the comments below are exact.
--
-- Login for every account: password  test123
-- Supervisors: sboss (Warehouse), fboss (Front Desk), hcole (Shipping)
-- =====================================================================

BEGIN;

-- Start clean; CASCADE handles the foreign keys between the tables
TRUNCATE "TimeRecord", "RequestTimeOff", "Schedule", "Employee", "Department"
    RESTART IDENTITY CASCADE;

-- ---------------------------------------------------------------------
-- Department (3)
-- Created without supervisors first: Employee and Department reference
-- each other, so supervisors are assigned after the employees exist.
-- ---------------------------------------------------------------------
INSERT INTO "Department" ("departmentName") VALUES
    ('Warehouse'),     -- 1
    ('Front Desk'),    -- 2
    ('Shipping');      -- 3

-- ---------------------------------------------------------------------
-- Employee (12)
-- ---------------------------------------------------------------------
INSERT INTO "Employee" ("firstName", "lastName", "userName", "password", "hourlyRate", "departmentId") VALUES
    ('Sam',    'Boss',    'sboss',    'test123', 30.00, 1),   --  1 supervisor, Warehouse
    ('Wendy',  'Worker',  'wworker',  'test123', 20.00, 1),   --  2 (raised from 18.00 on Dec 1)
    ('Marcus', 'Lee',     'mlee',     'test123', 18.50, 1),   --  3
    ('Priya',  'Patel',   'ppatel',   'test123', 19.00, 1),   --  4
    ('Fiona',  'Boss',    'fboss',    'test123', 28.00, 2),   --  5 supervisor, Front Desk
    ('Frank',  'Desk',    'fdesk',    'test123', 17.00, 2),   --  6
    ('Grace',  'Kim',     'gkim',     'test123', 17.50, 2),   --  7
    ('Diego',  'Ramos',   'dramos',   'test123', 16.75, 2),   --  8
    ('Hannah', 'Cole',    'hcole',    'test123', 29.00, 3),   --  9 supervisor, Shipping
    ('Omar',   'Haddad',  'ohaddad',  'test123', 18.00, 3),   -- 10
    ('Lily',   'Chen',    'lchen',    'test123', 18.25, 3),   -- 11
    ('Tom',    'Becker',  'tbecker',  'test123', 19.50, 3);   -- 12

-- Now that the employees exist, assign each department's supervisor
UPDATE "Department" SET "supervisorId" = 1 WHERE "departmentId" = 1;
UPDATE "Department" SET "supervisorId" = 5 WHERE "departmentId" = 2;
UPDATE "Department" SET "supervisorId" = 9 WHERE "departmentId" = 3;

-- ---------------------------------------------------------------------
-- Schedule (15): this week (Dec 6-12) and next week (Dec 13-19).
-- creatorId = the supervisor of the employee's department.
-- Dates "YYYY-MM-DD" and times "HH:MM" match what the app sends.
-- ---------------------------------------------------------------------
INSERT INTO "Schedule" ("date", "startTime", "endTime", "employeeId", "creatorId") VALUES
    ('2026-12-09', '08:00', '16:00',  2, 1),
    ('2026-12-09', '09:00', '17:00',  3, 1),
    ('2026-12-10', '08:00', '12:00',  4, 1),
    ('2026-12-11', '06:00', '14:00',  1, 1),
    ('2026-12-14', '08:00', '16:00',  2, 1),
    ('2026-12-15', '12:00', '20:00',  3, 1),
    ('2026-12-09', '07:00', '15:00',  6, 5),
    ('2026-12-10', '15:00', '23:00',  7, 5),
    ('2026-12-12', '09:00', '13:30',  8, 5),
    ('2026-12-16', '07:00', '15:00',  6, 5),
    ('2026-12-17', '10:00', '18:00',  5, 5),
    ('2026-12-10', '05:00', '13:00', 10, 9),
    ('2026-12-11', '13:00', '21:00', 11, 9),
    ('2026-12-14', '05:00', '13:00', 12, 9),
    ('2026-12-18', '08:00', '16:00', 10, 9);

-- ---------------------------------------------------------------------
-- TimeRecord (15): clockIn/clockOut are Unix seconds (Float columns).
-- EXTRACT(EPOCH ...) turns a readable Central-time timestamp into seconds.
-- sessionRate = the employee's rate when the shift was entered
-- (Wendy's November shifts are at her old $18.00).
-- 10 Approved, 3 Pending, 2 Denied.
-- ---------------------------------------------------------------------
INSERT INTO "TimeRecord" ("clockIn", "clockOut", "status", "dateApproved", "employeeId", "approverId", "sessionRate") VALUES
    (EXTRACT(EPOCH FROM TIMESTAMPTZ '2026-11-18 08:00 America/Chicago'), EXTRACT(EPOCH FROM TIMESTAMPTZ '2026-11-18 16:00 America/Chicago'), 'Approved', '2026-11-19',  2, 1, 18.00),
    (EXTRACT(EPOCH FROM TIMESTAMPTZ '2026-11-25 08:00 America/Chicago'), EXTRACT(EPOCH FROM TIMESTAMPTZ '2026-11-25 14:30 America/Chicago'), 'Approved', '2026-11-26',  2, 1, 18.00),
    (EXTRACT(EPOCH FROM TIMESTAMPTZ '2026-12-02 08:00 America/Chicago'), EXTRACT(EPOCH FROM TIMESTAMPTZ '2026-12-02 16:00 America/Chicago'), 'Approved', '2026-12-03',  2, 1, 20.00),
    (EXTRACT(EPOCH FROM TIMESTAMPTZ '2026-12-04 09:00 America/Chicago'), EXTRACT(EPOCH FROM TIMESTAMPTZ '2026-12-04 17:15 America/Chicago'), 'Approved', '2026-12-05',  3, 1, 18.50),
    (EXTRACT(EPOCH FROM TIMESTAMPTZ '2026-12-05 08:00 America/Chicago'), EXTRACT(EPOCH FROM TIMESTAMPTZ '2026-12-05 12:00 America/Chicago'), 'Approved', '2026-12-06',  4, 1, 19.00),
    (EXTRACT(EPOCH FROM TIMESTAMPTZ '2026-12-07 06:00 America/Chicago'), EXTRACT(EPOCH FROM TIMESTAMPTZ '2026-12-07 14:00 America/Chicago'), 'Approved', '2026-12-08',  1, 1, 30.00),
    (EXTRACT(EPOCH FROM TIMESTAMPTZ '2026-12-08 08:00 America/Chicago'), EXTRACT(EPOCH FROM TIMESTAMPTZ '2026-12-08 16:00 America/Chicago'), 'Pending',  NULL,          2, NULL, 20.00),
    (EXTRACT(EPOCH FROM TIMESTAMPTZ '2026-12-03 07:00 America/Chicago'), EXTRACT(EPOCH FROM TIMESTAMPTZ '2026-12-03 15:00 America/Chicago'), 'Approved', '2026-12-04',  6, 5, 17.00),
    (EXTRACT(EPOCH FROM TIMESTAMPTZ '2026-12-04 15:00 America/Chicago'), EXTRACT(EPOCH FROM TIMESTAMPTZ '2026-12-04 23:00 America/Chicago'), 'Approved', '2026-12-05',  7, 5, 17.50),
    (EXTRACT(EPOCH FROM TIMESTAMPTZ '2026-12-06 09:00 America/Chicago'), EXTRACT(EPOCH FROM TIMESTAMPTZ '2026-12-06 13:00 America/Chicago'), 'Denied',   '2026-12-07',  8, 5, 16.75),
    (EXTRACT(EPOCH FROM TIMESTAMPTZ '2026-12-08 07:00 America/Chicago'), EXTRACT(EPOCH FROM TIMESTAMPTZ '2026-12-08 15:20 America/Chicago'), 'Pending',  NULL,          6, NULL, 17.00),
    (EXTRACT(EPOCH FROM TIMESTAMPTZ '2026-12-02 05:00 America/Chicago'), EXTRACT(EPOCH FROM TIMESTAMPTZ '2026-12-02 13:00 America/Chicago'), 'Approved', '2026-12-03', 10, 9, 18.00),
    (EXTRACT(EPOCH FROM TIMESTAMPTZ '2026-12-03 13:00 America/Chicago'), EXTRACT(EPOCH FROM TIMESTAMPTZ '2026-12-03 21:00 America/Chicago'), 'Approved', '2026-12-04', 11, 9, 18.25),
    (EXTRACT(EPOCH FROM TIMESTAMPTZ '2026-12-05 05:00 America/Chicago'), EXTRACT(EPOCH FROM TIMESTAMPTZ '2026-12-05 11:45 America/Chicago'), 'Denied',   '2026-12-06', 12, 9, 19.50),
    (EXTRACT(EPOCH FROM TIMESTAMPTZ '2026-12-08 05:00 America/Chicago'), EXTRACT(EPOCH FROM TIMESTAMPTZ '2026-12-08 13:00 America/Chicago'), 'Pending',  NULL,         10, NULL, 18.00);

-- ---------------------------------------------------------------------
-- RequestTimeOff (12): types Vacation / Sick / Personal.
-- Approved and Denied rows have an approver and dateDecided.
-- 6 Approved, 4 Pending, 2 Denied.
-- ---------------------------------------------------------------------
INSERT INTO "RequestTimeOff" ("startDate", "endDate", "dateRequested", "typeRequested", "dateDecided", "status", "hoursRequested", "employeeId", "approverId", "sessionRate") VALUES
    ('2026-11-27', '2026-11-27', '2026-11-10', 'Vacation', '2026-11-12', 'Approved',  8.00,  2, 1, 18.00),
    ('2026-12-01', '2026-12-01', '2026-11-30', 'Sick',     '2026-12-01', 'Approved',  4.00,  3, 1, 18.50),
    ('2026-12-22', '2026-12-23', '2026-12-05', 'Vacation', NULL,         'Pending',  16.00,  4, NULL, 19.00),
    ('2026-12-19', '2026-12-19', '2026-12-08', 'Personal', NULL,         'Pending',   4.00,  2, NULL, 20.00),
    ('2026-11-28', '2026-11-28', '2026-11-20', 'Personal', '2026-11-21', 'Approved',  8.00,  6, 5, 17.00),
    ('2026-12-04', '2026-12-04', '2026-12-04', 'Sick',     '2026-12-04', 'Approved',  8.00,  7, 5, 17.50),
    ('2026-12-26', '2026-12-26', '2026-12-07', 'Vacation', NULL,         'Pending',   8.00,  8, NULL, 16.75),
    ('2026-12-12', '2026-12-12', '2026-12-01', 'Vacation', '2026-12-02', 'Denied',    8.00,  6, 5, 17.00),
    ('2026-11-24', '2026-11-25', '2026-11-15', 'Vacation', '2026-11-16', 'Approved', 16.00, 10, 9, 18.00),
    ('2026-12-07', '2026-12-07', '2026-12-07', 'Sick',     '2026-12-07', 'Approved',  6.50, 11, 9, 18.25),
    ('2026-12-29', '2026-12-31', '2026-12-08', 'Vacation', NULL,         'Pending',  24.00, 12, NULL, 19.50),
    ('2026-12-15', '2026-12-15', '2026-12-03', 'Personal', '2026-12-04', 'Denied',    4.00, 10, 9, 18.00);

COMMIT;

-- Quick check: row counts per table
SELECT 'Department' AS "table", COUNT(*) FROM "Department"
UNION ALL SELECT 'Employee',       COUNT(*) FROM "Employee"
UNION ALL SELECT 'Schedule',       COUNT(*) FROM "Schedule"
UNION ALL SELECT 'TimeRecord',     COUNT(*) FROM "TimeRecord"
UNION ALL SELECT 'RequestTimeOff', COUNT(*) FROM "RequestTimeOff";
