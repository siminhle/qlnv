import ArrowForwardRoundedIcon from '@mui/icons-material/ArrowForwardRounded'
import CalendarTodayOutlinedIcon from '@mui/icons-material/CalendarTodayOutlined'
import EventBusyOutlinedIcon from '@mui/icons-material/EventBusyOutlined'
import MoreVertRoundedIcon from '@mui/icons-material/MoreVertRounded'
import PendingActionsRoundedIcon from '@mui/icons-material/PendingActionsRounded'
import PeopleAltOutlinedIcon from '@mui/icons-material/PeopleAltOutlined'
import TaskAltRoundedIcon from '@mui/icons-material/TaskAltRounded'
import React from 'react'
import { attendanceApi } from '../../js/api/attendanceApi.js'
import { employeesApi } from '../../js/api/employeesApi.js'
import { tasksApi } from '../../js/api/tasksApi.js'
import { toApiError } from '../../js/api/response.js'
import { useAuth } from '../../js/context/AuthContext.jsx'

const MANAGE_ROLES = new Set(['super_admin', 'hr_admin', 'manager'])

const CHART_COLORS = {
  todo: '#3b82f6',
  in_progress: '#fbbf24',
  done: '#4ade80',
  cancelled: '#f87171',
}

const PRIORITY_STYLES = {
  low: 'bg-[#e7f0ff] text-[#2563eb]',
  medium: 'bg-[#fff4d9] text-[#d97706]',
  high: 'bg-[#ffe2e2] text-[#ef4444]',
  urgent: 'bg-[#efe5ff] text-[#7c3aed]',
}

const STATUS_STYLES = {
  todo: 'text-[#64748b]',
  in_progress: 'text-[#2563eb]',
  done: 'text-[#16a34a]',
  cancelled: 'text-[#ef4444]',
}

const CARD_META = [
  {
    key: 'primary',
    label: {
      manage: 'Total Employees',
      user: 'My Tasks',
    },
    helper: {
      manage: 'Tổng số nhân viên',
      user: 'Tổng số nhiệm vụ của bạn',
    },
    color: '#2563eb',
    soft: '#e8f0ff',
    spark: '#2563eb',
    icon: PeopleAltOutlinedIcon,
  },
  {
    key: 'secondary',
    label: {
      manage: 'On Leave',
      user: 'In Progress',
    },
    helper: {
      manage: 'Đang nghỉ phép',
      user: 'Nhiệm vụ đang làm',
    },
    color: '#22c55e',
    soft: '#e8fbef',
    spark: '#22c55e',
    icon: EventBusyOutlinedIcon,
  },
  {
    key: 'tertiary',
    label: {
      manage: 'Open Tasks',
      user: 'Due Soon',
    },
    helper: {
      manage: 'Nhiệm vụ đang mở',
      user: 'Sắp tới hạn trong 7 ngày',
    },
    color: '#f59e0b',
    soft: '#fff4df',
    spark: '#f59e0b',
    icon: PendingActionsRoundedIcon,
  },
  {
    key: 'quaternary',
    label: {
      manage: 'Completed Tasks',
      user: 'Completed Tasks',
    },
    helper: {
      manage: 'Nhiệm vụ đã hoàn thành',
      user: 'Nhiệm vụ đã hoàn thành',
    },
    color: '#8b5cf6',
    soft: '#f1eafe',
    spark: '#8b5cf6',
    icon: TaskAltRoundedIcon,
  },
]

const monthRange = () => {
  const now = new Date()
  const from = new Date(now.getFullYear(), now.getMonth(), 1)
  const to = new Date(now.getFullYear(), now.getMonth() + 1, 0)

  return {
    from: from.toISOString().slice(0, 10),
    to: to.toISOString().slice(0, 10),
  }
}

const formatDueDate = (value) => {
  if (!value) {
    return 'No due date'
  }

  const date = new Date(value)
  if (Number.isNaN(date.getTime())) {
    return 'No due date'
  }

  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
}

const formatLongDate = (value) => {
  const date = new Date(value)

  return date.toLocaleDateString('vi-VN', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })
}

const isDueSoon = (value) => {
  if (!value) {
    return false
  }

  const due = new Date(value)
  if (Number.isNaN(due.getTime())) {
    return false
  }

  const now = new Date()
  const diffDays = (due.getTime() - now.getTime()) / (1000 * 60 * 60 * 24)
  return diffDays >= 0 && diffDays <= 7
}

const toAttendancePercent = (value) => {
  const parsed = Number.parseInt(String(value || '0').replace('%', ''), 10)
  return Number.isFinite(parsed) ? Math.max(0, Math.min(parsed, 100)) : 0
}

