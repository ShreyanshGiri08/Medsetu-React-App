import "./style.css"; // Add this line at the top
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Home from "./pages/Home";
import BookConsultation from "./pages/BookConsultation";
import FindDoctors from "./pages/FindDoctors";

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/book-consultation" element={<BookConsultation />} />
        <Route path="/find-doctors" element={<FindDoctors />} />
      </Routes>
    </Router>
  );
}

export default App;
