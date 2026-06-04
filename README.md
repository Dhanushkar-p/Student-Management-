# Admissions Portal (Django + Next.js)

A full-stack web application for managing student admission submissions. The system allows users to submit application forms with image and document uploads, while administrators can review submissions, edit details, delete records, update statuses, and monitor a status summary dashboard. 

## Project Scenario

This project simulates an online admission system for **Northbridge Academy**. It was developed as a full-stack application using Django REST Framework for the backend and Next.js with a shadcn-style UI for the frontend. 

## Features

- Submit applicant details through an online form. 
- Select grade level using a dropdown. 
- Enter applicant name using a text field. 
- Choose gender using radio buttons. 
- Select extracurricular activities using checkboxes. 
- Upload a profile image with preview before submission. 
- Upload supporting documents in PDF, DOC, or DOCX format. 
- View all submitted applications in a list. 
- Delete submissions. 
- Change application status to Processing, Accepted, or Rejected. 
- View summary cards showing the total number of submissions by status. 

## Technology Stack

| Layer | Technology |
|-------|------------|
| Frontend | Next.js |
| UI | shadcn-style components + Tailwind CSS |
| Backend | Django + Django REST Framework |
| Database | MySQL |
| File Handling | Django media storage |

## Project Structure

```bash
project-root/
├── README.md
├── backend/
│   ├── manage.py
│   ├── requirements.txt
│   ├── admissions_api/
│   │   ├── __init__.py
│   │   ├── asgi.py
│   │   ├── settings.py
│   │   ├── urls.py
│   │   └── wsgi.py
│   └── submissions/
│       ├── __init__.py
│       ├── admin.py
│       ├── apps.py
│       ├── models.py
│       ├── serializers.py
│       ├── urls.py
│       ├── views.py
│       └── migrations/
│           ├── __init__.py
│           └── 0001_initial.py
└── frontend/
    ├── package.json
    ├── package-lock.json
    ├── next.config.js
    ├── postcss.config.js
    ├── tailwind.config.js
    ├── tsconfig.json
    ├── next-env.d.ts
    └── src/
        ├── app/
        │   ├── globals.css
        │   ├── layout.tsx
        │   └── page.tsx
        ├── components/
        │   └── ui/
        └── lib/
```

## Backend Setup

### Requirements

- Python 3.12 or later
- MySQL 8 or later
- pip
- Virtual environment tool (`venv` recommended)

### Steps

1. Open a terminal and move to the project folder.
2. Create a virtual environment:

```bash
python -m venv venv
```

3. Activate the virtual environment:

**Windows**
```bash
venv\Scripts\activate
```

**macOS / Linux**
```bash
source venv/bin/activate
```

4. Install backend dependencies:

```bash
pip install -r backend/requirements.txt
```

5. Create a MySQL database for the project.
6. Create a `backend/.env` file from `backend/.env.example`.
7. Add your MySQL credentials to the `.env` file.
8. Apply migrations:

```bash
python backend/manage.py makemigrations
python backend/manage.py migrate
```

9. Start the Django development server:

```bash
python backend/manage.py runserver
```

The backend API will run at:

```bash
http://localhost:8000/api/
```

## Frontend Setup

### Requirements

- Node.js 18 or later
- npm

### Steps

1. Move to the frontend folder:

```bash
cd frontend
```

2. Install frontend dependencies:

```bash
npm install
```

3. Create a `.env.local` file inside `frontend/` and add:

```bash
NEXT_PUBLIC_API_BASE_URL=http://localhost:8000/api
```

4. Start the frontend development server:

```bash
npm run dev
```

The frontend will run at:

```bash
http://localhost:3000
```

## Running the Project

1. Start the Django backend first. 
2. Start the Next.js frontend. 
3. Open the frontend in the browser at `http://localhost:3000`. 
4. Submit and manage admissions through the dashboard. 

## API Endpoints

| Method | Endpoint | Purpose |
|--------|----------|---------|
| GET | `/api/submissions/` | Retrieve all submissions |
| POST | `/api/submissions/` | Create a new submission |
| PATCH | `/api/submissions/{id}/` | Update a submission or status |
| DELETE | `/api/submissions/{id}/` | Delete a submission |
| GET | `/api/submissions/summary/` | Get status summary counts |

## File Upload Notes

- Profile image upload accepts image files such as `.jpg` and `.png`. 
- Supporting document upload accepts `.pdf`, `.doc`, and `.docx` files. 
- Uploaded files are stored in the `backend/media/` directory. 

## GitHub Notes

Recommended files to include in the repository:

- `README.md`
- `backend/`
- `frontend/`
- `.gitignore`
- `.env.example` files without real credentials

Files and folders that should not be pushed:

- `node_modules/`
- `venv/`
- `__pycache__/`
- `.env`
- `.env.local`
- uploaded media files unless sample files are specifically required

## Troubleshooting

- If the backend does not connect, check MySQL database credentials and ensure the database exists. 
- If the frontend does not fetch data, verify that `NEXT_PUBLIC_API_BASE_URL` points to the Django server. 
- If Python 3.14 causes virtual environment issues such as `pyexpat` errors, use Python 3.12 and recreate the environment. 

## Author

Developed as a full-stack academic project using Django, Django REST Framework, Next.js, MySQL, and shadcn-style UI components.
