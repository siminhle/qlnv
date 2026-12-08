import CallOutlinedIcon from '@mui/icons-material/CallOutlined'
import DoneAllRoundedIcon from '@mui/icons-material/DoneAllRounded'
import DoneRoundedIcon from '@mui/icons-material/DoneRounded'
import EditOutlinedIcon from '@mui/icons-material/EditOutlined'
import EmojiEmotionsOutlinedIcon from '@mui/icons-material/EmojiEmotionsOutlined'
import InfoOutlinedIcon from '@mui/icons-material/InfoOutlined'
import MoreVertRoundedIcon from '@mui/icons-material/MoreVertRounded'
import NoteAddOutlinedIcon from '@mui/icons-material/NoteAddOutlined'
import DeleteOutlineRoundedIcon from '@mui/icons-material/DeleteOutlineRounded'
import VideocamOutlinedIcon from '@mui/icons-material/VideocamOutlined'
import { Avatar, Box, Button, Chip, Stack, Typography } from '@mui/material'
import React from 'react'
import ConversationComposerBlock from './chatInput/ConversationComposerBlock.jsx'

const getConversationTitle = (conversation) => {
  if (!conversation) {
    return 'No conversation selected'
  }

  if (conversation.title?.trim()) {
    return conversation.title
  }

  if (conversation.conversation_type === 'direct') {
    return conversation.direct_peer?.display_name
      || conversation.direct_peer?.username
      || conversation.last_message?.sender?.display_name
      || conversation.last_message?.sender?.username
      || `Direct #${conversation.id}`
  }

  return `Group #${conversation.id}`
}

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

const formatTime = (value) => {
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

const formatDateLabel = (value) => {
  if (!value) {
    return ''
  }

  const date = new Date(value)
  if (Number.isNaN(date.getTime())) {
    return String(value)
  }

  return date.toLocaleDateString('vi-VN', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })
}

const dayKey = (value) => {
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) {
    return String(value || '')
  }

  return `${date.getFullYear()}-${date.getMonth()}-${date.getDate()}`
}

const buildReceiptState = (message, participants, userId) => {
  const numericMessageId = Number(message?.id)
  if (!Number.isFinite(numericMessageId)) {
    return { delivered: false, read: false }
  }

  const otherParticipants = participants.filter((participant) => Number(participant?.user?.id || participant?.user_id) !== Number(userId))
  const read = otherParticipants.some((participant) => Number(participant?.last_read_message_id) >= numericMessageId)
  const delivered = read || otherParticipants.some((participant) => Number(participant?.last_delivered_message_id) >= numericMessageId)

  return { delivered, read }
}

