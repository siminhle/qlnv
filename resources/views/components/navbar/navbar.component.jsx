import AssignmentTurnedInOutlinedIcon from '@mui/icons-material/AssignmentTurnedInOutlined'
import CalendarMonthOutlinedIcon from '@mui/icons-material/CalendarMonthOutlined'
import ChatBubbleOutlineRoundedIcon from '@mui/icons-material/ChatBubbleOutlineRounded'
import GridViewRoundedIcon from '@mui/icons-material/GridViewRounded'
import GroupOutlinedIcon from '@mui/icons-material/GroupOutlined'
import KeyboardCommandKeyRoundedIcon from '@mui/icons-material/KeyboardCommandKeyRounded'
import LogoutRoundedIcon from '@mui/icons-material/LogoutRounded'
import MenuRoundedIcon from '@mui/icons-material/MenuRounded'
import MoreVertRoundedIcon from '@mui/icons-material/MoreVertRounded'
import NotificationsRoundedIcon from '@mui/icons-material/NotificationsRounded'
import SearchRoundedIcon from '@mui/icons-material/SearchRounded'
import SettingsRoundedIcon from '@mui/icons-material/SettingsRounded'
import BedtimeRoundedIcon from '@mui/icons-material/BedtimeRounded'
import {
  Avatar,
  Box,
  ButtonBase,
  Divider,
  Drawer,
  IconButton,
  Stack,
  Typography,
} from '@mui/material'
import React from 'react'
import { useAuth } from '../../../js/context/AuthContext.jsx'

const ADMIN_ROLES = new Set(['admin', 'super_admin', 'hr_admin', 'manager'])
const SIDEBAR_WIDTH = 220

const BASE_ITEMS = [
  { key: 'dashboard', label: 'Dashboard', href: '/dashboard', icon: GridViewRoundedIcon },
  { key: 'message', label: 'Message', href: '/main', icon: ChatBubbleOutlineRoundedIcon },
  { key: 'attendance', label: 'Điểm danh', href: '/attendance', icon: CalendarMonthOutlinedIcon },
  { key: 'task', label: 'Task', href: '/tasks', icon: AssignmentTurnedInOutlinedIcon },
]

const EMPLOYEE_ITEM = { key: 'employees', label: 'Nhân viên', href: '/employees', icon: GroupOutlinedIcon }

const buildNavItems = (role) => {
  if (ADMIN_ROLES.has(role)) {
    return [...BASE_ITEMS.slice(0, 3), EMPLOYEE_ITEM, BASE_ITEMS[3]]
  }

  return BASE_ITEMS
}

export const resolveShellSection = (path = '') => {
  const currentPath = path.toLowerCase()

  if (currentPath === '/dashboard') {
    return 'dashboard'
  }

  if (currentPath === '/attendance') {
    return 'attendance'
  }

  if (currentPath === '/employees') {
    return 'employees'
  }

  if (currentPath === '/tasks' || currentPath === '/tasks/new') {
    return 'task'
  }

  if (currentPath === '/setting') {
    return 'settings'
  }

  return 'message'
}

const initials = (value) => (value || 'U').trim().slice(0, 1).toUpperCase()

const roleLabel = (role) => {
  if (!role) {
    return 'EMPLOYEE'
  }

  return role.replace(/_/g, ' ').toUpperCase()
}

const LogoMark = () => (
  <Box
    sx={{
      width: 34,
      height: 34,
      borderRadius: '12px',
      background: 'linear-gradient(180deg, #2b7fff 0%, #1f5fe0 100%)',
      display: 'grid',
      placeItems: 'center',
      boxShadow: '0 12px 28px rgba(43, 127, 255, 0.24)',
      clipPath: 'polygon(25% 6%, 75% 6%, 94% 50%, 75% 94%, 25% 94%, 6% 50%)',
      flexShrink: 0,
    }}
  >
    <Box
      sx={{
        width: 14,
        height: 14,
        borderRadius: '5px',
        bgcolor: '#ffffff',
        transform: 'rotate(45deg)',
      }}
    />
  </Box>
)

