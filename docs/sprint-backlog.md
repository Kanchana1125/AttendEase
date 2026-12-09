# AttendEase – Sprint 1 Backlog

## 1. Sprint Information

**Sprint Name:** Sprint 1 – Core Attendance Management

**Sprint Duration:** 1 Day (MVP Development)

**Sprint Goal:** To develop the core attendance management functionality, enabling employees to securely access the system, record their daily attendance and view attendance history, while allowing administrators to monitor employee attendance.

## 2. Selected Product Backlog Items

The following user stories have been selected from the Product Backlog for Sprint 1.

| User Story ID | User Story | Priority |
|---|---|---|
| US01 | Secure user authentication | High |
| US02 | Employee check-in | High |
| US03 | Employee check-out | High |
| US04 | View attendance history | High |
| US05 | View and manage employees | High |
| US06 | Monitor daily attendance | High |

## 3. Sprint Task Breakdown

| Task ID | Development Task | Related User Story | Status |
|---|---|---|---|
| T01 | Initialize Git repository and project structure | General | To Do |
| T02 | Initialize Node.js and Express backend | US01 | To Do |
| T03 | Configure MongoDB database connection | US01 | To Do |
| T04 | Create Employee database model | US01, US05 | To Do |
| T05 | Implement user registration and login APIs | US01 | To Do |
| T06 | Implement JWT authentication and authorization middleware | US01 | To Do |
| T07 | Create Attendance database model | US02, US03 | To Do |
| T08 | Implement employee check-in API | US02 | To Do |
| T09 | Implement employee check-out API | US03 | To Do |
| T10 | Implement attendance history API | US04 | To Do |
| T11 | Implement employee management APIs | US05 | To Do |
| T12 | Implement daily attendance monitoring API | US06 | To Do |
| T13 | Initialize React frontend | General | To Do |
| T14 | Develop employee dashboard | US02, US03, US04 | To Do |
| T15 | Develop administrator dashboard | US05, US06 | To Do |
| T16 | Integrate frontend with backend APIs | US01–US06 | To Do |
| T17 | Perform functional and integration testing | US01–US06 | To Do |

## 4. Sprint Acceptance Criteria

The sprint will be considered successful when:

1. Users can securely log in using valid credentials.
2. Employees can check in and check out.
3. Duplicate daily check-ins are prevented.
4. Attendance records are stored in MongoDB.
5. Employees can view their own attendance history.
6. Administrators can view employee records and daily attendance.
7. Unauthorized access to protected resources is prevented.
8. Core application workflows pass testing.

## 5. Definition of Done

A development task will be considered complete when:

- The required functionality is implemented.
- Input validation and error handling are included.
- Relevant tests have been performed successfully.
- The code is reviewed for basic quality and consistency.
- Changes are committed to the Git repository.

## 6. Sprint Review

At the end of Sprint 1, the developed application will be demonstrated against the sprint goal and acceptance criteria.

## 7. Sprint Retrospective

The development process will be reviewed to identify:

- What went well?
- What challenges were encountered?
- What could be improved in the next sprint?

The observations will be documented after the sprint is completed.

## 8. Future Sprint Considerations

The following product backlog items are planned for subsequent development:

- US07: Employee leave application.
- US08: Administrator leave approval.
- US09: Attendance report generation.