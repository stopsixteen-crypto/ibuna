import "@/App.css";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { Toaster } from "sonner";
import BirthdayPage from "@/birthday/BirthdayPage";
import { EditProvider } from "@/birthday/EditContext";

function App() {
  return (
    <div className="App">
      <EditProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<BirthdayPage />} />
          </Routes>
        </BrowserRouter>
        <Toaster richColors position="top-center" />
      </EditProvider>
    </div>
  );
}

export default App;
