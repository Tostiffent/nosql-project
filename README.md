# Faculty–Student Management Portal
## Powered by Neo4j Graph Database

A modern, full-featured management portal for educational institutions with role-based authentication, real-time analytics, attendance tracking, and announcements system.

---

## 🚀 Features

### **For Students**
- 📊 **Interactive Dashboard** - View enrollment stats, attendance overview, and recent announcements
- 📈 **Attendance Analytics** - Track attendance with visual charts and subject-wise breakdown
- 📚 **My Subjects** - View all enrolled subjects with attendance percentages
- 🔔 **Announcements** - Stay updated with faculty announcements organized by subject

### **For Faculty**
- 📊 **Comprehensive Dashboard** - Overview of subjects, enrolled students, and announcements
- 📚 **Subject Management** - View subjects with enrolled student lists and attendance data
- 👥 **Student Management** - Enrol students to subjects with easy-to-use interface
- ✅ **Attendance Marking** - Mark student attendance (Present/Absent) with one click
- 📢 **Post Announcements** - Broadcast messages to students enrolled in specific subjects
- 📈 **Analytics** - View student enrollment and average attendance analytics with charts

### **General Features**
- 🔐 **Role-Based Authentication** - Separate login flows for students and faculty
- 🎨 **Modern UI** - Beautiful gradient design with sidebar navigation
- 📱 **Responsive Design** - Works on desktop, tablet, and mobile devices
- 🌐 **Graph Database** - Neo4j powers complex relationship queries efficiently
- 📊 **Interactive Charts** - Recharts library for attendance visualization

---

## 🛠 Tech Stack

### **Backend**
- **Node.js** + **Express.js** - REST API server
- **Neo4j** (AuraDB) - Graph database for managing entities and relationships
- **neo4j-driver** - Official Neo4j driver for Node.js

### **Frontend**
- **React** + **TypeScript** - Modern component-based UI
- **Vite** - Fast build tool and dev server
- **Recharts** - Interactive chart library for data visualization
- **Lucide React** - Beautiful icon library
- **CSS3** - Custom styled components with gradients and animations

---

## 📦 Installation & Setup

### **Prerequisites**
- Node.js (v18 or higher)
- npm or yarn
- Neo4j AuraDB instance (or local Neo4j installation)

### **1. Clone the Repository**
```bash
git clone <repository-url>
cd nosql
```

### **2. Backend Setup**
```bash
cd backend
npm install
```

Create a `.env` file in the `backend/` directory:
```env
NEO4J_URI=neo4j+s://your-instance.databases.neo4j.io
NEO4J_USER=neo4j
NEO4J_PASSWORD=your-password
PORT=5000
```

### **3. Seed the Database**
Run the Cypher script to populate Neo4j with sample data:
```bash
# Open Neo4j Browser and execute the neo4j_seed.cql file
# OR use the command line:
cypher-shell -u neo4j -p your-password -f neo4j_seed.cql
```

### **4. Frontend Setup**
```bash
cd ../frontend
npm install
```

Update the API base URL in `src/api.ts` if needed (default: `http://localhost:5000/api`).

---

## 🚀 Running the Application

### **Start Backend Server**
```bash
cd backend
node src/server.js
```
Server will run on `http://localhost:5000`

### **Start Frontend Dev Server**
```bash
cd frontend
npm run dev
```
Frontend will run on `http://localhost:5173`

---

## 🎯 Usage Guide

### **1. Login**
- Open `http://localhost:5173` in your browser
- Select your role: **Student** or **Faculty**
- Choose an account from the dropdown
- Click **Login**

### **2. Student Dashboard**
- **Dashboard** - View stats, attendance charts, and recent announcements
- **My Attendance** - Track attendance with bar charts and percentage breakdown
- **My Subjects** - Browse enrolled subjects
- **Announcements** - Read all announcements from faculty

### **3. Faculty Dashboard**
- **Dashboard** - View teaching stats and subject overview
- **My Subjects** - See enrolled students with attendance for each subject
- **Students** - Enrol new students to subjects
- **Mark Attendance** - Mark students as Present/Absent for each subject
- **Post Announcement** - Broadcast messages to students
- **Analytics** - View enrollment and attendance trends with charts

---

## 🗂 Project Structure

```
nosql/
├── backend/
│   ├── src/
│   │   ├── config/
│   │   │   └── neo4j.js          # Neo4j connection config
│   │   ├── routes/
│   │   │   ├── students.js       # Student API routes
│   │   │   ├── faculty.js        # Faculty API routes
│   │   │   └── graph.js          # Graph query routes
│   │   └── server.js             # Express server setup
│   ├── neo4j_seed.cql            # Database seed script
│   └── package.json
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── Login.tsx         # Login page with role selection
│   │   │   ├── Sidebar.tsx       # Navigation sidebar
│   │   │   ├── StudentPortal.tsx # Student views (dashboard, attendance, etc.)
│   │   │   └── FacultyPortal.tsx # Faculty views (management, analytics, etc.)
│   │   ├── contexts/
│   │   │   └── AuthContext.tsx   # Authentication state management
│   │   ├── api.ts                # API client with fetch functions
│   │   ├── App.tsx               # Main app component
│   │   ├── styles.css            # Custom CSS styles
│   │   └── main.tsx              # React entry point
│   ├── index.html
│   └── package.json
│
└── README.md
```

