import { BrowserRouter, Route, Routes } from "react-router-dom";
import Home from "./pages/Home/Home";
import Test from "./pages/TestAndPackages/Test";
import Packs from "./pages/TestAndPackages/Packs";
import Doctors from "./pages/Doctors/Doctors";
import AboutUs from "./pages/AboutUs/AboutUs";
import NotFound from "./pages/NotFound";
import Dashboard from "./UserPages/Dashboard";
import Profile from "./UserPages/Profile";
import Orders from "./UserPages/Orders";
import Members from "./UserPages/Members";
import DownloadReports from "./UserPages/DownloadReports";
import Addrss from "./UserPages/Addrss";
import DashboardLayout from "./DashboardLayout";
import Address from "./UserPages/Addrss";
import Prescription from "./pages/UploadPrescription/Prescription";
import Login from "./pages/Login";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/tests" element={<Test />} />
        <Route path="/packages" element={<Packs />} />
        <Route path="/doctors" element={<Doctors />} />
        <Route path="/about-us" element={<AboutUs />} />
        <Route path="/upload-prescription" element={<Prescription />} />
        <Route path="/login" element={<Login />} />
        
        <Route element={<DashboardLayout />}>
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/profile" element={<Profile />} />
          <Route path="/orders" element={<Orders />} />
          <Route path="/members" element={<Members />} />
          <Route path="/address" element={<Address />} />
          <Route path="/reports" element={<DownloadReports />} />
        </Route>
        <Route path="*" element={<NotFound />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
