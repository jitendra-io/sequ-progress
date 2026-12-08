# Employee Performance Evaluation System

## Microservices Implementation Plan

**Document type:** Backend implementation plan\
**Architecture:** Microservices\
**Stack:** Node.js, Express.js, MySQL, Sequelize\
**Language:** JavaScript with CommonJS

------------------------------------------------------------------------

## 1. Project Overview

The Employee Performance Evaluation System digitizes the employee
evaluation process:

**Team Lead → Manager → HR → Completed**

-   Team Lead performs the evaluation, enters ratings and comments, and
    submits it.
-   Manager verifies the submission and either approves it for HR or
    requests a revision.
-   HR performs final verification and either finalizes the evaluation
    or requests a revision.
-   If HR requests a revision, the Team Lead updates it and it must pass
    through Manager review again.
-   Employees can view completed evaluations and acknowledge them
    according to company policy.

Manager and HR are verifiers, not alternate evaluators. Their decisions
and feedback must be recorded. Completed evaluations should be read-only
unless an authorized reopening process is introduced.

### Objectives

-   Manage users, roles, employees and organization structure.
-   Configure evaluation cycles, templates, criteria and weightages.
-   Assign employees to the correct reviewer chain.
-   Capture Team Lead ratings and comments.
-   Verify evaluations through Manager and HR.
-   Calculate scores and grades consistently.
-   Preserve history and audit important actions.
-   Send notifications and generate reports.

## 2. Technology Stack

  Technology           Purpose
  -------------------- ------------------------------------------------------
  Node.js              Runs the JavaScript backend services
  Express.js           Provides HTTP servers, routes and middleware
  MySQL                Stores relational application data
  Sequelize            ORM for models, associations, queries and migrations
  JWT                  Access-token authentication
  bcrypt               Password hashing
  Joi                  Request validation
  Swagger / OpenAPI    API documentation
  Nodemailer           Email notifications
  node-cron            Scheduled reminders
  ExcelJS              Excel report generation
  PDFKit               PDF report generation
  Jest or equivalent   Automated testing
  Docker Compose       Local service and database setup

Use JavaScript with CommonJS (`require` and `module.exports`).
TypeScript is not part of this initial plan.

## 3. Microservices Architecture

Use four business microservices and one API Gateway. This keeps the
architecture manageable while maintaining clear service boundaries.

  ---------------------------------------------------------------------------
  Application             Suggested port Database            Responsibility
  ---------------- --------------------- ------------------- ----------------
  API Gateway                       3000 None                Single frontend
                                                             entry point and
                                                             request routing

  Auth Service                      3001 `auth_db`           Users, login,
                                                             roles,
                                                             permissions and
                                                             tokens

  Employee Service                  3002 `employee_db`       Employees and
                                                             organization
                                                             structure

  Evaluation                        3003 `evaluation_db`     Cycles,
  Service                                                    criteria,
                                                             assignments,
                                                             ratings, reviews
                                                             and results

  Notification &                    3004 `notification_db`   Notifications,
  Report Service                                             reminders and
                                                             reports
  ---------------------------------------------------------------------------

### 3.1 API Gateway

Responsibilities: - Route frontend requests to the correct service. -
Apply common request logging, CORS and rate limiting. - Forward
authorization context safely. - Normalize gateway errors and
responses. - Keep internal service URLs out of frontend code.

Do not put evaluation business rules or database operations in the
gateway.

### 3.2 Auth Service

Responsibilities: - Create and manage user accounts. - Login, logout and
password reset. - Hash and verify passwords. - Issue and refresh JWT
tokens. - Manage roles and permissions. - Activate and deactivate
accounts.

Proposed models: 1. `User` 2. `Role` 3. `Permission` 4. `RolePermission`
5. `RefreshToken` (if refresh-token persistence is used)

Roles: `ADMIN`, `HR`, `MANAGER`, `TEAM_LEAD`, `EMPLOYEE`.

Authorization must consider both role and assignment scope. A Manager
must only review evaluations assigned to that Manager.

### 3.3 Employee Service

Responsibilities: - Manage employee profiles. - Manage departments,
teams and designations. - Maintain reporting relationships. - Assign
Team Leads and Managers. - Search, filter and paginate employee
records. - Track employee active/inactive status and organizational
changes.

Proposed models: 1. `Employee` 2. `Department` 3. `Team` 4.
`Designation`

