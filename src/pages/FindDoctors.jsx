import Navbar from "../components/Navbar";
import DoctorCards from "../components/DoctorCards";
import Footer from "../components/Footer";

export default function FindDoctors() {
  return (
    <>
    <div style={{ backgroundColor: "#6990c1ff", minHeight: "100vh" }}>

      <Navbar />
      <DoctorCards />
      <Footer />
    </div>
    </>
  );
}
