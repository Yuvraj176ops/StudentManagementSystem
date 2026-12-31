
import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import API from "../api/axios";
import "./StudentDetails.css";

function StudentDetails() {
    const { id } = useParams();
    const navigate = useNavigate();

    const [student, setStudent] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        const fetchStudent = async () => {
            try {
                const response = await API.get(`/students/${id}`);
                setStudent(response.data.data);
            } catch (error) {
                setError("Unable to fetch student details.");
            } finally {
                setLoading(false);
            }
        };

        fetchStudent();
    }, [id]);

    if (loading) return <h2>Loading student details...</h2>;

    if (error) return <h2>{error}</h2>;

    return (
        <div className="student-details">
            <button onClick={() => navigate("/")}>
                Back to Dashboard
            </button>

            <h1>Student Details</h1>

            <p><strong>Name:</strong> {student.name}</p>
            <p><strong>Email:</strong> {student.email}</p>
            <p><strong>Age:</strong> {student.age}</p>
            <p><strong>Department:</strong> {student.department}</p>
            <p><strong>Roll Number:</strong> {student.rollNumber}</p>
            <p>
                <strong>Registration Date:</strong>{" "}
                {new Date(student.createdAt).toLocaleDateString()}
            </p>
        </div>
    );
}

export default StudentDetails;
