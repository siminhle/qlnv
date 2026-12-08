import CallOutlinedIcon from '@mui/icons-material/CallOutlined'
import DeleteOutlineRoundedIcon from '@mui/icons-material/DeleteOutlineRounded'
import FolderOutlinedIcon from '@mui/icons-material/FolderOutlined'
import NotificationsOffOutlinedIcon from '@mui/icons-material/NotificationsOffOutlined'
import PersonOutlineRoundedIcon from '@mui/icons-material/PersonOutlineRounded'
import SearchRoundedIcon from '@mui/icons-material/SearchRounded'
import VideocamOutlinedIcon from '@mui/icons-material/VideocamOutlined'
import { Avatar, Box, ButtonBase, Stack, Typography } from '@mui/material'
import React from 'react'

const normalizeAvatarUrl = (value) => {
  if (!value || typeof value !== 'string') {
    return undefined
  }

  const trimmed = value.trim()
  if (!trimmed) {
    return undefined
  }

  if (/^(https?:|data:|blob:)/i.test(trimmed)) {
    return trimmed
  }

  return trimmed.startsWith('/') ? trimmed : `/${trimmed}`
}

const initials = (value) => (value || 'U').trim().slice(0, 1).toUpperCase()

function InfoCard({ children, title, trailing }) {
  return (
    <Box
      sx={{
        flexShrink: 0,
        borderRadius: '28px',
        border: '1px solid rgba(226, 232, 240, 0.95)',
        bgcolor: '#ffffff',
        boxShadow: '0 16px 40px rgba(15, 23, 42, 0.05)',
        overflow: 'hidden',
      }}
    >
      <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ px: 3, pt: 2.8, pb: 1.3 }}>
        <Typography sx={{ fontSize: 18, fontWeight: 800, letterSpacing: -0.4, color: '#111827' }}>
          {title}
        </Typography>
        {trailing}
      </Stack>
      <Box sx={{ px: 3, pb: 3 }}>
        {children}
      </Box>
    </Box>
  )
}

function QuickAction({ icon: Icon, label, onClick }) {
  return (
    <ButtonBase
      onClick={onClick}
      sx={{
        flex: 1,
        minWidth: 0,
        flexDirection: 'column',
        gap: 1,
        borderRadius: '18px',
        border: '1px solid rgba(226, 232, 240, 0.95)',
        bgcolor: '#ffffff',
        px: 1,
        py: 1.6,
        '&:hover': {
          bgcolor: '#f8fbff',
        },
      }}
    >
      <Box
        sx={{
          width: 50,
          height: 50,
          borderRadius: '16px',
          display: 'grid',
          placeItems: 'center',
          color: '#3b82f6',
          bgcolor: '#f8fbff',
          border: '1px solid rgba(219, 234, 254, 0.95)',
        }}
      >
        <Icon sx={{ fontSize: 25 }} />
      </Box>
      <Typography sx={{ fontSize: 13, fontWeight: 600, color: '#64748b', textAlign: 'center' }}>
        {label}
      </Typography>
    </ButtonBase>
  )
}

function InfoRow({ icon, primary, secondary }) {
  return (
    <Stack direction="row" spacing={1.5} alignItems="flex-start">
      <Box sx={{ mt: 0.2, color: '#94a3b8' }}>
        {icon}
      </Box>
      <Box sx={{ minWidth: 0 }}>
        <Typography sx={{ fontSize: 15, fontWeight: 600, color: '#4b5563' }}>
          {primary}
        </Typography>
        {secondary ? (
          <Typography sx={{ mt: 0.2, fontSize: 12.5, color: '#94a3b8' }}>
            {secondary}
          </Typography>
        ) : null}
      </Box>
    </Stack>
  )
}

