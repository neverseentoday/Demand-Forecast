import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Layout from "./components/Layout/Layout";
import Dashboard from "./components/Dashboard/Dashboard";
import TrainPage from "./components/TrainModel/TrainModel";

export default function App() {
  return (
    <Router>
      <Routes>
        {/* Layout wraps sidebar and main content */}
        <Route element={<Layout />}>
          <Route path="/" element={<Dashboard />} />
          <Route path="/train" element={<TrainPage />} />
        </Route>
      </Routes>
    </Router>
  );
}