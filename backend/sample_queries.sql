-- (C)Lock-In sample queries: the SQL behind the five UI queries
-- (Hour Approval, Schedule, and the three Reports). Run against seed.sql data.

-- Q1 Hour Approval: pending work hours in a supervisor's department
SELECT e."firstName", e."lastName",
       to_char(to_timestamp(t."clockIn"), 'MM/DD/YYYY') AS "date",
       ROUND(((t."clockOut" - t."clockIn") / 3600)::numeric, 2) AS "hours"
FROM "TimeRecord" t
JOIN "Employee"   e ON t."employeeId"   = e."employeeId"
JOIN "Department" d ON e."departmentId" = d."departmentId"
WHERE d."supervisorId" = 1
  AND t."status" = 'Pending'
ORDER BY t."clockIn";

-- Q2 Schedule: every shift in the viewer's department (viewer = employee 2)
SELECT s."date", s."startTime", s."endTime", e."firstName", e."lastName"
FROM "Schedule" s
JOIN "Employee" e ON s."employeeId" = e."employeeId"
WHERE e."departmentId" = (SELECT "departmentId" FROM "Employee" WHERE "employeeId" = 2)
   OR e."departmentId" IN (SELECT "departmentId" FROM "Department" WHERE "supervisorId" = 2)
ORDER BY s."date", s."startTime";

-- Q3 Report: hours and pay per employee
SELECT e."firstName", e."lastName",
       COUNT(t."recordId") AS "shifts",
       ROUND(SUM((t."clockOut" - t."clockIn") / 3600)::numeric, 2)                   AS "totalHours",
       ROUND(SUM((t."clockOut" - t."clockIn") / 3600 * t."sessionRate")::numeric, 2) AS "totalPay"
FROM "Employee" e
JOIN "TimeRecord" t ON t."employeeId"   = e."employeeId"
JOIN "Department" d ON e."departmentId" = d."departmentId"
WHERE d."supervisorId" = 1
  AND t."status" = 'Approved'
  AND t."clockIn" >= EXTRACT(EPOCH FROM TIMESTAMPTZ '2026-11-10 00:00 America/Chicago')
  AND t."clockIn" <  EXTRACT(EPOCH FROM TIMESTAMPTZ '2026-12-10 00:00 America/Chicago')
GROUP BY e."employeeId", e."firstName", e."lastName"
ORDER BY "totalPay" DESC;

-- Q4 Report: time off by type
SELECT r."typeRequested",
       COUNT(r."requestId")           AS "requests",
       COUNT(DISTINCT r."employeeId") AS "employees",
       SUM(r."hoursRequested")        AS "totalHours",
       ROUND(AVG(r."hoursRequested")::numeric, 2) AS "avgHours"
FROM "RequestTimeOff" r
JOIN "Employee"   e ON r."employeeId"   = e."employeeId"
JOIN "Department" d ON e."departmentId" = d."departmentId"
WHERE d."supervisorId" = 1
  AND r."status" = 'Approved'
GROUP BY r."typeRequested"
ORDER BY "totalHours" DESC;

-- Q5 Report: schedule coverage per day
SELECT s."date",
       COUNT(s."scheduleId")          AS "shifts",
       COUNT(DISTINCT s."employeeId") AS "employees",
       ROUND(SUM(EXTRACT(EPOCH FROM (CAST(s."endTime" AS TIME) - CAST(s."startTime" AS TIME))) / 3600), 2) AS "scheduledHours",
       MIN(s."startTime")             AS "firstStart",
       MAX(s."endTime")               AS "lastEnd"
FROM "Schedule" s
JOIN "Employee"   e ON s."employeeId"   = e."employeeId"
JOIN "Department" d ON e."departmentId" = d."departmentId"
WHERE d."supervisorId" = 1
  AND s."date" BETWEEN '2026-12-09' AND '2026-12-22'
GROUP BY s."date"
ORDER BY s."date";