function SidebarItem({ active, icon: Icon, label, onClick, danger = false }) {
  return (
    <ButtonBase
      onClick={onClick}
      sx={{
        width: '100%',
        justifyContent: 'flex-start',
        gap: 1.5,
        px: 1.6,
        py: 1.45,
        borderRadius: '14px',
        color: danger ? '#ef4444' : active ? '#2563eb' : '#1f2a44',
        bgcolor: active ? '#eef4ff' : 'transparent',
        border: active ? '1px solid rgba(37, 99, 235, 0.08)' : '1px solid transparent',
        '&:hover': {
          bgcolor: active ? '#eef4ff' : '#f7f9fd',
        },
      }}
    >
      <Box
        sx={{
          width: 22,
          height: 22,
          display: 'grid',
          placeItems: 'center',
          color: 'inherit',
          flexShrink: 0,
        }}
      >
        <Icon sx={{ fontSize: 21 }} />
      </Box>
      <Typography sx={{ fontSize: 16, fontWeight: active ? 700 : 500, letterSpacing: -0.2 }}>
        {label}
      </Typography>
    </ButtonBase>
  )
}

function SidebarContent({ role, activeTab, onNavigate, onLogout }) {
  const navItems = buildNavItems(role)

  return (
    <Box
      sx={{
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        bgcolor: '#ffffff',
        borderRight: '1px solid #e6edf7',
      }}
    >
      <Stack direction="row" alignItems="center" spacing={1.4} sx={{ px: 2.4, py: 2.7 }}>
        <LogoMark />
        <Typography sx={{ fontSize: 18, fontWeight: 800, letterSpacing: -0.5, color: '#111827' }}>
          HRM Company
        </Typography>
      </Stack>

      <Box sx={{ px: 1.25 }}>
        <Stack spacing={0.45}>
          {navItems.map((item) => (
            <SidebarItem
              key={item.key}
              active={activeTab === item.key}
              icon={item.icon}
              label={item.label}
              onClick={() => onNavigate(item.href)}
            />
          ))}
        </Stack>
      </Box>

      <Box sx={{ flex: 1 }} />

      <Box sx={{ px: 1.25, pb: 2 }}>
        <Stack spacing={0.45}>
          <SidebarItem
            active={activeTab === 'settings'}
            icon={SettingsRoundedIcon}
            label="Cài đặt"
            onClick={() => onNavigate('/setting')}
          />
          <SidebarItem
            active={false}
            icon={LogoutRoundedIcon}
            label="Đăng xuất"
            onClick={onLogout}
            danger
          />
        </Stack>
      </Box>
    </Box>
  )
}

