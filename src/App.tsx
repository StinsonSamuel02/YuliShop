import { HomePage } from './pages/HomePage'
import { AdminDashboard } from './pages/admin/AdminDashboard'

export default function App() {
  return window.location.pathname.startsWith('/yuli/admin') ? <AdminDashboard /> : <HomePage />
}
