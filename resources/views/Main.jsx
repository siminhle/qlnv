import { Box, CircularProgress, Stack, Typography } from '@mui/material'
import React from 'react'
import { useAuth } from '../js/context/AuthContext.jsx'
import NavbarComponent, { resolveShellSection } from './components/navbar/navbar.component.jsx'
import MessagePage from './message/page.jsx'
import DashboardPage from './dashboard/index.jsx'
import TaskPage from './task/index.jsx'
import AttendancePage from './attendance/index.jsx'
import EmployeesPage from './employees/index.jsx'
import NewTask from './task/components/dialog-task/newTask.jsx'
import SettingPage from './account/setting/page.jsx'


export default function Main() {
  const { user, isAuthenticated, loading } = useAuth()
  const activeTab = resolveShellSection(window.location.pathname)

  React.useEffect(() => {
    if (!loading && !isAuthenticated) {
      window.location.href = '/login'
    }
  }, [isAuthenticated, loading])

  if (loading) {
    return (
      <Box
        sx={{
          minHeight: '100dvh',
          display: 'grid',
          placeItems: 'center',
          background:
            'radial-gradient(circle at 18% 8%, rgba(255,255,255,0.97), rgba(243,246,251,0.95) 46%, rgba(227,233,241,0.9) 100%)',
        }}
      >
        <Stack spacing={1.1} alignItems="center">
          <CircularProgress size={28} />
          <Typography sx={{ color: '#475569', fontSize: 13 }}>HRM...</Typography>
        </Stack>
      </Box>
    )
  }

  if (!isAuthenticated) {
    return null
  }

  const renderContent = () => {
    if (activeTab === 'dashboard') {
      return <DashboardPage />
    }

    if (activeTab === 'attendance') {
      return <AttendancePage/>
    }

    if (activeTab === 'task') {
      if (window.location.pathname === '/tasks/new') {
        return <NewTask />
      }

      return <TaskPage />
    }

    if (activeTab === 'employees') {
      return <EmployeesPage />
    }

    if (activeTab === 'settings') {
      return <SettingPage />
    }
    return <MessagePage />
  }

  return (
    <NavbarComponent role={user?.role} activeTab={activeTab}>
      {renderContent()}
    </NavbarComponent>
  )
}