export default function ConversationInfoRail({
  conversation,
  peerUser,
  isOnline,
  sharedFiles,
  onOpenContactProfile,
  onOpenSearch,
  onOpenSharedFiles,
  onOpenConversationOverview,
  onToggleMute,
  onDeleteConversation,
  muted,
}) {
  const displayName = peerUser?.display_name
    || peerUser?.username
    || conversation?.title
    || 'Chưa chọn hội thoại'

  const email = peerUser?.email || 'Chưa có email'
  const department = peerUser?.department?.name || peerUser?.department_name || 'Chưa cập nhật phòng ban'
  const extraInfo = peerUser?.phone_number || peerUser?.username || '-'

  return (
    <Stack
      spacing={2.4}
      sx={{
        display: { xs: 'none', xl: 'flex' },
        width: 360,
        minWidth: 360,
        height: '100%',
        minHeight: 0,
        overflowY: 'auto',
        pr: 0.3,
      }}
    >
      <InfoCard title="Thông tin liên hệ">
        <Stack spacing={3} alignItems="center">
          <Box sx={{ position: 'relative', pt: 1 }}>
            <Avatar
              src={normalizeAvatarUrl(peerUser?.avatar_url)}
              sx={{
                width: 118,
                height: 118,
                bgcolor: '#dfe9ff',
                color: '#3156a5',
                fontSize: 52,
                fontWeight: 700,
              }}
            >
              {initials(displayName)}
            </Avatar>
            <Box
              sx={{
                position: 'absolute',
                right: 6,
                bottom: 6,
                width: 24,
                height: 24,
                borderRadius: '999px',
                bgcolor: '#4ade80',
                border: '4px solid #ffffff',
                boxShadow: '0 8px 16px rgba(74, 222, 128, 0.24)',
              }}
            />
          </Box>

          <Box sx={{ textAlign: 'center' }}>
            <Typography sx={{ fontSize: 22, fontWeight: 800, letterSpacing: -0.5, color: '#111827' }}>
              {displayName}
            </Typography>
            <Typography sx={{ mt: 0.8, fontSize: 16, fontWeight: 700, color: isOnline ? '#4ade80' : '#94a3b8' }}>
              {isOnline ? 'Online' : 'Offline'}
            </Typography>
          </Box>

          <Stack direction="row" spacing={1.4} sx={{ width: '100%', alignItems: 'stretch' }}>
            <QuickAction icon={CallOutlinedIcon} label="Gọi thoại" />
            <QuickAction icon={VideocamOutlinedIcon} label="Gọi video" />
            <QuickAction icon={PersonOutlineRoundedIcon} label="Xem hồ sơ" onClick={onOpenContactProfile} />
          </Stack>
        </Stack>
      </InfoCard>

      <InfoCard title="Thông tin chung">
        <Stack spacing={2.2}>
          <InfoRow icon={<Box component="span" className="material-symbols-outlined" sx={{ fontSize: 22 }}>mail</Box>} primary={email} />
          <InfoRow icon={<Box component="span" className="material-symbols-outlined" sx={{ fontSize: 22 }}>person</Box>} primary={department} />
          <InfoRow icon={<Box component="span" className="material-symbols-outlined" sx={{ fontSize: 22 }}>schedule</Box>} primary={extraInfo} />
        </Stack>
      </InfoCard>

      <InfoCard
        title="Tệp chia sẻ"
        trailing={(
          <ButtonBase onClick={onOpenSharedFiles} sx={{ color: '#2563eb', fontSize: 14, fontWeight: 700 }}>
            Xem tất cả
          </ButtonBase>
        )}
      >
        {sharedFiles.length > 0 ? (
          <Stack spacing={1.2}>
            {sharedFiles.slice(0, 3).map((file) => (
              <Stack
                key={`${file.messageId}-${file.id || file.storage_key}`}
                direction="row"
                spacing={1.4}
                alignItems="center"
                sx={{
                  p: 1.4,
                  borderRadius: '18px',
                  border: '1px solid rgba(226, 232, 240, 0.95)',
                  bgcolor: '#fbfdff',
                }}
              >
                <Box
                  sx={{
                    width: 42,
                    height: 42,
                    borderRadius: '14px',
                    display: 'grid',
                    placeItems: 'center',
                    bgcolor: '#eef5ff',
                    color: '#2563eb',
                  }}
                >
                  <FolderOutlinedIcon sx={{ fontSize: 22 }} />
                </Box>
                <Box sx={{ minWidth: 0 }}>
                  <Typography noWrap sx={{ fontSize: 14, fontWeight: 700, color: '#111827' }}>
                    {file.file_name || file.storage_key || 'Untitled file'}
                  </Typography>
                  <Typography sx={{ mt: 0.2, fontSize: 12.5, color: '#94a3b8' }}>
                    {file.attachment_type || 'file'}
                  </Typography>
                </Box>
              </Stack>
            ))}
          </Stack>
        ) : (
          <Box
            sx={{
              borderRadius: '22px',
              border: '1px solid rgba(226, 232, 240, 0.95)',
              bgcolor: '#fbfdff',
              py: 4.8,
              display: 'grid',
              placeItems: 'center',
              textAlign: 'center',
              color: '#94a3b8',
            }}
          >
            <Stack spacing={1.1} alignItems="center">
              <FolderOutlinedIcon sx={{ fontSize: 32, color: '#60a5fa' }} />
              <Typography sx={{ fontSize: 15, fontWeight: 600 }}>
                Chưa có tệp nào được chia sẻ
              </Typography>
            </Stack>
          </Box>
        )}
      </InfoCard>

      <InfoCard title="Tùy chọn">
        <Stack spacing={0.8}>
          <ButtonBase
            onClick={onOpenSearch}
            sx={{
              justifyContent: 'flex-start',
              gap: 1.4,
              px: 0.6,
              py: 1.1,
              borderRadius: '14px',
              '&:hover': { bgcolor: '#f8fbff' },
            }}
          >
            <SearchRoundedIcon sx={{ color: '#64748b' }} />
            <Typography sx={{ fontSize: 15, fontWeight: 600, color: '#4b5563' }}>
              Tìm trong cuộc trò chuyện
            </Typography>
          </ButtonBase>

          <ButtonBase
            onClick={onToggleMute}
            sx={{
              justifyContent: 'flex-start',
              gap: 1.4,
              px: 0.6,
              py: 1.1,
              borderRadius: '14px',
              '&:hover': { bgcolor: '#f8fbff' },
            }}
          >
            <NotificationsOffOutlinedIcon sx={{ color: '#64748b' }} />
            <Typography sx={{ fontSize: 15, fontWeight: 600, color: '#4b5563' }}>
              {muted ? 'Bật lại thông báo' : 'Tắt thông báo'}
            </Typography>
          </ButtonBase>

          <ButtonBase
            onClick={onOpenConversationOverview}
            sx={{
              justifyContent: 'flex-start',
              gap: 1.4,
              px: 0.6,
              py: 1.1,
              borderRadius: '14px',
              '&:hover': { bgcolor: '#f8fbff' },
            }}
          >
            <Box component="span" className="material-symbols-outlined" sx={{ fontSize: 22, color: '#64748b' }}>
              tune
            </Box>
            <Typography sx={{ fontSize: 15, fontWeight: 600, color: '#4b5563' }}>
              Cài đặt hội thoại
            </Typography>
          </ButtonBase>

          <Box sx={{ borderTop: '1px solid rgba(226, 232, 240, 0.95)', pt: 1.2, mt: 0.4 }}>
            <ButtonBase
              onClick={onDeleteConversation}
              sx={{
                justifyContent: 'flex-start',
                gap: 1.4,
                px: 0.6,
                py: 1.1,
                borderRadius: '14px',
                color: '#ef4444',
                '&:hover': { bgcolor: '#fff5f5' },
              }}
            >
              <DeleteOutlineRoundedIcon />
              <Typography sx={{ fontSize: 15, fontWeight: 700 }}>
                Xóa cuộc trò chuyện
              </Typography>
            </ButtonBase>
          </Box>
        </Stack>
      </InfoCard>
    </Stack>
  )
}