const humanizeStatus = (status) => status?.replace(/_/g, ' ') || 'unknown'

const buildDonutGradient = (chartData) => {
  const total = chartData.reduce((sum, item) => sum + item.value, 0)

  if (total <= 0) {
    return 'conic-gradient(#e5e7eb 0deg 360deg)'
  }

  let current = 0
  const segments = chartData.map((item) => {
    const degrees = (item.value / total) * 360
    const start = current
    const end = current + degrees
    current = end
    return `${CHART_COLORS[item.key]} ${start}deg ${end}deg`
  })

  return `conic-gradient(${segments.join(', ')})`
}

const sparklinePath = 'M4 28 C14 30, 20 18, 28 20 S42 32, 56 10'

function StatCard({ color, helper, icon: Icon, label, loading, soft, spark, value }) {
  return (
    <div className="relative overflow-hidden rounded-[24px] border border-[#e6edf7] bg-white p-6 shadow-[0_16px_40px_rgba(15,23,42,0.05)]">
      <div className="flex items-start justify-between gap-4">
        <div
          className="flex h-14 w-14 items-center justify-center rounded-[18px]"
          style={{ backgroundColor: soft, color }}
        >
          <Icon sx={{ fontSize: 30 }} />
        </div>
        <svg width="74" height="38" viewBox="0 0 60 34" className="mt-8 shrink-0">
          <path
            d={sparklinePath}
            fill="none"
            stroke={spark}
            strokeLinecap="round"
            strokeWidth="2.3"
          />
        </svg>
      </div>

      <div className="mt-5">
        <p className="text-[13px] font-bold uppercase tracking-[0.16em] text-[#7b8ba7]">{label}</p>
        <p className="mt-2 text-[44px] font-black leading-none tracking-[-0.06em] text-[#0f172a]">
          {loading ? '...' : value}
        </p>
        <p className="mt-2 text-[15px] font-medium text-[#64748b]">{helper}</p>
      </div>
    </div>
  )
}

function PanelFrame({ action, children, subtitle, title }) {
  return (
    <div className="rounded-[28px] border border-[#e6edf7] bg-white p-7 shadow-[0_16px_40px_rgba(15,23,42,0.05)]">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h3 className="text-[18px] font-extrabold tracking-[-0.03em] text-[#111827]">{title}</h3>
          <p className="mt-1 text-[14px] text-[#6b7b95]">{subtitle}</p>
        </div>
        {action}
      </div>
      {children}
    </div>
  )
}