Authentication account data belongs to Auth Service. Employee Service
can store the related `user_id` as an external identifier, but must not
query Auth Service tables directly.

### 3.4 Evaluation Service

This is the main business service.

Responsibilities: - Manage evaluation templates and versions. - Manage
evaluation criteria and weightages. - Create evaluation cycles. - Assign
employees, Team Leads, Managers and HR reviewers. - Save Team Lead
ratings and comments. - Calculate performance results. - Manage Manager
and HR reviews. - Handle revision requests and resubmissions. - Enforce
workflow transitions. - Preserve history and final results.

Proposed models: 1. `EvaluationCycle` 2. `EvaluationTemplate` 3.
`EvaluationCriteria` 4. `EvaluationAssignment` 5. `Evaluation` 6.
`EvaluationRating` 7. `EvaluationReview` 8. `EvaluationRevision` 9.
`PerformanceResult` 10. `EvaluationHistory` 11.
`EmployeeAcknowledgement`

Use `EvaluationReview` to record reviewer decisions. Add a separate
approval model only if it represents a distinct business requirement.
Store comments with ratings or in a separate comment model based on the
final requirements; avoid unnecessary duplication.

### 3.5 Notification and Report Service

Responsibilities: - Store and deliver in-app notifications. - Send
emails. - Notify users about assignments, submissions, revisions and
approvals. - Schedule deadline reminders. - Generate PDF and Excel
reports. - Track report generation if required.

Proposed models: 1. `Notification` 2. `NotificationPreference`
(optional) 3. `ReportHistory` (optional)

This service must not own evaluation workflow decisions.

## 4. Database Ownership and Service Communication

Use one MySQL server initially if convenient, but create a separate
database for each service.

  Service                 Database
  ----------------------- -------------------
  Auth                    `auth_db`
  Employee                `employee_db`
  Evaluation              `evaluation_db`
  Notification & Report   `notification_db`

Rules: - Each service owns and modifies only its database. - Do not use
cross-service SQL joins. - Do not directly read or write another
service's tables. - Use service APIs or events to obtain external
information. - Store external IDs such as `employee_id` and `user_id`
without cross-database foreign keys. - Use Sequelize migrations to
evolve schemas safely. - Use transactions for operations that must
succeed or fail together within a service.

### Communication approach

Start with REST APIs for synchronous service-to-service communication.
Configure internal URLs through environment variables and use timeouts,
error handling and limited retries.

A message broker can be introduced later if reliable asynchronous events
are needed. Possible events include: - `evaluation.assigned` -
`evaluation.submitted` - `evaluation.revision_requested` -
`evaluation.approved` - `evaluation.completed`

For critical events, use a reliable publishing approach such as an
outbox pattern rather than assuming a database update and event delivery
will always succeed together.

## 5. Evaluation Criteria and Scoring

The following weights are proposals only. HR and company stakeholders
must approve the criteria and scoring rules before production.

### 5.1 Suggested KPI / Performance factors

  Factor                        Suggested weight
  --------------------------- ------------------
  Quality of Work                            15%
  Productivity                               15%
  Timely Completion of Task                  10%
  Technical Knowledge                        25%
  Communication                               8%
  Teamwork / Collaboration                    8%
  Problem Solving                            10%
  Consistency                                 5%
  Initiative & Ownership                      4%
  **Total**                             **100%**

### 5.2 Suggested Behavioural factors

  Factor                Suggested weight
  ------------------- ------------------
  Professionalism                    20%
  Adaptability                       15%
  Discipline                         15%
  Initiative                         15%
  Attendance                         15%
  Learning Attitude                  20%
  **Total**                     **100%**

### 5.3 Suggested rating scale

    Rating Description
  -------- ----------------------
         1 Unsatisfactory
         2 Needs Improvement
         3 Meets Expectations
         4 Exceeds Expectations
         5 Outstanding

### 5.4 Suggested calculation

A proposed overall split is KPI 70% and Behavioural 30%. This split is
not confirmed and must be configurable and approved.

`Weighted score = (rating / 5) × criterion weight`

-   KPI score = sum of KPI weighted scores.
-   Behavioural score = sum of behavioural weighted scores.
-   Overall score = KPI score × 0.70 + Behavioural score × 0.30, if
    approved.

Define how the system handles rounding, missing ratings, not-applicable
criteria and changes after a revision request.

