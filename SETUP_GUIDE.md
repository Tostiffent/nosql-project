# 🚀 Quick Setup Guide

## What's New?

Your Faculty-Student Management System has been completely upgraded with:

✅ **Professional Portal UI** - Modern sidebar navigation with organized sections
✅ **Login System** - Role-based authentication for students and faculty  
✅ **Interactive Charts** - Attendance analytics with bar charts and pie charts
✅ **Practical Workflows** - Streamlined attendance marking, student enrollment, and announcements
✅ **Better Organization** - Separate views for Dashboard, Attendance, Subjects, Announcements, Analytics

---

## 📋 Installation Steps

### 1️⃣ Install Node.js (if not already installed)
```bash
# Check if Node.js is installed
node --version
npm --version

# If not installed, install Node.js 18 or higher
# Visit: https://nodejs.org/ or use your package manager
sudo apt update
sudo apt install nodejs npm
```

### 2️⃣ Install Backend Dependencies
```bash
cd /home/rayyaan/projects/nosql/backend
npm install
```

### 3️⃣ Install Frontend Dependencies
```bash
cd /home/rayyaan/projects/nosql/frontend
npm install
```
This will install:
- `recharts` - For interactive charts
- `lucide-react` - For beautiful icons
- All other existing dependencies

### 4️⃣ Start Backend Server
```bash
cd /home/rayyaan/projects/nosql/backend
node src/server.js
```
✅ Backend running at: **http://localhost:5000**

### 5️⃣ Start Frontend (in a new terminal)
```bash
cd /home/rayyaan/projects/nosql/frontend
npm run dev
```
✅ Frontend running at: **http://localhost:5173**

---

## 🎯 How to Use

### **Login Page**
1. Open http://localhost:5173
2. You'll see a beautiful login page with role selection
3. Click **Student** or **Faculty**
4. Select an account from the dropdown
5. Click **Login**

### **Student Portal**
Once logged in as a student, you'll see a **sidebar** with:
- 🏠 **Dashboard** - Stats, charts, recent announcements
- ✅ **My Attendance** - Track attendance with visual charts
- 📚 **My Subjects** - View enrolled subjects
- 🔔 **Announcements** - Read messages from faculty

### **Faculty Portal**
Once logged in as faculty, you'll see:
- 🏠 **Dashboard** - Overview of subjects and students
- 📚 **My Subjects** - View students enrolled in each subject
- 👥 **Students** - Enrol students to subjects
- ✅ **Mark Attendance** - One-click attendance marking (Present/Absent)
- 📢 **Post Announcement** - Send messages to students
- 📊 **Analytics** - View charts of enrollment and attendance trends

---

## 🎨 UI Features

### **Navigation**
- **Sidebar** on the left with your profile and menu items
- **Active highlighting** shows current section
- **Logout button** at the bottom

### **Dashboard Cards**
- Gradient stat cards showing key metrics
- Interactive charts with tooltips
- Clean, modern design with shadows and animations

### **Forms**
- Dropdown selectors for subjects and students
- Text areas for announcements
- One-click buttons for actions
- Real-time feedback on success/error

### **Attendance**
- Visual progress bars showing percentages
- Color-coded (green for good attendance)
- Bar charts comparing subjects
- Pie chart for overall attendance

---

## 📊 Sample Data

Your Neo4j database already has sample data:

**Students:**
- Arjun (STU001) - Semester 3
- Diya (STU002) - Semester 3
- Karan (STU003) - Semester 3
- Meera (STU004) - Semester 5
- Rohan (STU005) - Semester 5

**Faculty:**
- Dr. Sharma (FAC001) - Computer Science
- Prof. Rao (FAC002) - Mathematics

**Try these workflows:**
1. Login as **Dr. Sharma** (FAC001)
2. Go to **Students** → Enrol a student to a subject
3. Go to **Mark Attendance** → Mark Present/Absent
4. Go to **Post Announcement** → Send a message
5. Go to **Analytics** → View charts

6. Logout and login as **Arjun** (STU001)
7. Go to **Dashboard** → See attendance charts
8. Go to **My Attendance** → Track subject-wise attendance
9. Go to **Announcements** → Read faculty messages

---

## 🐛 Troubleshooting

### "npm: command not found"
```bash
sudo apt update
sudo apt install nodejs npm
```

### "Cannot connect to Neo4j"
Check your `backend/.env` file has correct credentials:
```env
NEO4J_URI=neo4j+s://your-instance.databases.neo4j.io
NEO4J_PASSWORD=your-password
```

### "Charts not showing"
Make sure you ran `npm install` in the frontend directory to install `recharts`.

### "White screen"
1. Check browser console (F12) for errors
2. Make sure backend is running on port 5000
3. Check that Neo4j database has data (run seed script)

---

## 🎉 What Changed?

### **Files Added:**
- `frontend/src/contexts/AuthContext.tsx` - Authentication state management
- `frontend/src/components/Login.tsx` - Login page with role selection
- `frontend/src/components/Sidebar.tsx` - Navigation sidebar
- `frontend/src/components/StudentPortal.tsx` - Student views with charts
- `frontend/src/components/FacultyPortal.tsx` - Faculty views with management tools

### **Files Updated:**
- `frontend/src/App.tsx` - Now uses auth context and portal layout
- `frontend/src/styles.css` - Complete redesign with modern portal styles
- `frontend/package.json` - Added recharts and lucide-react
- `README.md` - Updated documentation

### **Old Components (No Longer Used):**
- `frontend/src/components/StudentDashboard.tsx` - Replaced by StudentPortal
- `frontend/src/components/FacultyDashboard.tsx` - Replaced by FacultyPortal
- `frontend/src/components/GraphDemo.tsx` - No longer needed
- `frontend/src/components/RoleSelector.tsx` - Replaced by Login

You can safely delete the old components if you want to clean up.

---

## 🚀 Next Steps

1. **Install dependencies** (see step 2 & 3 above)
2. **Start both servers** (backend and frontend)
3. **Login and explore** the new portal
4. **Test workflows**:
   - Enrol students
   - Mark attendance
   - Post announcements
   - View charts and analytics

Enjoy your new professional portal! 🎉






