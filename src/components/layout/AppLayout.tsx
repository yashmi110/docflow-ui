import { Outlet } from 'react-router-dom'
import TopNav from './TopNav'
import SideNav from './SideNav'

export default function AppLayout() {
  return (
    <div className="min-h-screen bg-gradient-subtle">
      <TopNav />
      <div className="flex">
        <SideNav />
        <main className="flex-1 ml-64 pt-16">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