Example grade bands, also subject to approval:

  Score       Suggested grade
  ----------- -------------------
  90--100     Outstanding
  80--89.99   Excellent
  70--79.99   Good
  60--69.99   Needs Improvement
  Below 60    Unsatisfactory

### 5.5 Historical consistency

-   Version evaluation templates.
-   Snapshot criterion names, categories and weightages for each
    evaluation.
-   Preserve the reviewer chain for each assignment.
-   Do not let future template or organization changes alter historical
    evaluations or scores.

## 6. Workflow State Machine

Do not allow arbitrary status changes from API requests. A workflow
service must check the current state, actor, assignment and permitted
transition.

Suggested statuses: - `DRAFT` - `TL_IN_PROGRESS` -
`SUBMITTED_TO_MANAGER` - `MANAGER_REVIEW` -
`MANAGER_REVISION_REQUESTED` - `SUBMITTED_TO_HR` - `HR_REVIEW` -
`HR_REVISION_REQUESTED` - `COMPLETED`

Main transitions: 1. Draft → Team Lead in progress. 2. Team Lead submits
→ Manager review. 3. Manager approves → HR review; Manager requests
revision → Team Lead. 4. Team Lead revises and resubmits → Manager
review. 5. HR approves → Completed; HR requests revision → Team Lead. 6.
After an HR-requested revision, the evaluation must pass through Manager
review again before HR review. 7. Completed evaluations become
read-only.

Record actor, role, timestamp, previous state, new state and remarks for
every transition. Use database transactions for submission, review
decisions, revision creation and finalization.

## 7. API Design Plan

These are initial endpoint groups, not the complete API specification.
Every endpoint must document authentication, role and assignment scope,
validation, request/response schema, status codes, pagination and error
cases.

### Auth Service

-   `POST /api/auth/register` (restricted administrative use)
-   `POST /api/auth/login`
-   `POST /api/auth/refresh`
-   `POST /api/auth/logout`
-   `POST /api/auth/forgot-password`
-   `POST /api/auth/reset-password`
-   `GET /api/users`
-   `GET /api/roles`

### Employee Service

-   `POST /api/employees`
-   `GET /api/employees`
-   `GET /api/employees/:id`
-   `PUT /api/employees/:id`
-   `PATCH /api/employees/:id/status`
-   CRUD endpoints for departments, teams and designations

### Evaluation Service

-   CRUD endpoints for templates and criteria.
-   `POST /api/evaluation-cycles`
-   `GET /api/evaluation-cycles`
-   `POST /api/evaluation-assignments`
-   `GET /api/evaluation-assignments`
-   `GET /api/evaluations/:id`
-   `PUT /api/evaluations/:id/ratings`
-   `POST /api/evaluations/:id/submit`
-   `POST /api/evaluations/:id/manager-review`
-   `POST /api/evaluations/:id/hr-review`
-   `POST /api/evaluations/:id/revisions`
-   `POST /api/evaluations/:id/revisions/:revisionId/respond`
-   `GET /api/evaluations/:id/result`
-   `GET /api/evaluations/:id/history`
-   `POST /api/evaluations/:id/acknowledgement`

### Notification and Report Service

-   `GET /api/notifications`
-   `PATCH /api/notifications/:id/read`
-   `POST /api/reports/performance`
-   `GET /api/reports/:id`
-   Endpoints to download generated PDF and Excel reports.

## 8. Suggested Repository Structure

Use a monorepo initially: one repository containing independently
runnable services.

``` text
employee-evaluation-system/
|
├── api-gateway/
│   ├── src/
│   │   ├── config/
│   │   ├── routes/
│   │   ├── middlewares/
│   │   └── app.js
│   ├── server.js
│   └── package.json
|
├── services/
│   ├── auth-service/
│   ├── employee-service/
│   ├── evaluation-service/
│   └── notification-report-service/
|
├── shared/
│   └── contracts/
|
├── docs/
│   ├── implementation-plan.md
│   ├── api-specification.md
│   ├── database-design.md
│   └── workflow.md
|
├── docker-compose.yml
├── .env.example
└── README.md
```

Each service should contain its own `package.json`, environment
configuration, database connection, migrations, tests and API
documentation. The shared folder should contain only stable contracts or
utilities, not service models or database access code.

## 9. Implementation Phases

### Phase 1 -- Requirements and design

-   Confirm roles and permission scope.
-   Confirm evaluation workflow and revision rules.
-   Confirm evaluation frequency and eligibility.
-   Approve criteria, weights and grade boundaries.
-   Define service responsibilities and API contracts.
-   Prepare ER diagrams and workflow diagrams.