export default function NavbarComponent({ role, activeTab, children }) {
  const { user, logout } = useAuth()
  const [mobileOpen, setMobileOpen] = React.useState(false)

  const displayName = user?.display_name || user?.username || 'User'
  const currentTab = activeTab || resolveShellSection(window.location.pathname)

  const navigateTo = React.useCallback((href) => {
    setMobileOpen(false)

    if (window.location.pathname !== href) {
      window.location.href = href
    }
  }, [])

  const handleLogout = React.useCallback(async () => {
    await logout()
    window.location.href = '/login'
  }, [logout])

  return (
    <Box sx={{ height: '100dvh', display: 'flex', bgcolor: '#f5f7fb' }}>
      <Box sx={{ display: { xs: 'none', md: 'block' }, width: SIDEBAR_WIDTH, flexShrink: 0 }}>
        <SidebarContent role={role} activeTab={currentTab} onNavigate={navigateTo} onLogout={handleLogout} />
      </Box>

      <Drawer
        open={mobileOpen}
        onClose={() => setMobileOpen(false)}
        PaperProps={{ sx: { width: SIDEBAR_WIDTH } }}
        sx={{ display: { xs: 'block', md: 'none' } }}
      >
        <SidebarContent role={role} activeTab={currentTab} onNavigate={navigateTo} onLogout={handleLogout} />
      </Drawer>

      <Box
        sx={{
          flex: 1,
          minWidth: 0,
          minHeight: 0,
          display: 'flex',
          flexDirection: 'column',
          background: 'radial-gradient(circle at top left, rgba(255,255,255,0.95), rgba(244,247,252,1) 48%, rgba(239,243,249,1) 100%)',
        }}
      >
        <Box
          sx={{
            height: 78,
            flexShrink: 0,
            bgcolor: 'rgba(255,255,255,0.82)',
            backdropFilter: 'blur(18px)',
            borderBottom: '1px solid #e6edf7',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 2,
            px: { xs: 1.6, md: 2.8 },
          }}
        >
          <Stack direction="row" spacing={1.5} alignItems="center" sx={{ minWidth: 0, flex: 1 }}>
            <IconButton
              onClick={() => setMobileOpen(true)}
              sx={{
                display: { xs: 'inline-flex', md: 'none' },
                color: '#41506b',
                border: '1px solid #e6edf7',
              }}
            >
              <MenuRoundedIcon />
            </IconButton>

            <Stack
              direction="row"
              alignItems="center"
              spacing={1.1}
              sx={{
                maxWidth: 420,
                width: '100%',
                px: 1.8,
                py: 1.2,
                borderRadius: '14px',
                bgcolor: '#ffffff',
                border: '1px solid #dde6f2',
                boxShadow: '0 8px 24px rgba(15, 23, 42, 0.04)',
              }}
            >
              <SearchRoundedIcon sx={{ color: '#64748b', fontSize: 21 }} />
              <Typography sx={{ flex: 1, minWidth: 0, color: '#64748b', fontSize: 14.5 }} noWrap>
                Tìm kiếm nhanh...
              </Typography>
              <Stack
                direction="row"
                spacing={0.5}
                alignItems="center"
                sx={{
                  px: 0.9,
                  py: 0.45,
                  borderRadius: '10px',
                  bgcolor: '#f8fafc',
                  color: '#64748b',
                  border: '1px solid #edf2f7',
                }}
              >
                <KeyboardCommandKeyRoundedIcon sx={{ fontSize: 14 }} />
                <Typography sx={{ fontSize: 12, fontWeight: 700 }}>K</Typography>
              </Stack>
            </Stack>
          </Stack>

          <Stack direction="row" spacing={0.9} alignItems="center" sx={{ flexShrink: 0 }}>
            <IconButton sx={{ color: '#475569' }}>
              <NotificationsRoundedIcon sx={{ fontSize: 21 }} />
            </IconButton>
            <IconButton sx={{ color: '#475569' }}>
              <BedtimeRoundedIcon sx={{ fontSize: 20 }} />
            </IconButton>
            <Divider orientation="vertical" flexItem sx={{ mx: 0.4, borderColor: '#e2e8f0' }} />
            <ButtonBase
              onClick={() => navigateTo('/setting')}
              sx={{
                gap: 1.2,
                px: 0.8,
                py: 0.5,
                borderRadius: '16px',
                '&:hover': { bgcolor: '#f8fafc' },
              }}
            >
              <Avatar
                src={user?.avatar_url || undefined}
                sx={{
                  width: 40,
                  height: 40,
                  bgcolor: '#dbeafe',
                  color: '#1d4ed8',
                  fontWeight: 800,
                }}
              >
                {initials(displayName)}
              </Avatar>
              <Box sx={{ display: { xs: 'none', sm: 'block' }, textAlign: 'left' }}>
                <Typography sx={{ fontSize: 13, fontWeight: 800, color: '#111827', lineHeight: 1.2 }} noWrap>
                  {displayName}
                </Typography>
                <Typography sx={{ fontSize: 11.5, fontWeight: 700, color: '#64748b', lineHeight: 1.2 }} noWrap>
                  {roleLabel(user?.role)}
                </Typography>
              </Box>
              <MoreVertRoundedIcon sx={{ fontSize: 18, color: '#94a3b8', display: { xs: 'none', sm: 'block' } }} />
            </ButtonBase>
          </Stack>
        </Box>

        <Box sx={{ flex: 1, minHeight: 0, overflow: currentTab === 'message' ? 'hidden' : 'auto' }}>
          {children}
        </Box>
      </Box>
    </Box>
  )
}
