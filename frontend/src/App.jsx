import { useState, useEffect } from "react";
import API from "./api/axios";
import Login from "./pages/Login";
import "./components/Dashboard.css";
import { Routes, Route } from "react-router-dom";
import StudentDetails from "./pages/StudentDetails";

function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(!!localStorage.getItem("token"));

  const [students, setStudents] = useState([]);
  const [editingId, setEditingId] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [search, setSearch] = useState("");
  const [department, setDepartment] = useState("All");

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    age: "",
    department: "IT",
    rollNumber: "",
  });

  const studentsPerPage = 5;

  // Fetch students
  const fetchStudents = async () => {
    try {
      const response = await API.get("/students");
      setStudents(response.data.data);
    } catch (error) {
      console.log("Fetch error:", error);
    }
  };

  useEffect(() => {
    if (isLoggedIn) {
      fetchStudents();
    }
  }, [isLoggedIn]);

  // Form input
  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData({
      ...formData,
      [name]: value,
    });
  };
   

const validateForm = () => {
    if (!formData.name.trim()) {
        alert("Please enter student name.");
        return false;
    }

    if (!/^[a-zA-Z\s]+$/.test(formData.name.trim())) {
        alert("Name should contain only letters.");
        return false;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
        alert("Please enter a valid email address.");
        return false;
    }

    if (Number(formData.age) < 16) {
        alert("Student age must be at least 16.");
        return false;
    }

    if (!formData.rollNumber.trim()) {
        alert("Please enter roll number.");
        return false;
    }

    return true;
};


  // Add or update student
  const handleSubmit = async (e) => {
    e.preventDefault();
     if (!validateForm()) {
    return;
}
    try {
      const studentData = {
        ...formData,
        age: Number(formData.age),
      };

      if (editingId) {
        await API.put(`/students/${editingId}`, studentData);
        alert("Student updated successfully!");
      } else {
        await API.post("/students", studentData);
        alert("Student added successfully!");
      }

      resetForm();
      fetchStudents();
    } catch (error) {
      alert(error.response?.data?.message || "Something went wrong!");
    }
  };

  // Reset form
  const resetForm = () => {
    setFormData({
      name: "",
      email: "",
      age: "",
      department: "IT",
      rollNumber: "",
    });

    setEditingId(null);
  };

  // Edit student
  const handleEdit = (student) => {
    setFormData({
      name: student.name,
      email: student.email,
      age: student.age,
      department: student.department,
      rollNumber: student.rollNumber,
    });

    setEditingId(student._id);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // Delete student
  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this student?")) {
      return;
    }

    try {
      await API.delete(`/students/${id}`);
      fetchStudents();
      alert("Student deleted successfully!");
    } catch (error) {
      alert("Error deleting student");
    }
  };

  // Search and filter
  const filteredStudents = students.filter((student) => {
    const matchesSearch = student.name
      .toLowerCase()
      .includes(search.toLowerCase());

    const matchesDepartment =
      department === "All" || student.department === department;

    return matchesSearch && matchesDepartment;
  });

  // Pagination
  const totalPages = Math.ceil(filteredStudents.length / studentsPerPage);

  const startIndex = (currentPage - 1) * studentsPerPage;

  const currentStudents = filteredStudents.slice(
    startIndex,
    startIndex + studentsPerPage,
  );

  useEffect(() => {
    setCurrentPage(1);
  }, [search, department]);

  // Statistics
  const totalStudents = students.length;

  const totalIT = students.filter(
    (student) => student.department === "IT",
  ).length;

  const totalComputer = students.filter(
    (student) => student.department === "Computer",
  ).length;

  // Logout
  const handleLogout = () => {
    localStorage.removeItem("token");
    setIsLoggedIn(false);
    setStudents([]);
  };

  if (!isLoggedIn) {
    return <Login onLoginSuccess={() => setIsLoggedIn(true)} />;
  }

  return (
    <Routes>
      <Route
        path="/"
        element={
          <div className="dashboard">
            {/* Sidebar */}
            <aside className="sidebar">
              <h2>🎓 StudentMS</h2>

              <div className="sidebar-menu">
                <button className="active">Dashboard</button>

                <button
                  onClick={() =>
                    document
                      .getElementById("student-list")
                      ?.scrollIntoView({ behavior: "smooth" })
                  }
                >
                  Students
                </button>

                <button
                  onClick={() =>
                    document
                      .getElementById("add-student")
                      ?.scrollIntoView({ behavior: "smooth" })
                  }
                >
                  Add Student
                </button>

                <button onClick={handleLogout}>Logout</button>
              </div>
            </aside>

            {/* Main content */}
            <main className="dashboard-main">
              <header className="dashboard-header">
                <div>
                  <h1>Dashboard</h1>
                  <p>Welcome to Student Management System</p>
                </div>

                <button className="logout-button" onClick={handleLogout}>
                  Logout
                </button>
              </header>

              {/* Statistics */}
              <div className="stats-container">
                <div className="stat-card">
                  <h3>Total Students</h3>
                  <p>{totalStudents}</p>
                </div>

                <div className="stat-card">
                  <h3>IT Department</h3>
                  <p>{totalIT}</p>
                </div>

                <div className="stat-card">
                  <h3>Computer Department</h3>
                  <p>{totalComputer}</p>
                </div>
              </div>

              {/* Add / Edit Form */}
              <section className="dashboard-section" id="add-student">
                <h2>{editingId ? "Update Student" : "Add New Student"}</h2>

                <form className="student-form" onSubmit={handleSubmit}>
                  <input
                    type="text"
                    name="name"
                    placeholder="Student Name"
                    value={formData.name}
                    onChange={handleChange}
                    required
                  />

                  <input
                    type="email"
                    name="email"
                    placeholder="Student Email"
                    value={formData.email}
                    onChange={handleChange}
                    required
                  />

                  <input
                    type="number"
                    name="age"
                    placeholder="Student Age"
                    value={formData.age}
                    onChange={handleChange}
                    min="16"
                    required
                  />

                  <select
                    name="department"
                    value={formData.department}
                    onChange={handleChange}
                  >
                    <option value="IT">IT</option>
                    <option value="Computer">Computer</option>
                    <option value="Mechanical">Mechanical</option>
                    <option value="Civil">Civil</option>
                    <option value="ENTC">ENTC</option>
                  </select>

                  <input
                    type="text"
                    name="rollNumber"
                    placeholder="Roll Number"
                    value={formData.rollNumber}
                    onChange={handleChange}
                    required
                  />

                  <div>
                    <button type="submit" className="primary-button">
                      {editingId ? "Update Student" : "Add Student"}
                    </button>

                    {editingId && (
                      <button
                        type="button"
                        className="secondary-button"
                        onClick={resetForm}
                      >
                        Cancel
                      </button>
                    )}
                  </div>
                </form>
              </section>

              {/* Student List */}
              <section className="dashboard-section" id="student-list">
                <h2>Student Records</h2>

                <div className="search-controls">
                  <input
                    type="text"
                    placeholder="Search by student name..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                  />

                  <select
                    value={department}
                    onChange={(e) => setDepartment(e.target.value)}
                  >
                    <option value="All">All Departments</option>
                    <option value="IT">IT</option>
                    <option value="Computer">Computer</option>
                    <option value="Mechanical">Mechanical</option>
                    <option value="Civil">Civil</option>
                    <option value="ENTC">ENTC</option>
                  </select>
                </div>

                <p>Total matching students: {filteredStudents.length}</p>

                <div className="table-container">
                  <table className="student-table">
                    <thead>
                      <tr>
                        <th>Name</th>
                        <th>Email</th>
                        <th>Age</th>
                        <th>Department</th>
                        <th>Roll Number</th>
                        <th>Actions</th>
                      </tr>
                    </thead>

                    <tbody>
                      {currentStudents.length === 0 ? (
                        <tr>
                          <td colSpan="6">No students found.</td>
                        </tr>
                      ) : (
                        currentStudents.map((student) => (
                          <tr key={student._id}>
                            <td>{student.name}</td>
                            <td>{student.email}</td>
                            <td>{student.age}</td>
                            <td>{student.department}</td>
                            <td>{student.rollNumber}</td>

                            <td>
                              <button
                                className="edit-button"
                                onClick={() => handleEdit(student)}
                              >
                                Edit
                              </button>

                              <button
                                className="view-button"
                                onClick={() =>
                                  (window.location.href = `/student/${student._id}`)
                                }
                              >
                                View Details
                              </button>

                              <button
                                className="delete-button"
                                onClick={() => handleDelete(student._id)}
                              >
                                Delete
                              </button>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>

                {/* Pagination */}
                {totalPages > 0 && (
                  <div className="pagination">
                    <button
                      disabled={currentPage === 1}
                      onClick={() => setCurrentPage(currentPage - 1)}
                    >
                      Previous
                    </button>

                    <span>
                      Page {currentPage} of {totalPages}
                    </span>

                    <button
                      disabled={currentPage === totalPages}
                      onClick={() => setCurrentPage(currentPage + 1)}
                    >
                      Next
                    </button>
                  </div>
                )}
              </section>
            </main>
          </div>
        }
      />

      <Route path="/student/:id" element={<StudentDetails />} />

      <Route path="*" element={<h2>Page not found</h2>} />
    </Routes>
  );
}

export default App;
