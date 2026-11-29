# FieldOps – Research and AI Usage Note

## 1. Research Note

### Problem Understanding

Field service technicians often work at substations and other utility locations where internet connectivity may be unreliable. They still need to access work orders, complete inspection checklists, capture photographs, and preserve their work without losing data.

The main design challenge was to make the technician workflow usable offline while allowing supervisors to review submitted work through a central dashboard.

### Research and Sources Studied

I studied the following technical documentation while designing and implementing the application.

**1. MDN – Service Workers API**

- Studied service worker registration, installation, activation, caching, and request interception.
- Helped guide the implementation of an offline application shell and static asset caching.

Source: https://developer.mozilla.org/en-US/docs/Web/API/Service_Worker_API/Using_Service_Workers

**2. MDN – Offline and Background Operation**

- Studied how Progressive Web Apps can continue providing functionality during intermittent network connectivity.
- Helped understand the separation between application UI and service worker responsibilities.

Source: https://developer.mozilla.org/en-US/docs/Web/Progressive_web_apps/Guides/Offline_and_background_operation

**3. MDN – IndexedDB**

- Studied persistent browser-side storage for structured data and files.
- Helped guide the decision to store inspection drafts, photos, and pending operations locally.

Source: https://developer.mozilla.org/en-US/docs/Web/API/IndexedDB_API/Using_IndexedDB

**4. Dexie.js Documentation**

- Studied how Dexie simplifies IndexedDB operations, queries, and transactions.
- Helped with the local database structure and offline data management.

Source: https://dexie.org/docs/

### Design Decisions and Reasoning

**1. React and Spring Boot**

I selected React for the technician and supervisor interfaces and Spring Boot for the REST backend.

This separates the frontend from backend business logic and provides a clear API-based architecture.

**2. IndexedDB with Dexie**

Inspection drafts, locally captured photos, synchronization queue entries, and cached supervisor inspection data are stored using IndexedDB through Dexie.

This allows technicians to preserve their work locally instead of depending on continuous connectivity.

**3. Service Worker and PWA**

I implemented a service worker that caches the application shell and generated static assets. This allows the frontend to load when the network is unavailable.

API requests are excluded from static asset caching to avoid treating backend responses as application files.

**4. Offline Synchronization**

I implemented a local synchronization queue for pending inspection operations and photos. When connectivity returns, the synchronization manager attempts to send pending data to the backend.

This separates the technician's ability to save work from the availability of the central backend.

**5. Backend and Database**

Spring Boot with Spring Data JPA and MySQL provides centralized storage for users, work orders, inspections, and photo metadata.

Uploaded photo files are stored in the backend's local filesystem, while their associated metadata is maintained in MySQL.

### Key Backend Design Decisions

**1. Stateless JWT Authentication**

I chose JWT-based stateless authentication using Spring Security.

Since the frontend and backend are separate applications, the frontend sends a JWT with each protected API request. The backend validates the token without maintaining server-side HTTP sessions.

**Reasoning:**

- Avoids maintaining server-side session state.
- Provides a straightforward authentication mechanism for REST APIs.
- Keeps authentication independent of the frontend implementation.

**2. Role-Based Authorization**

I implemented two roles:

- `TECHNICIAN`
- `SUPERVISOR`

Using Spring Security method-level authorization with `@PreAuthorize`, I restricted supervisor-specific operations such as work-order creation, inspection review, and inspection photo access.

**Reasoning:**

Authentication identifies who the user is, while authorization determines what the user is allowed to do.

Different users have different responsibilities, so role-based authorization helps enforce the separation between technician and supervisor operations at the backend level.

**3. Monolithic Architecture Instead of Microservices**

I chose a layered monolithic architecture using Spring Boot rather than splitting the backend into multiple microservices.

The application follows a:

`Controller → Service → Repository`

structure, with authentication, work orders, inspections, and photos organized within one backend application.

**Reasoning:**

The project has a relatively limited domain and a small number of user roles. Microservices would introduce additional complexity, including inter-service communication, service discovery, distributed deployment, and data consistency challenges.

A monolithic architecture was sufficient for the assignment, easier to develop and debug, and allowed me to focus on completing the required workflows while maintaining separation of responsibilities through layers.

### Trade-offs and Limitations

- Local browser storage can be cleared or become unavailable, so it is not a replacement for server-side persistence.
- The current synchronization implementation is designed for the assignment workflow and does not implement a complete distributed conflict-resolution system.
- Uploaded photographs use local filesystem storage rather than cloud object storage.
- The current authorization model does not implement full technician-to-work-order ownership enforcement.
- The application is an assignment implementation and has not been hardened for production deployment.

---

## 2. AI Usage Note

AI tools, primarily ChatGPT, were used as development assistants during the development of FieldOps.

### Where AI Was Used

**1. Frontend Development**

I used AI assistance to create and structure React frontend components, develop the technician and supervisor dashboards, implement UI layouts, and improve CSS styling.

**2. PWA Implementation**

AI helped me understand service worker caching, offline application behavior, and frontend asset caching.

**3. Debugging and Troubleshooting**

I used AI assistance to troubleshoot frontend issues, API integration problems, CORS configuration, authentication-related frontend issues, and offline behavior.

**4. Documentation**

AI assisted in organizing the README, preparing project documentation, and explaining technical concepts during development.

### My Contribution

The backend was designed and implemented by me.

I worked on:

- Spring Boot application structure.
- REST API development.
- Entity relationships and database design.
- Repository and service-layer implementation.
- MySQL integration using Spring Data JPA.
- JWT authentication using Spring Security.
- Role-based authorization.
- Photo upload and retrieval APIs.
- Frontend-backend API integration.

The frontend was developed with AI assistance. I reviewed the generated code, integrated it with my backend APIs, addressed integration issues, and tested the actual application workflows.

### How I Verified AI-Assisted Work

I did not rely solely on AI-generated code or explanations. I reviewed the implementation and verified the application by running it and testing actual workflows.

Testing included:

- Technician and supervisor authentication.
- Role-based access restrictions on protected APIs.
- Work-order creation through the supervisor dashboard.
- Visibility of newly created work orders to technicians.
- Saving and retrieving inspection drafts.
- Inspection checklist completion and submission.
- Inspection photo uploads and viewing.
- Offline application loading.
- Local data persistence.
- Synchronization after network connectivity was restored.
- Supervisor inspection review and approval/rejection workflows.

### An Example of Independent Technical Judgment

One important architectural decision I made was to keep the backend as a layered monolithic application instead of introducing microservices.

Although microservices could have been considered, they would have introduced unnecessary infrastructure and communication complexity for the scope of this assignment.

I decided that a single Spring Boot application with clearly separated Controller, Service, and Repository layers was more appropriate.

This allowed me to keep the backend manageable, simplify debugging and integration, and focus on implementing the actual assignment requirements.

### Conclusion

AI was used as a development assistant, particularly for frontend development, troubleshooting, and documentation.

The backend implementation, architectural decisions, frontend-backend integration, and final application verification were my responsibility. AI-generated suggestions were reviewed and tested before being incorporated into the project.