export default function DashboardPage() {
  const { user } = useAuth()
  const [loading, setLoading] = React.useState(true)
  const [error, setError] = React.useState('')
  const [stats, setStats] = React.useState({
    totalEmployees: 0,
    leaveEmployees: 0,
    openTasks: 0,
    doneTasks: 0,
    myTasks: 0,
    myInProgress: 0,
    myDueSoon: 0,
    myDone: 0,
    attendanceHealth: '0%',
    statusCounts: { todo: 0, in_progress: 0, done: 0, cancelled: 0 },
  })
  const [recentTasks, setRecentTasks] = React.useState([])

  const isManageRole = MANAGE_ROLES.has(user?.role)

  React.useEffect(() => {
    const loadDashboard = async () => {
      try {
        setLoading(true)
        setError('')

        const { from, to } = monthRange()

        if (isManageRole) {
          const [employeesTotal, employeesLeave, todoData, progressData, doneData, cancelledData, taskFeed, reportData] = await Promise.all([
            employeesApi.list({ per_page: 1 }),
            employeesApi.list({ employment_status: 'leave', per_page: 1 }),
            tasksApi.list({ status: 'todo', per_page: 1 }),
            tasksApi.list({ status: 'in_progress', per_page: 1 }),
            tasksApi.list({ status: 'done', per_page: 1 }),
            tasksApi.list({ status: 'cancelled', per_page: 1 }),
            tasksApi.list({ per_page: 8 }),
            attendanceApi.report({ from, to }),
          ])

          const todoCount = Number(todoData?.meta?.total || 0)
          const inProgressCount = Number(progressData?.meta?.total || 0)
          const doneCount = Number(doneData?.meta?.total || 0)
          const cancelledCount = Number(cancelledData?.meta?.total || 0)

          const reportRows = Array.isArray(reportData?.summary) ? reportData.summary : []
          const totalWorkDays = reportRows.reduce((sum, row) => sum + Number(row.work_days || 0), 0)
          const totalLateDays = reportRows.reduce((sum, row) => sum + Number(row.late_days || 0), 0)
          const attendanceHealth = totalWorkDays > 0 ? `${Math.max(0, Math.round(((totalWorkDays - totalLateDays) / totalWorkDays) * 100))}%` : '0%'

          setStats({
            totalEmployees: Number(employeesTotal?.meta?.total || 0),
            leaveEmployees: Number(employeesLeave?.meta?.total || 0),
            openTasks: todoCount + inProgressCount,
            doneTasks: doneCount,
            myTasks: 0,
            myInProgress: 0,
            myDueSoon: 0,
            myDone: 0,
            attendanceHealth,
            statusCounts: {
              todo: todoCount,
              in_progress: inProgressCount,
              done: doneCount,
              cancelled: cancelledCount,
            },
          })

          setRecentTasks(Array.isArray(taskFeed?.items) ? taskFeed.items : [])
          return
        }

        const [myTasksData, myLogs] = await Promise.all([
          tasksApi.list({ per_page: 100 }),
          attendanceApi.myLogs({ from, to }),
        ])

        const taskItems = Array.isArray(myTasksData?.items) ? myTasksData.items : []
        const inProgressCount = taskItems.filter((task) => task.status === 'in_progress').length
        const doneCount = taskItems.filter((task) => task.status === 'done').length
        const dueSoonCount = taskItems.filter((task) => isDueSoon(task.due_at)).length

        const logItems = Array.isArray(myLogs) ? myLogs : []
        const onTimeDays = logItems.filter((log) => Number(log.late_minutes || 0) === 0 && log.check_in_at && log.check_out_at).length
        const completeDays = logItems.filter((log) => log.check_in_at && log.check_out_at).length
        const attendanceHealth = completeDays > 0 ? `${Math.round((onTimeDays / completeDays) * 100)}%` : '0%'

        setStats({
          totalEmployees: 0,
          leaveEmployees: 0,
          openTasks: 0,
          doneTasks: 0,
          myTasks: taskItems.length,
          myInProgress: inProgressCount,
          myDueSoon: dueSoonCount,
          myDone: doneCount,
          attendanceHealth,
          statusCounts: {
            todo: taskItems.filter((task) => task.status === 'todo').length,
            in_progress: inProgressCount,
            done: doneCount,
            cancelled: taskItems.filter((task) => task.status === 'cancelled').length,
          },
        })
        setRecentTasks(taskItems.slice(0, 8))
      } catch (rawError) {
        const apiError = toApiError(rawError, 'Could not fetch dashboard data')
        setError(apiError.message)
      } finally {
        setLoading(false)
      }
    }

    loadDashboard()
  }, [isManageRole])

  const chartData = [
    { key: 'todo', label: 'To Do', value: stats.statusCounts.todo },
    { key: 'in_progress', label: 'In Progress', value: stats.statusCounts.in_progress },
    { key: 'done', label: 'Done', value: stats.statusCounts.done },
    { key: 'cancelled', label: 'Cancelled', value: stats.statusCounts.cancelled },
  ]

  const dashboardCards = [
    { value: isManageRole ? stats.totalEmployees : stats.myTasks },
    { value: isManageRole ? stats.leaveEmployees : stats.myInProgress },
    { value: isManageRole ? stats.openTasks : stats.myDueSoon },
    { value: isManageRole ? stats.doneTasks : stats.myDone },
  ]

  const deadlineTasks = recentTasks
    .filter((task) => task.due_at)
    .sort((a, b) => new Date(a.due_at).getTime() - new Date(b.due_at).getTime())
    .slice(0, 4)

  const totalPipelineTasks = chartData.reduce((sum, item) => sum + item.value, 0)
  const attendancePercent = toAttendancePercent(stats.attendanceHealth)
  const attendanceStatus = attendancePercent >= 85
    ? { label: 'EXCELLENT', tone: 'bg-[#e8fbef] text-[#16a34a]' }
    : attendancePercent >= 60
      ? { label: 'GOOD STANDING', tone: 'bg-[#eef4ff] text-[#2563eb]' }
      : { label: 'NEEDS ATTENTION', tone: 'bg-[#ffe4e4] text-[#ef4444]' }

  return (
    <main className="px-4 py-4 md:px-7 md:py-6">
      <div className="mx-auto max-w-[1380px] space-y-7">
        <section className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
          <div>
            <h1 className="text-[30px] font-black tracking-[-0.05em] text-[#111827] md:text-[38px]">
              Welcome back, {user?.display_name || user?.username || 'User'} <span className="align-middle text-[28px]">👋</span>
            </h1>
            <p className="mt-2 text-[17px] text-[#64748b]">Here&apos;s what&apos;s happening with your team today.</p>
          </div>

          <div className="inline-flex items-center gap-3 self-start rounded-[18px] border border-[#dfe7f2] bg-white px-5 py-3 text-[15px] font-semibold text-[#52627f] shadow-[0_10px_28px_rgba(15,23,42,0.05)]">
            <CalendarTodayOutlinedIcon sx={{ fontSize: 18 }} />
            <span className="capitalize">{formatLongDate(Date.now())}</span>
          </div>
        </section>

        <section className="grid grid-cols-1 gap-6 xl:grid-cols-4 md:grid-cols-2">
          {CARD_META.map((card, index) => (
            <StatCard
              key={card.key}
              color={card.color}
              helper={isManageRole ? card.helper.manage : card.helper.user}
              icon={card.icon}
              label={isManageRole ? card.label.manage : card.label.user}
              loading={loading}
              soft={card.soft}
              spark={card.spark}
              value={dashboardCards[index].value}
            />
          ))}
        </section>

        {error ? (
          <section className="rounded-[22px] border border-[#ffd7d7] bg-[#fff0f0] px-5 py-4 text-sm font-semibold text-[#b42318]">
            {error}
          </section>
        ) : null}

        <section className="grid grid-cols-1 gap-6 xl:grid-cols-[1.15fr_0.85fr]">
          <PanelFrame
            title="Task Pipeline"
            subtitle="Real-time count by task status"
            action={<MoreVertRoundedIcon sx={{ color: '#94a3b8', fontSize: 22 }} />}
          >
            <div className="mt-8 flex flex-col gap-8 lg:flex-row lg:items-center lg:justify-between">
              <div className="flex justify-center lg:w-[48%]">
                <div
                  className="relative h-[214px] w-[214px] rounded-full"
                  style={{ background: buildDonutGradient(chartData) }}
                >
                  <div className="absolute inset-[20px] flex flex-col items-center justify-center rounded-full bg-white shadow-[inset_0_0_0_1px_rgba(226,232,240,0.8)]">
                    <span className="text-[54px] font-black tracking-[-0.08em] text-[#0f172a]">
                      {loading ? '...' : totalPipelineTasks}
                    </span>
                    <span className="mt-1 text-[15px] font-medium text-[#64748b]">Tổng nhiệm vụ</span>
                  </div>
                </div>
              </div>

              <div className="grid flex-1 gap-5 sm:grid-cols-2 lg:grid-cols-1">
                {chartData.map((item) => (
                  <div key={item.key} className="flex items-center gap-4">
                    <span
                      className="h-3.5 w-3.5 rounded-full"
                      style={{ backgroundColor: CHART_COLORS[item.key] }}
                    />
                    <div className="min-w-0">
                      <div className="flex items-end gap-2">
                        <span className="text-[28px] font-black leading-none tracking-[-0.05em] text-[#111827]">
                          {loading ? '...' : item.value}
                        </span>
                        <span className="text-[13px] font-bold uppercase tracking-[0.18em] text-[#7b8ba7]">
                          {item.label}
                        </span>
                      </div>
                      <p className="mt-1 text-[14px] text-[#64748b]">
                        {item.value === 0 ? 'Chưa có nhiệm vụ' : `${Math.round((item.value / Math.max(totalPipelineTasks, 1)) * 100)}% tổng số nhiệm vụ`}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </PanelFrame>

          <PanelFrame
            title="Attendance Health"
            subtitle="On-time attendance score this month"
            action={<MoreVertRoundedIcon sx={{ color: '#94a3b8', fontSize: 22 }} />}
          >
            <div className="mt-8 flex flex-col gap-8 lg:flex-row lg:items-center">
              <div className="flex justify-center lg:w-[52%]">
                <div
                  className="relative h-[214px] w-[214px] rounded-full"
                  style={{
                    background: `conic-gradient(#2563eb 0deg ${attendancePercent * 3.6}deg, #edf1f7 ${attendancePercent * 3.6}deg 360deg)`,
                  }}
                >
                  <div className="absolute inset-[18px] flex items-center justify-center rounded-full bg-white shadow-[inset_0_0_0_1px_rgba(226,232,240,0.8)]">
                    <span className="text-[58px] font-black tracking-[-0.08em] text-[#0f172a]">
                      {loading ? '...' : stats.attendanceHealth}
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex-1">
                <span className={`inline-flex rounded-full px-4 py-2 text-[13px] font-extrabold tracking-[0.08em] ${attendanceStatus.tone}`}>
                  {attendanceStatus.label}
                </span>
                <p className="mt-6 text-[16px] leading-8 text-[#64748b]">
                  Calculated from monthly attendance logs and late-day ratio.
                </p>
              </div>
            </div>
          </PanelFrame>
        </section>

        <section className="grid grid-cols-1 gap-6 xl:grid-cols-2">
          <PanelFrame
            title="Recent Tasks"
            subtitle="Latest task activity from your live feed"
            action={
              <button
                className="inline-flex items-center gap-1 rounded-[14px] border border-[#dfe7f2] px-3 py-2 text-[14px] font-semibold text-[#2563eb]"
                onClick={() => {
                  window.location.href = '/tasks'
                }}
                type="button"
              >
                Xem tất cả
                <ArrowForwardRoundedIcon sx={{ fontSize: 16 }} />
              </button>
            }
          >
            <div className="mt-6 space-y-2">
              {loading ? <p className="px-1 py-6 text-sm text-[#64748b]">Loading tasks...</p> : null}
              {!loading && recentTasks.length === 0 ? <p className="px-1 py-6 text-sm text-[#64748b]">No recent tasks.</p> : null}
              {!loading
                ? recentTasks.slice(0, 5).map((task) => {
                    const badgeClass = PRIORITY_STYLES[task.priority] || PRIORITY_STYLES.medium
                    const statusClass = STATUS_STYLES[task.status] || STATUS_STYLES.todo

                    return (
                      <div
                        key={task.id}
                        className="flex items-center justify-between gap-4 rounded-[18px] border border-[#eef2f7] px-4 py-4 transition-colors hover:bg-[#fbfdff]"
                      >
                        <div className="flex min-w-0 items-center gap-3">
                          <div className="flex h-11 w-11 items-center justify-center rounded-[14px] bg-[#edf4ff] text-[#2563eb]">
                            <PendingActionsRoundedIcon sx={{ fontSize: 22 }} />
                          </div>
                          <div className="min-w-0">
                            <p className="truncate text-[16px] font-bold tracking-[-0.03em] text-[#111827]">{task.title}</p>
                            <p className={`mt-1 truncate text-[13px] font-medium capitalize ${statusClass}`}>
                              {humanizeStatus(task.status)} • {task.priority} priority
                            </p>
                          </div>
                        </div>
                        <div className="flex shrink-0 items-center gap-3">
                          <span className={`rounded-full px-3 py-1 text-[12px] font-bold ${badgeClass}`}>
                            {task.priority ? `${task.priority.charAt(0).toUpperCase()}${task.priority.slice(1)}` : 'Medium'}
                          </span>
                          <span className="text-[13px] font-semibold text-[#64748b]">{formatDueDate(task.due_at)}</span>
                        </div>
                      </div>
                    )
                  })
                : null}
            </div>
          </PanelFrame>

          <PanelFrame
            title="Upcoming Deadlines"
            subtitle="Nearest due dates across active work"
            action={
              <button
                className="inline-flex items-center gap-1 rounded-[14px] border border-[#dfe7f2] px-3 py-2 text-[14px] font-semibold text-[#2563eb]"
                onClick={() => {
                  window.location.href = '/tasks'
                }}
                type="button"
              >
                Xem tất cả
                <ArrowForwardRoundedIcon sx={{ fontSize: 16 }} />
              </button>
            }
          >
            <div className="mt-6 space-y-3">
              {loading ? <p className="px-1 py-6 text-sm text-[#64748b]">Loading deadlines...</p> : null}
              {!loading && deadlineTasks.length === 0 ? <p className="px-1 py-6 text-sm text-[#64748b]">No upcoming deadlines.</p> : null}
              {!loading
                ? deadlineTasks.map((task) => (
                    <div
                      key={task.id}
                      className="flex items-center justify-between gap-4 rounded-[18px] border border-[#eef2f7] px-4 py-4 transition-colors hover:bg-[#fbfdff]"
                    >
                      <div className="min-w-0">
                        <p className="truncate text-[16px] font-bold tracking-[-0.03em] text-[#111827]">{task.title}</p>
                        <p className="mt-1 text-[13px] font-medium text-[#64748b]">Due {formatDueDate(task.due_at)}</p>
                      </div>
                      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[14px] border border-[#dfe7f2] bg-[#f8fbff] text-[#2563eb]">
                        <CalendarTodayOutlinedIcon sx={{ fontSize: 19 }} />
                      </div>
                    </div>
                  ))
                : null}
            </div>
          </PanelFrame>
        </section>
      </div>
    </main>
  )
}
