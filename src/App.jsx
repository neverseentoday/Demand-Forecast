import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Layout from "./components/Layout/Layout";
import TrainPage from "./components/TrainModel/TrainModel";

// Step pages (create these one by one)
import StatusQuo  from "./components/Steps/StatusQuo";
import Regressor  from "./components/Steps/Regressor";
import Diagnosis  from "./components/Steps/Diagnosis";
import Adjustment from "./components/Steps/Adjustment";
import Summary    from "./components/Steps/Summary";

export default function App() {
  return (
    <Router>
      <Routes>
        <Route element={<Layout />}>
          <Route path="/"          element={<StatusQuo />}  />
          <Route path="/regressor" element={<Regressor />}  />
          <Route path="/diagnosis" element={<Diagnosis />}  />
          <Route path="/adjustment"element={<Adjustment />} />
          <Route path="/summary"   element={<Summary />}    />
          {/* <Route path="/train"     element={<TrainPage />}  /> */}
        </Route>
      </Routes>
    </Router>
  );
}