export default function ConversationPanel({
  conversation,
  messages,
  loadingMessages,
  hasMore,
  onLoadOlder,
  typingUsers,
  presenceUsers,
  onEditMessage,
  onDeleteMessage,
  onDeleteForEveryone,
  onReactMessage,
  onInspectMessage,
  onAddAttachmentToMessage,
  onRemoveAttachment,
  composerText,
  onComposerTextChange,
  onSendMessage,
  onAttachToComposer,
  composerAttachment,
  onClearComposerAttachment,
  composerType,
  onComposerTypeChange,
  sending,
  user,
  participants,
  isOwner,
  isOwnerOrAdmin,
  newParticipantIdsInput,
  onNewParticipantIdsInputChange,
  onAddParticipants,
  onRemoveParticipant,
  onUpdateParticipantRole,
  onOpenConversationOverview,
}) {
  const hasConversation = Boolean(conversation)
  const scrollerRef = React.useRef(null)

  const participantUserById = React.useMemo(() => {
    const map = {}

    if (!Array.isArray(participants)) {
      return map
    }

    participants.forEach((participant) => {
      const id = participant?.user?.id ?? participant?.user_id
      if (id !== undefined && id !== null) {
        map[String(id)] = participant?.user || null
      }
    })

    return map
  }, [participants])

  React.useEffect(() => {
    if (!hasConversation || !scrollerRef.current) {
      return
    }

    scrollerRef.current.scrollTop = scrollerRef.current.scrollHeight
  }, [hasConversation, messages.length])

  const headerStatus = React.useMemo(() => {
    if (!hasConversation) {
      return 'Chọn một cuộc trò chuyện để bắt đầu'
    }

    if (conversation?.conversation_type === 'direct') {
      return presenceUsers.length > 0 ? 'Online' : 'Offline'
    }

    return `${participants.length} thành viên`
  }, [conversation, hasConversation, participants.length, presenceUsers.length])

  let lastRenderedDay = ''

  return (
    <Stack
      sx={{
        height: '100%',
        minHeight: 0,
        borderRadius: { xs: 0, lg: '32px' },
        border: '1px solid rgba(226, 232, 240, 0.95)',
        bgcolor: '#ffffff',
        boxShadow: '0 18px 42px rgba(15, 23, 42, 0.06)',
        overflow: 'hidden',
      }}
    >
      <Stack
        direction="row"
        alignItems="center"
        justifyContent="space-between"
        sx={{
          px: { xs: 2, md: 3.2 },
          py: 2.3,
          borderBottom: '1px solid rgba(226, 232, 240, 0.95)',
        }}
      >
        <Stack direction="row" spacing={1.4} alignItems="center">
          <Avatar sx={{ width: 54, height: 54, bgcolor: '#dfe9ff', color: '#3156a5', fontSize: 26, fontWeight: 700 }}>
            {getConversationTitle(conversation).slice(0, 1).toUpperCase()}
          </Avatar>
          <Box>
            <Typography sx={{ fontSize: 18, fontWeight: 800, letterSpacing: -0.4, color: '#111827' }}>
              {getConversationTitle(conversation)}
            </Typography>
            <Typography sx={{ mt: 0.35, fontSize: 14.5, fontWeight: 700, color: presenceUsers.length > 0 ? '#4ade80' : '#94a3b8' }}>
              {headerStatus}
            </Typography>
          </Box>
        </Stack>

        {hasConversation ? (
          <Stack direction="row" spacing={0.8} alignItems="center">
            <Button sx={{ minWidth: 0, p: 1, color: '#111827' }}>
              <CallOutlinedIcon sx={{ fontSize: 24 }} />
            </Button>
            <Button sx={{ minWidth: 0, p: 1, color: '#111827' }}>
              <VideocamOutlinedIcon sx={{ fontSize: 24 }} />
            </Button>
            <Button onClick={onOpenConversationOverview} sx={{ minWidth: 0, p: 1, color: '#111827' }}>
              <MoreVertRoundedIcon sx={{ fontSize: 24 }} />
            </Button>
          </Stack>
        ) : null}
      </Stack>

      <Box sx={{ flex: 1, minHeight: 0, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
        <Stack
          ref={scrollerRef}
          spacing={1.4}
          sx={{
            flex: 1,
            minHeight: 0,
            overflowY: 'auto',
            overflowX: 'hidden',
            px: { xs: 2, md: 3.4 },
            py: 2.8,
            background: 'linear-gradient(180deg, #ffffff 0%, #fdfefe 100%)',
          }}
        >
          {hasConversation ? (
            <Button
              size="small"
              variant="text"
              onClick={onLoadOlder}
              disabled={!hasMore || loadingMessages}
              sx={{ textTransform: 'none', alignSelf: 'center', color: '#64748b', fontWeight: 700 }}
            >
              {loadingMessages ? 'Loading...' : hasMore ? 'Load older messages' : 'No older messages'}
            </Button>
          ) : null}

          {messages.map((message) => {
            const mine = Number(message?.sender?.id || message?.sender_id) === Number(user?.id)
            const senderUser = message?.sender
              || participantUserById[String(message?.sender_id)]
              || (conversation?.conversation_type === 'direct' ? conversation?.direct_peer : null)
            const senderName = senderUser?.display_name
              || senderUser?.username
              || (mine ? 'You' : `User #${message?.sender_id || 'unknown'}`)
            const senderAvatarUrl = normalizeAvatarUrl(senderUser?.avatar_url || (mine ? user?.avatar_url : undefined))
            const senderInitial = (senderName || '?').trim().slice(0, 1).toUpperCase()
            const deletedForEveryone = Boolean(message.deleted_for_everyone_at)
            const messageDay = dayKey(message.sent_at || message.created_at)
            const showDateLabel = messageDay !== lastRenderedDay
            lastRenderedDay = messageDay
            const receiptState = mine ? buildReceiptState(message, participants, user?.id) : null

            return (
              <React.Fragment key={message.id}>
                {showDateLabel ? (
                  <Box sx={{ display: 'flex', justifyContent: 'center', py: 0.4 }}>
                    <Box
                      sx={{
                        px: 2,
                        py: 0.8,
                        borderRadius: '999px',
                        border: '1px solid rgba(226, 232, 240, 0.95)',
                        bgcolor: '#f8fafc',
                        color: '#64748b',
                        fontSize: 13.5,
                        fontWeight: 700,
                      }}
                    >
                      {formatDateLabel(message.sent_at || message.created_at)}
                    </Box>
                  </Box>
                ) : null}

                <Box
                  className="message-row"
                  sx={{
                    display: 'flex',
                    justifyContent: mine ? 'flex-end' : 'flex-start',
                    '&:hover .message-actions': {
                      opacity: 1,
                      transform: 'translateY(0)',
                    },
                  }}
                >
                  <Stack
                    direction="row"
                    spacing={1.2}
                    alignItems="flex-end"
                    sx={{ maxWidth: { xs: '94%', md: '78%' }, flexDirection: mine ? 'row-reverse' : 'row' }}
                  >
                    {!mine ? (
                      <Avatar
                        src={senderAvatarUrl}
                        sx={{ width: 34, height: 34, bgcolor: '#dfe9ff', color: '#3156a5', fontSize: 15, fontWeight: 700 }}
                      >
                        {senderInitial}
                      </Avatar>
                    ) : null}

                    <Box sx={{ maxWidth: '100%' }}>
                      <Box
                        sx={{
                          px: 2,
                          py: 1.35,
                          borderRadius: mine ? '22px 22px 8px 22px' : '22px 22px 22px 8px',
                          bgcolor: mine ? '#dfeafe' : '#f3f4f6',
                          color: '#111827',
                          border: '1px solid rgba(226, 232, 240, 0.8)',
                          boxShadow: mine ? '0 10px 24px rgba(59, 130, 246, 0.12)' : 'none',
                        }}
                      >
                        <Typography sx={{ fontSize: 15.5, lineHeight: 1.55, whiteSpace: 'pre-wrap', wordBreak: 'break-word', color: mine ? '#2563eb' : '#111827', fontWeight: mine ? 700 : 500 }}>
                          {deletedForEveryone ? 'Bạn đã xóa tin nhắn' : message.content || 'Không có nội dung'}
                        </Typography>

                        {Array.isArray(message.attachments) && message.attachments.length > 0 ? (
                          <Stack spacing={0.9} sx={{ mt: 1.15 }}>
                            {message.attachments.map((attachment) => (
                              <Stack
                                key={attachment.id || attachment.storage_key}
                                direction="row"
                                spacing={1}
                                alignItems="center"
                                sx={{
                                  p: 1,
                                  borderRadius: '16px',
                                  bgcolor: mine ? 'rgba(255,255,255,0.52)' : '#ffffff',
                                  border: '1px solid rgba(203, 213, 225, 0.85)',
                                }}
                              >
                                <Box
                                  sx={{
                                    width: 36,
                                    height: 36,
                                    borderRadius: '12px',
                                    display: 'grid',
                                    placeItems: 'center',
                                    bgcolor: mine ? '#ffffff' : '#eef4ff',
                                    color: '#2563eb',
                                    flexShrink: 0,
                                  }}
                                >
                                  <NoteAddOutlinedIcon sx={{ fontSize: 20 }} />
                                </Box>
                                <Box sx={{ minWidth: 0, flex: 1 }}>
                                  <Typography noWrap sx={{ fontSize: 13.5, fontWeight: 700 }}>
                                    {attachment.file_name || attachment.storage_key}
                                  </Typography>
                                  <Typography sx={{ fontSize: 12, color: '#64748b' }}>
                                    {attachment.attachment_type || 'file'}
                                  </Typography>
                                </Box>
                                {attachment.id ? (
                                  <Button
                                    size="small"
                                    onClick={() => onRemoveAttachment(attachment.id)}
                                    sx={{ minWidth: 0, px: 0.7, color: '#ef4444', textTransform: 'none', fontWeight: 700 }}
                                  >
                                    Remove
                                  </Button>
                                ) : null}
                              </Stack>
                            ))}
                          </Stack>
                        ) : null}

                        {Array.isArray(message.reaction_summary) && message.reaction_summary.length > 0 ? (
                          <Stack direction="row" spacing={0.5} sx={{ mt: 1, flexWrap: 'wrap' }}>
                            {message.reaction_summary.map((reaction) => (
                              <Chip
                                key={`${message.id}-${reaction.reaction_code}`}
                                label={`${reaction.reaction_code} ${reaction.total}`}
                                size="small"
                                sx={{
                                  bgcolor: mine ? '#ffffff' : '#eef4ff',
                                  color: '#1e293b',
                                  fontWeight: 700,
                                }}
                              />
                            ))}
                          </Stack>
                        ) : null}

                        <Stack direction="row" alignItems="center" justifyContent={mine ? 'flex-end' : 'flex-start'} spacing={0.55} sx={{ mt: 1 }}>
                          <Typography sx={{ fontSize: 12.5, color: '#64748b', fontWeight: 600 }}>
                            {formatTime(message.sent_at || message.created_at)}
                          </Typography>
                          {mine ? (
                            receiptState?.read ? (
                              <DoneAllRoundedIcon sx={{ fontSize: 17, color: '#3b82f6' }} />
                            ) : receiptState?.delivered ? (
                              <DoneRoundedIcon sx={{ fontSize: 17, color: '#3b82f6' }} />
                            ) : null
                          ) : null}
                        </Stack>
                      </Box>

                      <Stack
                        direction="row"
                        spacing={0.6}
                        className="message-actions"
                        sx={{
                          mt: 0.75,
                          opacity: 0,
                          transform: 'translateY(4px)',
                          transition: 'all 0.18s ease',
                          justifyContent: mine ? 'flex-end' : 'flex-start',
                          flexWrap: 'wrap',
                        }}
                      >
                        <Button
                          size="small"
                          onClick={() => onReactMessage(message, '👍')}
                          sx={{ minWidth: 0, px: 1, color: '#64748b', textTransform: 'none', borderRadius: '999px', bgcolor: '#ffffff', border: '1px solid rgba(226, 232, 240, 0.95)' }}
                        >
                          <EmojiEmotionsOutlinedIcon sx={{ fontSize: 16, mr: 0.6 }} />
                          React
                        </Button>
                        <Button
                          size="small"
                          onClick={() => onInspectMessage(message)}
                          sx={{ minWidth: 0, px: 1, color: '#64748b', textTransform: 'none', borderRadius: '999px', bgcolor: '#ffffff', border: '1px solid rgba(226, 232, 240, 0.95)' }}
                        >
                          <InfoOutlinedIcon sx={{ fontSize: 16, mr: 0.6 }} />
                          Info
                        </Button>
                        <Button
                          size="small"
                          onClick={() => onAddAttachmentToMessage(message)}
                          sx={{ minWidth: 0, px: 1, color: '#64748b', textTransform: 'none', borderRadius: '999px', bgcolor: '#ffffff', border: '1px solid rgba(226, 232, 240, 0.95)' }}
                        >
                          <NoteAddOutlinedIcon sx={{ fontSize: 16, mr: 0.6 }} />
                          Attach
                        </Button>
                        {mine ? (
                          <Button
                            size="small"
                            onClick={() => onEditMessage(message)}
                            sx={{ minWidth: 0, px: 1, color: '#64748b', textTransform: 'none', borderRadius: '999px', bgcolor: '#ffffff', border: '1px solid rgba(226, 232, 240, 0.95)' }}
                          >
                            <EditOutlinedIcon sx={{ fontSize: 16, mr: 0.6 }} />
                            Edit
                          </Button>
                        ) : null}
                        {mine ? (
                          <Button
                            size="small"
                            onClick={() => onDeleteMessage(message)}
                            sx={{ minWidth: 0, px: 1, color: '#ef4444', textTransform: 'none', borderRadius: '999px', bgcolor: '#ffffff', border: '1px solid rgba(254, 226, 226, 0.95)' }}
                          >
                            <DeleteOutlineRoundedIcon sx={{ fontSize: 16, mr: 0.6 }} />
                            Delete
                          </Button>
                        ) : null}
                        {mine ? (
                          <Button
                            size="small"
                            onClick={() => onDeleteForEveryone(message)}
                            sx={{ minWidth: 0, px: 1, color: '#ef4444', textTransform: 'none', borderRadius: '999px', bgcolor: '#ffffff', border: '1px solid rgba(254, 226, 226, 0.95)' }}
                          >
                            Delete all
                          </Button>
                        ) : null}
                      </Stack>
                    </Box>
                  </Stack>
                </Box>
              </React.Fragment>
            )
          })}

          {Object.keys(typingUsers).length > 0 ? (
            <Typography sx={{ color: '#94a3b8', fontSize: 13, fontStyle: 'italic', px: 1 }}>
              {Object.values(typingUsers).map((item) => item.display_name || item.username || `User #${item.id}`).join(', ')} đang nhập...
            </Typography>
          ) : null}

          {!hasConversation ? (
            <Box sx={{ flex: 1, display: 'grid', placeItems: 'center' }}>
              <Typography sx={{ color: '#94a3b8', fontSize: 15, fontWeight: 600 }}>
                Select a conversation to start chatting.
              </Typography>
            </Box>
          ) : null}
        </Stack>

        {hasConversation ? (
          <Box sx={{ px: { xs: 1.4, md: 2.1 }, pb: { xs: 1.4, md: 2 } }}>
            <ConversationComposerBlock
              darkMode={false}
              conversation={conversation}
              participants={participants}
              isOwner={isOwner}
              isOwnerOrAdmin={isOwnerOrAdmin}
              user={user}
              newParticipantIdsInput={newParticipantIdsInput}
              onNewParticipantIdsInputChange={onNewParticipantIdsInputChange}
              onAddParticipants={onAddParticipants}
              onRemoveParticipant={onRemoveParticipant}
              onUpdateParticipantRole={onUpdateParticipantRole}
              composerText={composerText}
              onComposerTextChange={onComposerTextChange}
              onSendMessage={onSendMessage}
              onAttachToComposer={onAttachToComposer}
              composerAttachment={composerAttachment}
              onClearComposerAttachment={onClearComposerAttachment}
              composerType={composerType}
              onComposerTypeChange={onComposerTypeChange}
              sending={sending}
            />
          </Box>
        ) : null}
      </Box>
    </Stack>
  )
}
