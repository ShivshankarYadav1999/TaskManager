import { BrowserRouter,Routes,Route } from 'react-router-dom'; 
import LogInPage from './pages/login';
import TaskPage from './pages/tasks';
import RegisterPage from './pages/register';
import 'bootstrap/dist/css/bootstrap.min.css';

function App() {
  return (
    <BrowserRouter>
      <Routes>
              <Route path="/" element={<LogInPage />} />
              <Route path="/login" element={<LogInPage />} />
              <Route path="/tasks" element={<TaskPage />} />
              <Route path="register" element={<RegisterPage />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
