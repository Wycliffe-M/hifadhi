import { useAuth } from './context/AuthContext.jsx'

export default function App() {
  const { user } = useAuth()

  return (
    <main className="p-6">
      <h1 className="text-3xl font-bold text-brand">Hifadhi</h1>
      <p className="mt-2">API: {import.meta.env.VITE_API_URL}</p>
      <p className="mt-2">Role: {user ? user.role : 'not logged in'}</p>
    </main>
  )
}