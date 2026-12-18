# StudyFlow – Student Study Planner

StudyFlow is a clean, responsive web application designed to help students organize their academic tasks, manage subjects, and apply effective study techniques.

## Features

- **Dashboard (`index.html`)**: Overview of the study planner with quick navigation to tasks, subjects, and study tips.
- **Task Manager (`tasks.html`)**: Add, filter, complete, and delete study tasks with subject tags, due dates, and priority levels, persisted in `localStorage`.
- **Subjects (`subjects.html`)**: Browse and manage academic subjects and course details.
- **Study Tips (`study-tips.html`)**: Practical study strategies illustrated with custom SVG graphics (Pomodoro Technique, Active Recall, Spaced Repetition, and Time Blocking).
- **About (`about.html`)**: Information about the StudyFlow planner and its goals.
- **Responsive Design**: Adapts cleanly across desktop, tablet, and mobile viewports.

## Technologies Used

- **HTML5**: Semantic page structure across all views.
- **CSS3**: Custom responsive styling and layout (`css/style.css`).
- **JavaScript (ES6+)**: Interactive task management, DOM manipulation, and `localStorage` persistence (`js/script.js`).
- **SVG Assets**: Lightweight vector illustrations in `images/`.

## Setup Instructions

1. **Clone the repository**
   ```bash
   git clone https://github.com/<your-username>/studyflow-student-planner.git
   cd studyflow-student-planner
   ```

2. **Open locally**
   - Open `index.html` directly in your web browser, or
   - Serve the folder using any static HTTP server (e.g. VS Code Live Server or `npx serve`).

## License

This project is open source and available for educational and personal use.