---

## 🔗 Neo4j Data Model

### **Nodes**
- `Student` - Properties: `studentId`, `name`, `usn`, `semester`, `email`
- `Faculty` - Properties: `facultyId`, `name`, `department`
- `Subject` - Properties: `subjectId`, `name`, `semester`
- `Announcement` - Properties: `message`, `timestamp`
- `Attendance` - Properties: `present`, `total`

### **Relationships**
- `(Faculty)-[:TEACHES]->(Subject)`
- `(Student)-[:ENROLLED_IN]->(Subject)`
- `(Faculty)-[:POSTED]->(Announcement)<-[:HAS_ANNOUNCEMENT]-(Subject)`
- `(Student)-[:HAS_ATTENDANCE]->(Attendance)-[:FOR_SUBJECT]->(Subject)`

---

## 📡 API Endpoints

### **Students**
- `GET /api/students` - Get all students
- `GET /api/students/:id` - Get student by ID
- `GET /api/students/:id/dashboard` - Get student dashboard data (subjects, announcements, attendance)

### **Faculty**
- `GET /api/faculty` - Get all faculty
- `GET /api/faculty/:id` - Get faculty by ID
- `GET /api/faculty/:id/dashboard` - Get faculty dashboard data (subjects, students, announcements)
- `POST /api/faculty/:id/announcements` - Post announcement to subject
- `POST /api/faculty/:id/enrol` - Enrol student to subject
- `POST /api/faculty/:id/attendance` - Mark student attendance

### **Graph Queries**
- `GET /api/graph/subjects/:id/students` - Get students enrolled in a subject
- `GET /api/graph/faculty/:id/subjects` - Get subjects taught by faculty

---

## 🎨 UI Highlights

### **Design System**
- **Color Palette**: Beautiful gradients (blue, purple, green, pink)
- **Typography**: System fonts with proper hierarchy
- **Spacing**: Consistent padding and margins
- **Shadows**: Subtle shadows for depth
- **Animations**: Smooth transitions and hover effects

### **Components**
- **Stat Cards** - Display key metrics with gradient icons
- **Chart Cards** - Bar charts and pie charts for data visualization
- **Attendance Bars** - Visual progress bars showing attendance percentage
- **Subject Cards** - Organized display of subjects with metadata
- **Announcement Cards** - Timeline-style announcement display
- **Forms** - Clean input fields with proper validation feedback

---

## 🐛 Troubleshooting

### **Backend Issues**
- **Connection Error**: Check Neo4j credentials in `.env` file
- **500 Server Error**: Check server logs for Neo4j query errors
- **CORS Error**: Ensure frontend URL is allowed in CORS config

### **Frontend Issues**
- **White Screen**: Check browser console for errors
- **API Errors**: Verify backend server is running on correct port
- **Charts Not Rendering**: Ensure `recharts` is installed correctly

### **Database Issues**
- **No Data**: Run the `neo4j_seed.cql` script to populate database
- **Query Slow**: Check Neo4j indexes and connection pooling settings

---

## 🔒 Security Note

This is a **demo application** for educational purposes. For production use:
- Implement proper authentication (JWT, OAuth, etc.)
- Add password hashing and encryption
- Validate all inputs on both client and server
- Use environment variables for sensitive data
- Implement rate limiting and security headers
- Add proper error handling and logging

---

## 📝 Sample Accounts

### **Students**
- Arjun (STU001) - 1MS21IS001 - Semester 3
- Diya (STU002) - 1MS21IS002 - Semester 3
- Karan (STU003) - 1MS21IS003 - Semester 3
- Meera (STU004) - 1MS21IS004 - Semester 5
- Rohan (STU005) - 1MS21IS005 - Semester 5

### **Faculty**
- Dr. Sharma (FAC001) - Computer Science
- Prof. Rao (FAC002) - Mathematics

### **Subjects**
- Data Structures (SUBJ001) - Semester 3
- Algorithms (SUBJ002) - Semester 5
- Database Systems (SUBJ003) - Semester 5

---

## 🚀 Future Enhancements

- [ ] Real-time notifications with WebSockets
- [ ] Export attendance reports to PDF/Excel
- [ ] Email notifications for announcements
- [ ] Student performance tracking with grades
- [ ] Faculty schedule management
- [ ] Mobile app with React Native
- [ ] Dark mode toggle
- [ ] Multi-language support

---

## 📄 License

This project is for educational purposes. Feel free to use and modify as needed.

---

## 👨‍💻 Author

Developed as a demonstration of Neo4j graph database capabilities in an educational management system.

**Tech Stack**: React + TypeScript + Node.js + Express + Neo4j + Recharts

---

## 🙏 Acknowledgments

- Neo4j for powerful graph database technology
- Recharts for beautiful chart components
- Lucide React for crisp icons
- React community for excellent ecosystem