**Deliverables:** requirements document, architecture diagram, database
design, API specification and workflow specification.

### Phase 2 -- Project initialization

-   Create repository and service folders.
-   Initialize Node.js and Express in each application.
-   Add environment configuration.
-   Configure Sequelize and database connections.
-   Add error handling and request logging.
-   Add health-check endpoints.
-   Add Swagger documentation.
-   Configure Docker Compose for local development.

**Deliverable:** all five applications start and their health endpoints
respond.

### Phase 3 -- Auth Service

-   Create User, Role and Permission models.
-   Add migrations and seed initial roles.
-   Implement password hashing and login.
-   Implement JWT access and refresh-token handling.
-   Add authentication and authorization middleware.
-   Add account activation and password-reset flows.
-   Test role and permission restrictions.

**Deliverable:** working authentication and role-aware access.

### Phase 4 -- Employee Service

-   Create Employee, Department, Team and Designation models.
-   Add associations and migrations.
-   Implement CRUD APIs.
-   Add search, filters and pagination.
-   Implement team and reviewer assignments.
-   Add authorization and audit requirements for organization changes.

**Deliverable:** working employee and organization APIs.

### Phase 5 -- API Gateway

-   Configure routes to each service.
-   Forward authorization context safely.
-   Add request IDs, logging and timeouts.
-   Configure rate limiting and CORS.
-   Normalize gateway errors.
-   Test frontend access through the gateway.

**Deliverable:** one API base URL for the frontend.

### Phase 6 -- Evaluation Configuration

-   Create templates and template versions.
-   Create KPI and behavioural criteria.
-   Validate category weight totals.
-   Configure rating descriptions and grade bands.
-   Prevent unsafe changes to templates already used by evaluations.

**Deliverable:** HR can configure approved evaluation templates.

### Phase 7 -- Evaluation Cycles and Assignments

-   Create and manage evaluation cycles and deadlines.
-   Identify eligible employees.
-   Assign Team Lead, Manager and HR reviewers.
-   Prevent duplicate assignments for the same employee and cycle.
-   Snapshot reviewer chain and template configuration.
-   Track pending and overdue assignments.

**Deliverable:** employees are correctly assigned to evaluation cycles.

### Phase 8 -- Team Lead Evaluation

-   Retrieve assigned employees.
-   Load the applicable template.
-   Save drafts, ratings and factor comments.
-   Validate required ratings.
-   Submit evaluation to Manager.
-   Enforce authorization and deadline policies.

**Deliverable:** Team Leads can complete and submit evaluations.

### Phase 9 -- Performance Calculation Engine

-   Implement weighted criterion calculations.
-   Calculate KPI and behavioural scores.
-   Calculate overall score using the approved split.
-   Map scores to approved grade bands.
-   Validate missing and not-applicable criteria.
-   Store results and calculation version.
-   Unit-test normal and edge cases.

**Deliverable:** accurate and repeatable performance scores.

### Phase 10 -- Manager Review

-   Display evaluations assigned to the Manager.
-   Show Team Lead ratings, comments and scores.
-   Allow approval or revision request with feedback.
-   Record reviewer identity, decision and timestamp.
-   Return revisions to Team Lead.
-   Preserve review history.

**Deliverable:** Manager verification and revision workflow.

### Phase 11 -- HR Review and Finalization

-   Display evaluations forwarded by Manager.
-   Allow HR approval or revision request.
-   Route HR revisions to Team Lead.
-   Require revised evaluations to pass Manager review again.
-   Finalize approved evaluations and lock results.
-   Make completed evaluations available to employees.

**Deliverable:** complete TL → Manager → HR workflow.

### Phase 12 -- Notifications and Reports

-   Notify users about assignments and submissions.
-   Notify Team Leads about revisions.
-   Notify HR when evaluations reach HR review.
-   Notify employees when evaluations are finalized.
-   Schedule deadline reminders.
-   Generate PDF and Excel reports.
-   Enforce report access permissions.

**Deliverable:** notification and reporting features.

### Phase 13 -- Testing and Production Readiness

-   Unit-test business rules and calculations.
-   Integration-test services with their databases.
-   API-test authentication, authorization and validation.
-   Test the complete workflow, including both revision paths.
-   Test service failures and timeouts.
-   Review privacy, audit and security controls.
-   Configure production secrets, backups and monitoring.
-   Test database restore and recovery.

