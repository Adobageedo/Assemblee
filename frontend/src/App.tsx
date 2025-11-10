import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Home from './pages/Home';
import VoteDetail from './pages/VoteDetail';

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/vote/:id" element={<VoteDetail />} />
      </Routes>
    </Router>
  );
}

export default App;
