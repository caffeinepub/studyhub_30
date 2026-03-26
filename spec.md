# StudyHub - Student Learning Platform

## Current State
New project. No existing code.

## Requested Changes (Diff)

### Add
- Authentication system (login/signup with email + password)
- User profile setup page (full name, year, semester selection after first login)
- Dashboard with personalized welcome and subject listing based on year/semester
- Lecture materials section per subject (PDFs, notes, question papers, assignments)
- File upload (admin) and download/view (student) functionality via blob storage
- Search functionality across subjects and documents
- Filter by subject or document type
- Admin panel for uploading and managing materials
- Dark mode support
- Mobile-first responsive UI

### Modify
- N/A (new project)

### Remove
- N/A (new project)

## Implementation Plan

### Backend (Motoko)
- User profiles: store name, year (1-4), semester (1-8), role (student/admin)
- Subjects: list of subjects per year/semester combination
- Materials: metadata records linking to blob-storage files (title, type enum: notes/documents/papers/assignments, subject, year, semester, upload date)
- APIs:
  - saveUserProfile(name, year, semester)
  - getUserProfile()
  - getSubjects(year, semester)
  - getMaterials(subjectId, materialType?)
  - addMaterial(metadata) -- admin only
  - deleteMaterial(id) -- admin only
  - searchMaterials(query)
  - addSubject / deleteSubject -- admin only

### Frontend (React)
- Mobile-first layout (max-width ~430px centered, full height)
- Pages: Login/Signup, UserSetup, Dashboard, SubjectDetail, AdminPanel
- Auth gate: redirect unauthenticated users to Login
- Setup gate: redirect users without profile to UserSetup
- Dashboard: greeting, year/sem display, subject cards with icon
- SubjectDetail: tabbed view (Notes, Documents, Papers, Assignments), file list with download
- AdminPanel: upload form, subject manager, material list with delete
- Search bar on Dashboard filtering subjects, global search page for documents
- Dark mode toggle persisted in localStorage
