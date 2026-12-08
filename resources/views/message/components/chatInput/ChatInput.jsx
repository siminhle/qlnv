import AttachFileRoundedIcon from '@mui/icons-material/AttachFileRounded'
import GifBoxOutlinedIcon from '@mui/icons-material/GifBoxOutlined'
import InsertEmoticonRoundedIcon from '@mui/icons-material/InsertEmoticonRounded'
import SendRoundedIcon from '@mui/icons-material/SendRounded'
import { Box, Button, InputBase, Stack, Typography } from '@mui/material'
import React from 'react'
import { AnimatePresence, motion } from 'motion/react'
import useAttachSelectedStore from '../../../zustand-store/attach-select-store'
import AttachMenu from './components/attach-menu-component/attach.component'

export default function ChatInput({
  value,
  onChange,
  onSubmit,
  onAttach,
  attachment,
  onClearAttachment,
  sending,
}) {
  const openAttachMenu = useAttachSelectedStore((state) => state.openAttachMenu)
  const canSend = Boolean(value?.trim() || attachment)

  const handleOpenAttach = (event) => {
    openAttachMenu(event.currentTarget)
  }

  return (
    <Box
      sx={{
        borderRadius: '24px',
        border: '1px solid rgba(226, 232, 240, 0.96)',
        bgcolor: '#ffffff',
        px: 1.2,
        py: 1.1,
        boxShadow: '0 12px 30px rgba(15, 23, 42, 0.05)',
      }}
    >
      {attachment ? (
        <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ px: 0.7, pb: 1 }}>
          <Stack direction="row" spacing={1} alignItems="center" sx={{ minWidth: 0 }}>
            <Box
              sx={{
                width: 34,
                height: 34,
                borderRadius: '12px',
                display: 'grid',
                placeItems: 'center',
                bgcolor: '#eef4ff',
                color: '#2563eb',
              }}
            >
              <AttachFileRoundedIcon sx={{ fontSize: 18 }} />
            </Box>
            <Box sx={{ minWidth: 0 }}>
              <Typography noWrap sx={{ fontSize: 13.5, fontWeight: 700, color: '#111827' }}>
                {attachment.file_name}
              </Typography>
              <Typography sx={{ fontSize: 12, color: '#94a3b8' }}>
                Tệp đính kèm đang chờ gửi
              </Typography>
            </Box>
          </Stack>

          <Button onClick={onClearAttachment} sx={{ textTransform: 'none', color: '#ef4444', fontWeight: 700 }}>
            Remove
          </Button>
        </Stack>
      ) : null}

      <Stack direction="row" alignItems="center" spacing={1}>
        <Button
          onClick={handleOpenAttach}
          sx={{
            minWidth: 0,
            width: 54,
            height: 54,
            borderRadius: '18px',
            border: '1px solid rgba(226, 232, 240, 0.96)',
            color: '#64748b',
          }}
        >
          <AttachFileRoundedIcon sx={{ fontSize: 26 }} />
        </Button>

        <Box
          sx={{
            flex: 1,
            minWidth: 0,
            display: 'flex',
            alignItems: 'center',
            gap: 0.6,
            borderRadius: '20px',
            border: '1px solid rgba(226, 232, 240, 0.96)',
            px: 2,
            py: 0.9,
            bgcolor: '#ffffff',
          }}
        >
          <InputBase
            value={value}
            onChange={(event) => onChange(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === 'Enter' && !event.shiftKey) {
                event.preventDefault()
                onSubmit()
              }
            }}
            placeholder="Nhập tin nhắn của bạn..."
            multiline
            maxRows={4}
            sx={{
              flex: 1,
              minWidth: 0,
              fontSize: 16,
              color: '#111827',
            }}
          />

          <Button sx={{ minWidth: 0, p: 0.4, color: '#64748b' }}>
            <InsertEmoticonRoundedIcon sx={{ fontSize: 27 }} />
          </Button>
          <Button sx={{ minWidth: 0, p: 0.4, color: '#64748b' }}>
            <GifBoxOutlinedIcon sx={{ fontSize: 28 }} />
          </Button>
        </Box>

        <AnimatePresence mode="wait">
          <motion.div
            key={canSend ? 'send' : 'idle'}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 8 }}
          >
            <Button
              onClick={onSubmit}
              disabled={!canSend || sending}
              sx={{
                minWidth: 0,
                width: 58,
                height: 58,
                borderRadius: '18px',
                bgcolor: canSend ? '#3b82f6' : '#dbeafe',
                color: '#ffffff',
                boxShadow: canSend ? '0 14px 28px rgba(59, 130, 246, 0.28)' : 'none',
                '&:hover': {
                  bgcolor: canSend ? '#2563eb' : '#dbeafe',
                },
                '&.Mui-disabled': {
                  color: '#ffffff',
                },
              }}
            >
              <SendRoundedIcon sx={{ fontSize: 28 }} />
            </Button>
          </motion.div>
        </AnimatePresence>
      </Stack>

      <AttachMenu onAttach={onAttach} />
    </Box>
  )
}