**Deliverable:** tested and deployable backend.

## 10. Security and Data Integrity

-   Hash passwords with bcrypt; never store plaintext passwords.
-   Use short-lived access tokens and a secure refresh-token strategy.
-   Validate token and account status.
-   Enforce role permissions and assignment-level access.
-   Validate request bodies, query parameters and path parameters.
-   Never trust client-supplied employee IDs, reviewer IDs, roles or
    scores without authorization checks.
-   Use Sequelize transactions for multi-record operations within a
    service.
-   Add database constraints, indexes and unique constraints.
-   Keep secrets in environment variables or a secrets manager.
-   Rate-limit sensitive authentication endpoints.
-   Do not log passwords, tokens or sensitive employee information.
-   Keep audit records for important actions.
-   Restrict access to employee evaluation data.
-   Keep completed evaluations immutable except through a formal
    authorized reopening process.

## 11. Testing Strategy

### Unit tests

-   Weighted score calculation.
-   Grade assignment.
-   Required-rating validation.
-   Permission checks.
-   Allowed workflow transitions.

### Integration tests

-   User creation and login.
-   Employee creation and updates.
-   Evaluation and rating persistence.
-   Review and revision persistence.
-   Notification creation.

### End-to-end workflow tests

1.  Team Lead submits → Manager approves → HR approves → Completed.
2.  Manager requests revision → Team Lead resubmits → Manager approves →
    HR approves.
3.  HR requests revision → Team Lead resubmits → Manager reviews again →
    HR approves.
4.  A Manager attempts to access another Manager's evaluation.
5.  An employee attempts to access another employee's evaluation.
6.  A completed evaluation receives an attempted rating update.
7.  A downstream service is unavailable during a request.

## 12. Release Plan

### Release 1 -- Core MVP

-   API Gateway.
-   Auth Service.
-   Employee Service.
-   Evaluation Service.
-   Templates, cycles and assignments.
-   Team Lead evaluation.
-   Score calculation.
-   Manager and HR review.
-   Revision workflow.
-   Final results and employee history.

### Release 2 -- Operational features

-   Notification and Report Service.
-   Email notifications and reminders.
-   PDF and Excel exports.
-   Dashboards and analytics.
-   Expanded audit reporting.

### Release 3 -- Advanced features

Only if required: - Appraisal recommendations. - Promotion or salary
recommendations. - Employee development plans. - Skill tracking. -
External project or HR system integrations.

## 13. Development Completion Checklist

-   [ ] Approve requirements, roles, criteria and workflow.
-   [ ] Finalize service boundaries and API contracts.
-   [ ] Design database schemas and relationships.
-   [ ] Initialize the repository and five applications.
-   [ ] Connect each service to its own MySQL database.
-   [ ] Implement and test Auth Service.
-   [ ] Implement and test Employee Service.
-   [ ] Implement and test API Gateway.
-   [ ] Implement evaluation templates and criteria.
-   [ ] Implement cycles and assignments.
-   [ ] Implement Team Lead evaluation.
-   [ ] Implement and test score calculation.
-   [ ] Implement Manager review and revision.
-   [ ] Implement HR review and finalization.
-   [ ] Implement notifications and reports.
-   [ ] Complete security, integration and end-to-end tests.
-   [ ] Prepare deployment, monitoring and backups.

## 14. Decisions Requiring Company Approval

1.  Evaluation frequency: monthly, quarterly, half-yearly or annually.
2.  Final KPI and behavioural criteria and their weightages.
3.  Overall KPI/behavioural score split.
4.  Rating descriptions and grade boundaries.
5.  Whether employees can add acknowledgement comments.
6.  Who can reopen a completed evaluation and under what conditions.
7.  Rules for employees who join, leave or change teams during a cycle.
8.  Rules for missing, not-applicable or late ratings.
9.  Who can view comments and historical evaluations.
10. Whether notifications are email-only, in-app or both.

## 15. Recommended First Milestone

Initialize the API Gateway and four Express services, connect each
service to its own MySQL database through Sequelize, and verify that all
applications start successfully. Begin business features only after this
foundation is working.

Build the services in sequence rather than implementing all modules at
once. Keep the Evaluation Service responsible for the evaluation
lifecycle and calculation rules, and record Manager and HR decisions as
verification actions rather than edits to Team Lead ratings.
