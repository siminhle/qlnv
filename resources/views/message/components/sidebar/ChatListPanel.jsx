import AddRoundedIcon from '@mui/icons-material/AddRounded'
import CloseRoundedIcon from '@mui/icons-material/CloseRounded'
import PushPinOutlinedIcon from '@mui/icons-material/PushPinOutlined'
import SearchRoundedIcon from '@mui/icons-material/SearchRounded'
import TuneRoundedIcon from '@mui/icons-material/TuneRounded'
import {
  Avatar,
  Badge,
  Box,
  Button,
  ButtonBase,
  InputBase,
  Stack,
  Typography,
} from '@mui/material'
import React from 'react'
import Search from '../../../components/search/search.component'

const getConversationTitle = (conversation) => {
  if (conversation?.title?.trim()) {
    return conversation.title
  }

  if (conversation?.conversation_type === 'direct') {
    return conversation?.direct_peer?.display_name
      || conversation?.direct_peer?.username
      || conversation?.last_message?.sender?.display_name
      || conversation?.last_message?.sender?.username
      || `Direct #${conversation.id}`
  }

  if (conversation?.conversation_type === 'group') {
    return `Group #${conversation.id}`
  }

  return `Conversation #${conversation?.id || '-'}`
}

const formatConversationTime = (value) => {
  if (!value) {
    return ''
  }

  const date = new Date(value)
  if (Number.isNaN(date.getTime())) {
    return String(value)
  }

  return date.toLocaleTimeString('vi-VN', {
    hour: '2-digit',
    minute: '2-digit',
  })
}

const isConversationOnline = (conversation, presenceUsers = []) => {
  const peerId = conversation?.direct_peer?.id
  if (peerId && presenceUsers.some((member) => Number(member.id) === Number(peerId))) {
    return true
  }

  return conversation?.direct_peer?.presence_status === 'online'
}

