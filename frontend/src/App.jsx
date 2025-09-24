import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import './App.css'
import Login from './pages/Auth_Login/Login.jsx';
import Homepage from './pages/Homepage/Homepage.jsx';
import Profile from './pages/Profile/Profile.jsx';
import React, { useEffect } from 'react'; // ✅ từ react
import { ThemeProvider } from './components/navbar/Theme_Context.jsx';

function App() {
  return (
    <ThemeProvider>
      <Router>
        <Routes>
          <Route path="/" element={<Homepage />} />
          <Route path="/signin" element={<Login />} />
          <Route path="/profile" element={<Profile />} />
        </Routes>
      </Router>
    </ThemeProvider>
  );
}

export default App;
