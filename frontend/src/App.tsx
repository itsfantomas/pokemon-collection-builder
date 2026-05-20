import { Routes, Route } from 'react-router-dom';
import Layout from './components/Layout';
import HomePage from './pages/HomePage';
import CreateListPage from './pages/CreateListPage';
import ViewListPage from './pages/ViewListPage';
import './App.css';

function App() {
  return (
    <Layout>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/create" element={<CreateListPage />} />
        <Route path="/lists/:id" element={<ViewListPage />} />
      </Routes>
    </Layout>
  );
}

export default App;