export default function ChatListPanel({
  conversations,
  activeConversationId,
  onSelectConversation,
  onRefreshConversations,
  searchKeyword,
  onSearchKeywordChange,
  searchLoading,
  searchResults,
  relationByUserId,
  onOpenDirect,
  onSendFriendRequest,
  onAcceptFriendRequest,
  onRejectFriendRequest,
  onCancelFriendRequest,
  presenceUsers,
}) {
  const [listMode, setListMode] = React.useState('all')
  const [isStartingConversation, setIsStartingConversation] = React.useState(false)
  const searchInputRef = React.useRef(null)

  const filteredConversations = React.useMemo(() => {
    const keyword = searchKeyword.trim().toLowerCase()

    return conversations.filter((conversation) => {
      const unreadCount = Number(conversation?.my_participant_settings?.unread_count_cache || 0)
      const isPinned = Boolean(conversation?.my_participant_settings?.is_pinned)

      if (listMode === 'unread' && unreadCount <= 0) {
        return false
      }

      if (listMode === 'pinned' && !isPinned) {
        return false
      }

      if (!keyword) {
        return true
      }

      const title = getConversationTitle(conversation).toLowerCase()
      const lastMessage = (conversation?.last_message?.content || '').toLowerCase()

      return title.includes(keyword) || lastMessage.includes(keyword)
    })
  }, [conversations, listMode, searchKeyword])

  const phoneDigits = searchKeyword.trim().replace(/\D/g, '')
  const isPhoneLikeSearch = phoneDigits.length > 0 && phoneDigits.length === searchKeyword.trim().length
  const shouldWaitFullPhone = isPhoneLikeSearch && phoneDigits.length < 10

  return (
    <Stack
      sx={{
        height: '100%',
        minHeight: 0,
        borderRadius: { xs: 0, lg: '32px' },
        border: '1px solid rgba(226, 232, 240, 0.95)',
        bgcolor: '#ffffff',
        boxShadow: '0 18px 42px rgba(15, 23, 42, 0.06)',
        px: 2.2,
        py: 2.2,
      }}
    >
      <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ mb: 2.1 }}>
        <Typography sx={{ fontSize: 30, fontWeight: 800, letterSpacing: -0.8, color: '#111827' }}>
          Messages
        </Typography>

        <Button
          aria-label={isStartingConversation ? 'Close new conversation search' : 'Start a new conversation'}
          onClick={() => {
            if (isStartingConversation) {
              setIsStartingConversation(false)
              onSearchKeywordChange('')
              return
            }

            setIsStartingConversation(true)
            searchInputRef.current?.focus()
          }}
          sx={{
            minWidth: 0,
            width: 50,
            height: 50,
            borderRadius: '18px',
            bgcolor: '#3b82f6',
            color: '#ffffff',
            boxShadow: '0 14px 28px rgba(59, 130, 246, 0.22)',
            '&:hover': { bgcolor: '#2563eb' },
          }}
        >
          {isStartingConversation
            ? <CloseRoundedIcon sx={{ fontSize: 25 }} />
            : <AddRoundedIcon sx={{ fontSize: 25 }} />}
        </Button>
      </Stack>

      <Stack direction="row" spacing={1.2} sx={{ mb: 2 }}>
        <Box
          sx={{
            flex: 1,
            minWidth: 0,
            display: 'flex',
            alignItems: 'center',
            gap: 1,
            px: 1.8,
            py: 1.15,
            borderRadius: '18px',
            border: '1px solid rgba(226, 232, 240, 0.95)',
            bgcolor: '#ffffff',
          }}
        >
          <SearchRoundedIcon sx={{ color: '#94a3b8', fontSize: 22 }} />
          <InputBase
            inputRef={searchInputRef}
            placeholder={isStartingConversation ? 'Tìm người theo tên hoặc số điện thoại...' : 'Tìm kiếm cuộc trò chuyện...'}
            value={searchKeyword}
            onChange={(event) => onSearchKeywordChange(event.target.value)}
            sx={{
              flex: 1,
              minWidth: 0,
              fontSize: 15,
              color: '#111827',
            }}
          />
        </Box>

        <Button
          onClick={onRefreshConversations}
          sx={{
            minWidth: 0,
            width: 54,
            height: 54,
            borderRadius: '18px',
            border: '1px solid rgba(226, 232, 240, 0.95)',
            color: '#64748b',
          }}
        >
          <TuneRoundedIcon sx={{ fontSize: 24 }} />
        </Button>
      </Stack>

      {isStartingConversation && !searchKeyword.trim() ? (
        <Box sx={{ mb: 1.8, p: 1.5, borderRadius: '16px', bgcolor: '#edf4ff' }}>
          <Typography sx={{ fontSize: 13, fontWeight: 800, color: '#1d4ed8' }}>
            Cuộc trò chuyện mới
          </Typography>
          <Typography sx={{ mt: 0.4, fontSize: 12.5, color: '#52627f' }}>
            Tìm theo tên hoặc số điện thoại rồi nhấn Chat để bắt đầu cuộc trò chuyện.
          </Typography>
        </Box>
      ) : null}

      <Stack direction="row" spacing={1.1} sx={{ mb: 2.6 }}>
        {[
          { key: 'all', label: 'All' },
          { key: 'unread', label: 'Unread' },
          { key: 'pinned', label: 'Pinned', icon: <PushPinOutlinedIcon sx={{ fontSize: 16 }} /> },
        ].map((item) => {
          const active = listMode === item.key

          return (
            <Button
              key={item.key}
              onClick={() => setListMode(item.key)}
              sx={{
                minWidth: 0,
                px: 2.2,
                py: 1,
                borderRadius: '16px',
                bgcolor: active ? '#3b82f6' : '#ffffff',
                color: active ? '#ffffff' : '#64748b',
                border: active ? '1px solid transparent' : '1px solid rgba(226, 232, 240, 0.95)',
                textTransform: 'none',
                fontSize: 15,
                fontWeight: 700,
                gap: 0.6,
                '&:hover': {
                  bgcolor: active ? '#2563eb' : '#f8fbff',
                },
              }}
            >
              {item.label}
              {item.icon || null}
            </Button>
          )
        })}
      </Stack>

      <Box sx={{ minHeight: 0, overflowY: 'auto', pr: 0.25, pb: 0.2 }}>
        <Search
          darkMode={false}
          searchKeyword={searchKeyword}
          searchLoading={searchLoading}
          searchResults={searchResults}
          relationByUserId={relationByUserId}
          allowDirectChat={isStartingConversation}
          onOpenDirect={(userId) => {
            setIsStartingConversation(false)
            onSearchKeywordChange('')
            onOpenDirect(userId)
          }}
          onSendFriendRequest={onSendFriendRequest}
          onAcceptFriendRequest={onAcceptFriendRequest}
          onRejectFriendRequest={onRejectFriendRequest}
          onCancelFriendRequest={onCancelFriendRequest}
          shouldWaitFullPhone={shouldWaitFullPhone}
        />

        <Typography sx={{ mb: 1.2, px: 0.4, fontSize: 15, fontWeight: 800, color: '#4b5563' }}>
          Cuộc trò chuyện
        </Typography>

        <Stack spacing={1}>
          {filteredConversations.map((item) => {
            const active = Number(activeConversationId) === Number(item.id)
            const unread = Number(item?.my_participant_settings?.unread_count_cache || 0)
            const online = isConversationOnline(item, presenceUsers)
            const preview = item.last_message?.content || item.last_message?.message_type || 'No messages yet'

            return (
              <ButtonBase
                key={item.id}
                onClick={() => onSelectConversation(item.id)}
                sx={{
                  width: '100%',
                  justifyContent: 'flex-start',
                  textAlign: 'left',
                  borderRadius: '22px',
                  px: 1.4,
                  py: 1.55,
                  border: `1px solid ${active ? 'rgba(191, 219, 254, 1)' : 'rgba(241, 245, 249, 0.95)'}`,
                  bgcolor: active ? '#edf4ff' : '#ffffff',
                  boxShadow: active ? 'inset 3px 0 0 #3b82f6' : 'none',
                  '&:hover': {
                    bgcolor: active ? '#edf4ff' : '#fbfdff',
                  },
                }}
              >
                <Stack direction="row" spacing={1.5} alignItems="center" sx={{ width: '100%' }}>
                  <Badge
                    overlap="circular"
                    anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
                    badgeContent={online ? <Box sx={{ width: 12, height: 12, borderRadius: '999px', bgcolor: '#4ade80', border: '2px solid #ffffff' }} /> : null}
                  >
                    <Avatar sx={{ width: 54, height: 54, bgcolor: '#dfe9ff', color: '#3156a5', fontSize: 20, fontWeight: 700 }}>
                      {getConversationTitle(item).slice(0, 1).toUpperCase()}
                    </Avatar>
                  </Badge>

                  <Box sx={{ minWidth: 0, flex: 1 }}>
                    <Stack direction="row" alignItems="center" justifyContent="space-between" spacing={1}>
                      <Typography noWrap sx={{ fontSize: 16, fontWeight: 800, color: '#111827' }}>
                        {getConversationTitle(item)}
                      </Typography>
                      <Typography sx={{ flexShrink: 0, fontSize: 12.5, fontWeight: 700, color: '#94a3b8' }}>
                        {formatConversationTime(item.last_message_at || item.last_message?.sent_at)}
                      </Typography>
                    </Stack>

                    <Stack direction="row" alignItems="center" justifyContent="space-between" spacing={1} sx={{ mt: 0.75 }}>
                      <Typography noWrap sx={{ flex: 1, minWidth: 0, fontSize: 14.5, color: '#64748b' }}>
                        {preview}
                      </Typography>

                      {unread > 0 ? (
                        <Box
                          sx={{
                            minWidth: 24,
                            height: 24,
                            px: 0.9,
                            borderRadius: '999px',
                            display: 'grid',
                            placeItems: 'center',
                            bgcolor: '#3b82f6',
                            color: '#ffffff',
                            fontSize: 12,
                            fontWeight: 800,
                            flexShrink: 0,
                          }}
                        >
                          {unread}
                        </Box>
                      ) : null}
                    </Stack>
                  </Box>
                </Stack>
              </ButtonBase>
            )
          })}

          {filteredConversations.length === 0 ? (
            <Box sx={{ py: 5, textAlign: 'center' }}>
              <Typography sx={{ fontSize: 14, fontWeight: 600, color: '#94a3b8' }}>
                No conversations yet.
              </Typography>
            </Box>
          ) : null}
        </Stack>
      </Box>
    </Stack>
  )
}
