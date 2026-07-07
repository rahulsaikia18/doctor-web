import { BrowserRouter, Route, Routes, useLocation } from "react-router-dom";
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
import ContactUs from "./pages/ContactUs/ContactUs";
import Terms from "./pages/PrivacyAndTerms/Terms";
import Privacy from "./pages/PrivacyAndTerms/Privacy";
import DashboardLayout from "./DashboardLayout";
import Address from "./UserPages/Addrss";
import Prescription from "./pages/UploadPrescription/Prescription";
import AuthModal from "./components/AuthModal";
import FloatingSupport from "./components/FloatingSupport";
import ProtectedRoute from "./components/ProtectedRoute";
import Layout from "./admin/AdminComponent/Layout";
import AdminDashboard from "./admin/AdminPages/AdminDashboard";
import UserManagement from "./admin/AdminPages/UserManagement";
import DoctorManagement from "./admin/AdminPages/DoctorManagement";
import TestManagement from "./admin/AdminPages/TestManagement";
import PackageManagement from "./admin/AdminPages/PackageManagement";
import OrderManagement from "./admin/AdminPages/OrderManagement";
import PrescriptionManagement from "./admin/AdminPages/PrescriptionManagement";
import ReportManegement from "./admin/AdminPages/ReportManegement";
import StateAndCity from "./admin/AdminPages/StateAndCity";
import TimeManagement from "./admin/AdminPages/TimeManagement";
import BranchManagement from "./admin/AdminPages/BranchManagement";
import Notification from "./admin/AdminPages/Notification";
import AdminContentAbout from "./admin/AdminPages/AdminContentAbout";
import AdminContentTestimonials from "./admin/AdminPages/AdminContentTestimonials";
import CartPage from "./pages/Cart/CartPage";
import Branches from "./pages/LocationsAndBranches/Branches";
import PrescriptionModal from "./components/PrescriptionModal";
import CouponManagement from "./admin/AdminPages/CouponManagement";
import GlobalBannerModal from "./components/GlobalBannerModal";
import HomeCollections from "./admin/AdminPages/HomeCollection";
import PackageBooking from "./pages/booking/PackageBooking";
import BookingSuccess from "./pages/booking/BookingSuccess";
import PaymentSuccess from "./pages/booking/PaymentSuccess";
import Careers from "./pages/Careers/Careers";
import Blogs from "./pages/Blogs/Blogs";
import BlogDetails from "./pages/Blogs/BlogDetails";
import ManageJobs from "./admin/AdminPages/ManageJobs";
import JobApplications from "./admin/AdminPages/JobApplications";
import ManageBlogs from "./admin/AdminPages/ManageBlogs";
import AdminSettings from "./admin/AdminPages/AdminSettings";
import AdminProfile from "./admin/AdminPages/AdminProfile";
import OrganManagement from "./admin/AdminPages/OrganManagement";
import AdminContentHome from "./admin/AdminPages/AdminContentHome";
import TestDetails from "./pages/TestAndPackages/TestDetails";
import SeoTestInfo from "./pages/SeoTestInfo";
import PackageDetails from "./pages/TestAndPackages/PackageDetails";
import ScrollToTop from "./components/ScrollToTop";
import DiscountModal from "./components/DiscountModal";
import FeedbackForm from "./pages/Feedback/FeedbackForm";

function AppContent() {
  const location = useLocation();
  const isAdminRoute = location.pathname.startsWith('/admin');

  return (
    <>
      <ScrollToTop />
      {/* <GlobalBannerModal/> */}
      <DiscountModal />
      <AuthModal />
      {!isAdminRoute && <FloatingSupport />}
      <PrescriptionModal />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/tests" element={<Test />} />
        <Route path="/packages" element={<Packs />} />
        <Route path="/doctors" element={<Doctors />} />
        <Route path="/about-us" element={<AboutUs />} />
        <Route path="/cart" element={<CartPage />} />
        <Route path="/contact-us" element={<ContactUs />} />
        <Route path="/terms-of-use" element={<Terms />} />
        <Route path="/privacy-policy" element={<Privacy />} />
        <Route path="/branches" element={<Branches />} />
        <Route path="/leave-feedback" element={<FeedbackForm />} />
        <Route path="/careers" element={<Careers />} />
        <Route path="/blogs" element={<Blogs />} />
        <Route path="/blog/:id" element={<BlogDetails />} />

        <Route path="/package/:packageId/book" element={<PackageBooking />} />
        <Route path="/booking-success" element={<BookingSuccess />} />
        <Route path="/payment-success" element={<PaymentSuccess />} />
        <Route path="/tests/:id" element={<TestDetails />} />
        <Route path="/health-info/:testName" element={<SeoTestInfo />} />
        <Route path="/package/:id" element={<PackageDetails />} />

        <Route element={<ProtectedRoute><DashboardLayout /></ProtectedRoute>}>
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/profile" element={<Profile />} />
          <Route path="/orders" element={<Orders />} />
          <Route path="/members" element={<Members />} />
          <Route path="/address" element={<Address />} />
          <Route path="/reports" element={<DownloadReports />} />
        </Route>

        {/* Admin Dashboard Routes */}
        <Route element={<Layout />}>
          <Route path="/admin/dashboard" element={<AdminDashboard />} />
          <Route path="/admin/users" element={<UserManagement />} />
          <Route path="/admin/doctors" element={<DoctorManagement />} />
          <Route path="/admin/tests" element={<TestManagement />} />
          <Route path="/admin/packages" element={<PackageManagement />} />
          <Route path="/admin/orders" element={<OrderManagement />} />
          <Route path="/admin/prescriptions" element={<PrescriptionManagement />} />
          <Route path="/admin/reports" element={<ReportManegement />} />
          <Route path="/admin/states" element={<StateAndCity />} />
          <Route path="/admin/timeslots" element={<TimeManagement />} />
          <Route path="/admin/home-collections" element={<HomeCollections />} />
          <Route path="/admin/branches" element={<BranchManagement />} />
          <Route path="/admin/coupons" element={<CouponManagement />} />
          <Route path="/admin/jobs" element={<ManageJobs />} />
          <Route path="/admin/job-applications" element={<JobApplications />} />
          <Route path="/admin/blogs" element={<ManageBlogs />} />
          {/* <Route path="/admin/analytics" element={<AdminAnalytics />} /> */}
          <Route path="/admin/notifications" element={<Notification />} />
          <Route path="/admin/settings" element={<AdminSettings />} />
          <Route path="/admin/profile" element={<AdminProfile />} />

          {/* Content Management Sub-routes */}
          <Route path="/admin/content/about" element={<AdminContentAbout />} />
          <Route path="/admin/content/testimonials" element={<AdminContentTestimonials />} />
          <Route path="/admin/organs" element={<OrganManagement />} />
          <Route path="/admin/content/home" element={<AdminContentHome />} />
          {/* <Route path="/admin/content/legal" element={<AdminContentLegal />} /> */}
        </Route>

        <Route path="*" element={<NotFound />} />
      </Routes>
    </>
  );
}

function App() {
  return (
    <BrowserRouter>
      <AppContent />
    </BrowserRouter>
  );
}

export default App;
