import { useState } from "react";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import RegistrationForm from "../components/RegistrationForm";
import PatientsTable from "../components/PatientsTable";

export default function BookConsultation() {
  const [patients, setPatients] = useState([
    {name: "Riya Patel", gender: "Female", age: 28, city: "Ahmedabad", doctor: "Dr. Ananya Sharma", date: "2025-11-10"},
    {name: "Arjun Verma", gender: "Male", age: 34, city: "Delhi", doctor: "Dr. Rakesh Mehta", date: "2025-11-11"},
    {name: "Kavya Nair", gender: "Female", age: 26, city: "Kochi", doctor: "Dr. Priya Iyer", date: "2025-11-12"},
    {name: "Amit Singh", gender: "Male", age: 41, city: "Lucknow", doctor: "Dr. Amit Gupta", date: "2025-11-13"},
    {name: "Meera Joshi", gender: "Female", age: 37, city: "Pune", doctor: "Dr. Sneha Kapoor", date: "2025-11-14"},
    {name: "Rohit Deshmukh", gender: "Male", age: 32, city: "Mumbai", doctor: "Dr. Rajiv Nair", date: "2025-11-15"},
    {name: "Anita Das", gender: "Female", age: 29, city: "Kolkata", doctor: "Dr. Kiran Rao", date: "2025-11-16"},
  ]);

  const addPatient = (p) => setPatients([...patients, p]);

  return (
    <>
     <div style={{ backgroundColor: "#5a81aeff", minHeight: "100vh" }}>
      <Navbar />
      <RegistrationForm addPatient={addPatient} />
      <PatientsTable patients={patients} />
      <Footer />
      </div>
    </>
  );
}
