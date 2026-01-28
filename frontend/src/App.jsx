import { BrowserRouter, Route, Routes } from "react-router-dom";
import Home from "./pages/Home/Home";
import Test from "./pages/TestAndPackages/Test";
import Packs from "./pages/TestAndPackages/Packs";
import Doctors from "./pages/Doctors/Doctors";
import AboutUs from "./pages/AboutUs/AboutUs";
import NotFound from "./pages/NotFound";

function App() {
  return (
     <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/tests" element={<Test />} />
        <Route path="/packages" element={<Packs />} />
        <Route path="/doctors" element={<Doctors/>} />
        <Route path="/about-us" element={<AboutUs/>} />
        <Route path="*" element={<NotFound/>}/>
      </Routes>
    </BrowserRouter>
  )
}

export default App