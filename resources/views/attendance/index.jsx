import React from 'react'
import { attendanceApi } from '../../js/api/attendanceApi.js'
import { employeesApi } from '../../js/api/employeesApi.js'
import { toApiError } from '../../js/api/response.js'
import { useAuth } from '../../js/context/AuthContext.jsx'

const PERSONAL_ROLES = new Set(['employee', 'manager', 'hr_admin'])
const HISTORY_WINDOW_DAYS = 90

const PERSONAL_VIEW_META = {
  dashboard: {
    label: 'Dashboard',
    icon: 'grid_view',
  },
  history: {
    label: 'Lịch',
    icon: 'calendar_month',
  },
}

const STATUS_META = {
  on_time: {
    label: 'Đúng giờ',
    pillClassName: 'border border-[#d5f0d4] bg-[#f5fff4] text-[#5ac55d]',
    accentClassName: 'text-[#5ac55d]',
  },
  late: {
    label: 'Muộn',
    pillClassName: 'border border-[#f7d7a8] bg-[#fff4df] text-[#e7a33f]',
    accentClassName: 'text-[#5ac55d]',
  },
  checked_in: {
    label: 'Đang làm việc',
    pillClassName: 'border border-[#cfdcff] bg-[#eef3ff] text-[#4b7bf7]',
    accentClassName: 'text-[#5ac55d]',
  },
  absent: {
    label: 'Vắng',
    pillClassName: 'border border-[#f3cdcd] bg-[#fff0f0] text-[#ea6060]',
    accentClassName: 'text-[#ea6060]',
  },
  pending: {
    label: 'Chưa chấm công',
    pillClassName: 'border border-[#d8dee9] bg-[#f8fafc] text-[#64748b]',
    accentClassName: 'text-[#64748b]',
  },
}

const ROLE_META = {
  employee: {
    label: 'Nhân viên',
    chipClassName: 'bg-[#eef3ff] text-[#4b7bf7]',
  },
  manager: {
    label: 'Quản lý',
    chipClassName: 'bg-[#eefbf1] text-[#35a84b]',
  },
  hr_admin: {
    label: 'HR Admin',
    chipClassName: 'bg-[#fff6e8] text-[#d18d1f]',
  },
}

const DEFAULT_SHIFT_FALLBACK = {
  name: 'Ca hành chính',
  start_time: '08:30:00',
  end_time: '18:00:00',
}

const getTodayISO = () => new Date().toISOString().slice(0, 10)

const toDateOnly = (value) => String(value || '').slice(0, 10)

const parseDateValue = (value) => {
  if (!value) {
    return null
  }

  if (value instanceof Date) {
    return Number.isNaN(value.getTime()) ? null : value
  }

  const normalized = String(value).includes('T') ? String(value) : String(value).replace(' ', 'T')
  const parsed = new Date(normalized)

  if (!Number.isNaN(parsed.getTime())) {
    return parsed
  }

  const fallback = new Date(String(value).replace(' ', 'T').replace(/\.\d+$/, ''))
  return Number.isNaN(fallback.getTime()) ? null : fallback
}

const getCurrentMonthValue = () => {
  const now = new Date()
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`
}

const getMonthRange = (monthValue) => {
  const [yearPart, monthPart] = String(monthValue || getCurrentMonthValue()).split('-')
  const year = Number(yearPart)
  const monthIndex = Number(monthPart) - 1

  if (!year || Number.isNaN(monthIndex) || monthIndex < 0 || monthIndex > 11) {
    return {
      from: getTodayISO(),
      to: getTodayISO(),
    }
  }

  const from = new Date(year, monthIndex, 1)
  const to = new Date(year, monthIndex + 1, 0)

  return {
    from: from.toISOString().slice(0, 10),
    to: to.toISOString().slice(0, 10),
  }
}

const getHistoryWindowStart = () => {
  const date = new Date()
  date.setDate(date.getDate() - HISTORY_WINDOW_DAYS)
  return date.toISOString().slice(0, 10)
}

const formatDisplayDate = (value) => {
  if (!value) {
    return '—'
  }

  const date = parseDateValue(value)
  if (!date) {
    return value
  }

  return date.toLocaleDateString('vi-VN')
}

const formatLongDisplayDate = (value) => {
  if (!value) {
    return '—'
  }

  const date = parseDateValue(value)
  if (!date) {
    return value
  }

  return date.toLocaleDateString('vi-VN', {
    weekday: 'long',
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  })
}

const formatTimeValue = (value) => {
  if (!value) {
    return '--:--'
  }

  const date = parseDateValue(value)
  if (!date) {
    return '--:--'
  }

  return date.toLocaleTimeString('vi-VN', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  })
}

const formatShiftTime = (value) => String(value || '').slice(0, 5) || '--:--'

const formatDurationFromMinutes = (minutes) => {
  const numericMinutes = Number(minutes || 0)
  if (!numericMinutes) {
    return '--:--'
  }

  const hours = Math.floor(numericMinutes / 60)
  const restMinutes = numericMinutes % 60

  if (!hours) {
    return `${restMinutes}m`
  }

  return `${hours}h ${restMinutes}m`
}

const formatTimerValue = (seconds) => {
  const numericSeconds = Math.max(0, Number(seconds || 0))
  const hours = Math.floor(numericSeconds / 3600)
  const minutes = Math.floor((numericSeconds % 3600) / 60)
  const restSeconds = numericSeconds % 60

  return [hours, minutes, restSeconds].map((part) => String(part).padStart(2, '0')).join(':')
}

const monthLabel = (monthValue) => {
  const [year, month] = String(monthValue || '').split('-')
  if (!year || !month) {
    return ''
  }

  return `${month}/${year}`
}

const deriveAssignmentStatus = (assignment, todayISO) => {
  const checkInAt = assignment?.log?.check_in_at
  const checkOutAt = assignment?.log?.check_out_at
  const workDate = toDateOnly(assignment?.work_date)
  const lateMinutes = Number(assignment?.log?.late_minutes || 0)

  if (checkInAt && !checkOutAt) {
    return 'checked_in'
  }

  if (checkInAt && checkOutAt) {
    return lateMinutes > 0 ? 'late' : 'on_time'
  }

  if (workDate && workDate < todayISO) {
    return 'absent'
  }

  return 'pending'
}

const normalizeAssignment = (assignment, todayISO) => {
  const status = deriveAssignmentStatus(assignment, todayISO)

  return {
    id: assignment.id,
    workDate: toDateOnly(assignment.work_date),
    shiftName: assignment.shift?.name || 'Ca làm việc',
    shiftWindow: `${formatShiftTime(assignment.shift?.start_time)}-${formatShiftTime(assignment.shift?.end_time)}`,
    checkInAt: assignment.log?.check_in_at || '',
    checkOutAt: assignment.log?.check_out_at || '',
    workMinutes: Number(assignment.log?.work_minutes || 0),
    lateMinutes: Number(assignment.log?.late_minutes || 0),
    status,
  }
}

const normalizeTeamLog = (log, employeeMap, todayISO) => {
  const employee = employeeMap[log.user_id] || {}
  const checkInDate = toDateOnly(log.check_in_at)
  const lateMinutes = Number(log.late_minutes || 0)

  let status = 'absent'
  if (log.check_in_at && !log.check_out_at) {
    status = 'checked_in'
  } else if (log.check_in_at && log.check_out_at) {
    status = lateMinutes > 0 ? 'late' : 'on_time'
  } else if (checkInDate >= todayISO) {
    status = 'pending'
  }

  return {
    id: log.id,
    userId: log.user_id,
    displayName: log.user?.display_name || employee.display_name || employee.username || 'Unknown User',
    role: employee.role || 'employee',
    workDate: checkInDate,
    shiftName: log.assignment?.shift?.name || 'Ca làm việc',
    checkInAt: log.check_in_at || '',
    checkOutAt: log.check_out_at || '',
    workMinutes: Number(log.work_minutes || 0),
    lateMinutes,
    status,
  }
}

const getInitials = (value) => {
  const trimmed = String(value || 'U').trim()
  return trimmed.slice(0, 1).toUpperCase()
}

const StatCard = ({ icon, iconClassName, value, label }) => (
  <div className="space-y-4">
    <div className={`flex h-16 w-16 items-center justify-center rounded-[22px] text-white shadow-sm ${iconClassName}`}>
      <span className="material-symbols-outlined text-[30px]" data-icon={icon}>
        {icon}
      </span>
    </div>
    <div className="space-y-1">
      <div className="text-[52px] font-black leading-none tracking-[-0.03em] text-[#1b2a4b]">{value}</div>
      <div className="text-[15px] font-medium text-[#6d7483]">{label}</div>
    </div>
  </div>
)

const StatusPill = ({ status }) => {
  const meta = STATUS_META[status] || STATUS_META.pending

  return (
    <span className={`inline-flex min-w-[88px] items-center justify-center rounded-full px-3 py-1.5 text-[14px] font-semibold ${meta.pillClassName}`}>
      {meta.label}
    </span>
  )
}

export default function AttendancePage() {
  const { user } = useAuth()
  const todayISO = React.useMemo(() => getTodayISO(), [])
  const currentMonth = React.useMemo(() => getCurrentMonthValue(), [])
  const [notice, setNotice] = React.useState('')
  const [loading, setLoading] = React.useState(true)
  const [actionLoading, setActionLoading] = React.useState(false)
  const [personalView, setPersonalView] = React.useState('dashboard')
  const [selectedRole, setSelectedRole] = React.useState('employee')
  const [selectedMonth, setSelectedMonth] = React.useState(currentMonth)
  const [tick, setTick] = React.useState(Date.now())
  const [defaultShift, setDefaultShift] = React.useState(null)
  const [personalData, setPersonalData] = React.useState({
    monthAssignments: [],
    historyAssignments: [],
  })
  const [adminData, setAdminData] = React.useState({
    logs: [],
    summary: [],
    employees: [],
  })

  const isSuperAdmin = user?.role === 'super_admin'
  const isPersonalRole = PERSONAL_ROLES.has(user?.role)

  const loadPersonalAttendance = React.useCallback(async () => {
    const monthRange = getMonthRange(currentMonth)

    try {
      setLoading(true)
      setNotice('')

      const [monthAssignments, historyAssignments, shiftsData] = await Promise.all([
        attendanceApi.myAssignments({ from: monthRange.from, to: monthRange.to }),
        attendanceApi.myAssignments({ from: getHistoryWindowStart(), to: todayISO }),
        attendanceApi.shifts(),
      ])

      const shiftItems = Array.isArray(shiftsData) ? shiftsData : []
      const preferredShift =
        shiftItems.find(
          (shift) =>
            shift?.name === DEFAULT_SHIFT_FALLBACK.name &&
            shift?.start_time === DEFAULT_SHIFT_FALLBACK.start_time &&
            shift?.end_time === DEFAULT_SHIFT_FALLBACK.end_time,
        ) || DEFAULT_SHIFT_FALLBACK

      setPersonalData({
        monthAssignments: Array.isArray(monthAssignments) ? monthAssignments : [],
        historyAssignments: Array.isArray(historyAssignments) ? historyAssignments : [],
      })
      setDefaultShift(preferredShift)
    } catch (rawError) {
      const apiError = toApiError(rawError, 'Không thể tải dữ liệu điểm danh')
      setNotice(apiError.message)
      setPersonalData({
        monthAssignments: [],
        historyAssignments: [],
      })
      setDefaultShift(null)
    } finally {
      setLoading(false)
    }
  }, [currentMonth, todayISO])

  const loadAdminAttendance = React.useCallback(async () => {
    const monthRange = getMonthRange(selectedMonth)

    try {
      setLoading(true)
      setNotice('')

      const [logsData, reportData, employeesData] = await Promise.all([
        attendanceApi.teamLogs({ from: monthRange.from, to: monthRange.to }),
        attendanceApi.report({ from: monthRange.from, to: monthRange.to }),
        employeesApi.list({ per_page: 100 }),
      ])

      setAdminData({
        logs: Array.isArray(logsData) ? logsData : [],
        summary: Array.isArray(reportData?.summary) ? reportData.summary : [],
        employees: Array.isArray(employeesData?.items) ? employeesData.items : [],
      })
    } catch (rawError) {
      const apiError = toApiError(rawError, 'Không thể tải lịch sử chấm công')
      setNotice(apiError.message)
      setAdminData({
        logs: [],
        summary: [],
        employees: [],
      })
    } finally {
      setLoading(false)
    }
  }, [selectedMonth])

  React.useEffect(() => {
    if (isSuperAdmin) {
      loadAdminAttendance()
      return
    }

    if (isPersonalRole) {
      loadPersonalAttendance()
      return
    }

    setLoading(false)
    setNotice('Bạn không có quyền truy cập khu vực điểm danh này.')
  }, [isPersonalRole, isSuperAdmin, loadAdminAttendance, loadPersonalAttendance])

  const monthRows = React.useMemo(() => {
    return personalData.monthAssignments
      .map((assignment) => normalizeAssignment(assignment, todayISO))
      .sort((left, right) => String(right.workDate || '').localeCompare(String(left.workDate || '')))
  }, [personalData.monthAssignments, todayISO])

  const historyRows = React.useMemo(() => {
    return personalData.historyAssignments
      .map((assignment) => normalizeAssignment(assignment, todayISO))
      .sort((left, right) => String(right.workDate || '').localeCompare(String(left.workDate || '')))
  }, [personalData.historyAssignments, todayISO])

  const todayAssignments = React.useMemo(() => {
    return personalData.monthAssignments.filter((assignment) => toDateOnly(assignment.work_date) === todayISO)
  }, [personalData.monthAssignments, todayISO])

  const currentAssignment = React.useMemo(() => {
    const activeAssignment = todayAssignments.find((assignment) => assignment.log?.check_in_at && !assignment.log?.check_out_at)
    if (activeAssignment) {
      return normalizeAssignment(activeAssignment, todayISO)
    }

    const pendingAssignment = todayAssignments.find((assignment) => !assignment.log?.check_in_at)
    if (pendingAssignment) {
      return normalizeAssignment(pendingAssignment, todayISO)
    }

    if (todayAssignments[0]) {
      return normalizeAssignment(todayAssignments[0], todayISO)
    }

    return {
      id: null,
      workDate: todayISO,
      shiftName: (defaultShift || DEFAULT_SHIFT_FALLBACK).name,
      shiftWindow: `${formatShiftTime((defaultShift || DEFAULT_SHIFT_FALLBACK).start_time)}-${formatShiftTime((defaultShift || DEFAULT_SHIFT_FALLBACK).end_time)}`,
      checkInAt: '',
      checkOutAt: '',
      workMinutes: 0,
      lateMinutes: 0,
      status: 'pending',
    }
  }, [defaultShift, todayAssignments, todayISO])

  const monthlyStats = React.useMemo(() => {
    const workedDays = monthRows.filter((row) => row.checkInAt).length
    const lateDays = monthRows.filter((row) => row.lateMinutes > 0).length
    const absentDays = monthRows.filter((row) => row.status === 'absent').length

    return {
      totalDays: monthRows.length,
      workedDays,
      lateDays,
      absentDays,
    }
  }, [monthRows])

  const recentRows = React.useMemo(() => historyRows.slice(0, 7), [historyRows])

  const workingSeconds = React.useMemo(() => {
    if (!currentAssignment) {
      return 0
    }

    if (currentAssignment.status === 'checked_in' && currentAssignment.checkInAt) {
      const checkInDate = parseDateValue(currentAssignment.checkInAt)
      if (!checkInDate) {
        return 0
      }

      const elapsed = Math.floor((tick - checkInDate.getTime()) / 1000)
      return Math.max(0, elapsed)
    }

    return Math.max(0, Number(currentAssignment.workMinutes || 0) * 60)
  }, [currentAssignment, tick])

  React.useEffect(() => {
    if (currentAssignment?.status !== 'checked_in') {
      return undefined
    }

    const intervalId = window.setInterval(() => {
      setTick(Date.now())
    }, 1000)

    return () => window.clearInterval(intervalId)
  }, [currentAssignment?.status])

  const handleManualClock = async () => {
    try {
      setActionLoading(true)
      setNotice('')

      const activeAssignment = todayAssignments.find((assignment) => assignment.log?.check_in_at && !assignment.log?.check_out_at)

      if (activeAssignment) {
        await attendanceApi.checkOut({ shift_assignment_id: activeAssignment.id })
        setNotice('Kết thúc công việc thành công.')
      } else {
        const pendingAssignment = todayAssignments.find((assignment) => !assignment.log?.check_in_at) || todayAssignments[0]

        if (pendingAssignment?.id) {
          await attendanceApi.checkIn({
            shift_assignment_id: pendingAssignment.id,
            check_in_method: 'manual',
          })
        } else {
          await attendanceApi.checkIn({
            check_in_method: 'manual',
          })
        }
        setNotice('Bắt đầu công việc thành công.')
      }

      await loadPersonalAttendance()
    } catch (rawError) {
      const apiError = toApiError(rawError, 'Không thể thực hiện thao tác chấm công')
      setNotice(apiError.message)
    } finally {
      setActionLoading(false)
    }
  }

  const employeeMap = React.useMemo(() => {
    return adminData.employees.reduce((lookup, employee) => {
      lookup[employee.id] = employee
      return lookup
    }, {})
  }, [adminData.employees])

  const adminRows = React.useMemo(() => {
    return adminData.logs
      .map((log) => normalizeTeamLog(log, employeeMap, todayISO))
      .filter((row) => row.role === selectedRole)
      .sort((left, right) => {
        const dateCompare = String(right.workDate || '').localeCompare(String(left.workDate || ''))
        if (dateCompare !== 0) {
          return dateCompare
        }

        return String(right.checkInAt || '').localeCompare(String(left.checkInAt || ''))
      })
  }, [adminData.logs, employeeMap, selectedRole, todayISO])

  const adminSummary = React.useMemo(() => {
    const matchedRows = adminData.summary.filter((row) => (employeeMap[row.user_id]?.role || 'employee') === selectedRole)

    return {
      employees: matchedRows.length,
      totalWorkDays: matchedRows.reduce((sum, row) => sum + Number(row.work_days || 0), 0),
      lateDays: matchedRows.reduce((sum, row) => sum + Number(row.late_days || 0), 0),
      totalHours: Math.floor(matchedRows.reduce((sum, row) => sum + Number(row.total_work_minutes || 0), 0) / 60),
    }
  }, [adminData.summary, employeeMap, selectedRole])

  if (!isSuperAdmin && !isPersonalRole) {
    return (
      <main className="mx-auto flex min-h-full w-full max-w-[1440px] px-6 py-8 lg:px-8">
        <div className="w-full rounded-[30px] border border-white/80 bg-white/90 p-8 shadow-[0_24px_80px_rgba(148,163,184,0.16)]">
          <h1 className="text-3xl font-black tracking-[-0.03em] text-[#18233b]">Điểm danh</h1>
          <p className="mt-3 text-sm text-[#6d7483]">{notice || 'Tài khoản hiện tại không có giao diện điểm danh phù hợp.'}</p>
        </div>
      </main>
    )
  }

  return (
    <main className="mx-auto flex min-h-full w-full max-w-[1440px] flex-col gap-6 px-6 py-8 lg:px-8">
      {isSuperAdmin ? (
        <>
          <div className="flex flex-col gap-4 xl:flex-row xl:items-end xl:justify-between">
            <div>
              <h1 className="text-[40px] font-black tracking-[-0.04em] text-[#202a44]">Lịch sử chấm công</h1>
              <p className="mt-2 text-[15px] text-[#6d7483]">Theo dõi lịch sử chấm công của từng role trong tháng {monthLabel(selectedMonth)}.</p>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <input
                type="month"
                value={selectedMonth}
                onChange={(event) => setSelectedMonth(event.target.value)}
                className="h-12 rounded-2xl border border-[#dde3f1] bg-white px-4 text-sm font-semibold text-[#202a44] shadow-sm outline-none"
              />
              <div className="inline-flex rounded-[24px] border border-[#e5eaf4] bg-white p-1.5 shadow-sm">
                {Object.keys(ROLE_META).map((role) => (
                  <button
                    key={role}
                    type="button"
                    onClick={() => setSelectedRole(role)}
                    className={`rounded-[18px] px-4 py-2 text-sm font-semibold transition ${
                      selectedRole === role ? 'bg-[#edf3ff] text-[#3f6ff3] shadow-sm' : 'text-[#6d7483]'
                    }`}
                  >
                    {ROLE_META[role].label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {notice ? (
            <div className="rounded-[24px] border border-[#fde0e0] bg-[#fff4f4] px-5 py-4 text-sm font-medium text-[#d14848]">{notice}</div>
          ) : null}

          <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-4">
            <div className="rounded-[30px] border border-white/80 bg-white/95 p-6 shadow-[0_24px_80px_rgba(148,163,184,0.14)]">
              <div className="text-sm font-semibold text-[#6d7483]">Nhân sự có log</div>
              <div className="mt-5 text-[46px] font-black leading-none tracking-[-0.04em] text-[#1b2a4b]">{adminSummary.employees}</div>
            </div>
            <div className="rounded-[30px] border border-white/80 bg-white/95 p-6 shadow-[0_24px_80px_rgba(148,163,184,0.14)]">
              <div className="text-sm font-semibold text-[#6d7483]">Tổng ngày công</div>
              <div className="mt-5 text-[46px] font-black leading-none tracking-[-0.04em] text-[#3f6ff3]">{adminSummary.totalWorkDays}</div>
            </div>
            <div className="rounded-[30px] border border-white/80 bg-white/95 p-6 shadow-[0_24px_80px_rgba(148,163,184,0.14)]">
              <div className="text-sm font-semibold text-[#6d7483]">Số lần đi muộn</div>
              <div className="mt-5 text-[46px] font-black leading-none tracking-[-0.04em] text-[#f2a53b]">{adminSummary.lateDays}</div>
            </div>
            <div className="rounded-[30px] border border-white/80 bg-white/95 p-6 shadow-[0_24px_80px_rgba(148,163,184,0.14)]">
              <div className="text-sm font-semibold text-[#6d7483]">Tổng giờ làm</div>
              <div className="mt-5 text-[46px] font-black leading-none tracking-[-0.04em] text-[#53c464]">{adminSummary.totalHours}</div>
            </div>
          </div>

          <section className="overflow-hidden rounded-[34px] border border-white/80 bg-white/95 shadow-[0_24px_80px_rgba(148,163,184,0.14)]">
            <div className="flex flex-col gap-3 border-b border-[#eef2f7] px-8 py-7 md:flex-row md:items-center md:justify-between">
              <div>
                <h2 className="text-[32px] font-black tracking-[-0.03em] text-[#202a44]">Danh sách lịch sử chấm công</h2>
                <p className="mt-1 text-sm text-[#6d7483]">Bảng lịch sử theo role đang chọn trong tháng {monthLabel(selectedMonth)}.</p>
              </div>
              <span className={`inline-flex w-fit rounded-full px-4 py-2 text-sm font-semibold ${ROLE_META[selectedRole].chipClassName}`}>
                {ROLE_META[selectedRole].label}
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="min-w-full border-collapse text-left">
                <thead>
                  <tr className="border-b border-[#eef2f7]">
                    {['Nhân viên', 'Role', 'Ngày', 'Vào', 'Ra', 'Thời gian', 'Trạng thái'].map((title) => (
                      <th key={title} className="px-8 py-5 text-[13px] font-black uppercase tracking-[0.18em] text-[#202a44]">
                        {title}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {loading ? (
                    <tr>
                      <td colSpan={7} className="px-8 py-7 text-sm text-[#6d7483]">
                        Đang tải lịch sử chấm công...
                      </td>
                    </tr>
                  ) : null}

                  {!loading && adminRows.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="px-8 py-7 text-sm text-[#6d7483]">
                        Không có lịch sử chấm công cho role đã chọn.
                      </td>
                    </tr>
                  ) : null}

                  {!loading
                    ? adminRows.map((row) => (
                        <tr key={row.id} className="border-b border-[#eef2f7] last:border-b-0">
                          <td className="px-8 py-6">
                            <div className="flex items-center gap-3">
                              <div className="flex h-11 w-11 items-center justify-center rounded-full bg-[#dfe8ff] text-lg font-bold text-[#3b5bb4]">
                                {getInitials(row.displayName)}
                              </div>
                              <div>
                                <div className="text-[18px] font-bold text-[#202a44]">{row.displayName}</div>
                                <div className="text-sm text-[#6d7483]">{row.shiftName}</div>
                              </div>
                            </div>
                          </td>
                          <td className="px-8 py-6">
                            <span className={`inline-flex rounded-full px-3 py-1 text-sm font-semibold ${ROLE_META[row.role]?.chipClassName || ROLE_META.employee.chipClassName}`}>
                              {ROLE_META[row.role]?.label || ROLE_META.employee.label}
                            </span>
                          </td>
                          <td className="px-8 py-6 text-[18px] font-semibold text-[#202a44]">{formatDisplayDate(row.workDate)}</td>
                          <td className="px-8 py-6 text-[18px] font-semibold text-[#5ac55d]">{formatTimeValue(row.checkInAt)}</td>
                          <td className="px-8 py-6 text-[18px] font-semibold text-[#ea6060]">{formatTimeValue(row.checkOutAt)}</td>
                          <td className="px-8 py-6 text-[18px] font-semibold text-[#202a44]">
                            {row.status === 'checked_in' ? 'Đang làm việc...' : formatDurationFromMinutes(row.workMinutes)}
                          </td>
                          <td className="px-8 py-6">
                            <StatusPill status={row.status} />
                          </td>
                        </tr>
                      ))
                    : null}
                </tbody>
              </table>
            </div>
          </section>
        </>
      ) : (
        <>
          <div className="flex flex-col gap-4 xl:flex-row xl:items-end xl:justify-between">
            <div>
              <h1 className="text-[40px] font-black tracking-[-0.04em] text-[#202a44]">Điểm danh</h1>
              <div className="mt-2 flex items-center gap-2 text-[15px] text-[#6d7483]">
                <span className="material-symbols-outlined text-[18px]" data-icon="home">
                  home
                </span>
                <span>/ Dashboard cá nhân</span>
              </div>
            </div>
            <div className="inline-flex w-fit rounded-[26px] border border-[#e5eaf4] bg-white p-2 shadow-[0_18px_40px_rgba(148,163,184,0.14)]">
              {Object.entries(PERSONAL_VIEW_META).map(([key, meta]) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setPersonalView(key)}
                  className={`inline-flex items-center gap-2 rounded-[20px] px-5 py-3 text-[15px] font-semibold transition ${
                    personalView === key ? 'bg-[#f2f6ff] text-[#4b6ff2] shadow-sm' : 'text-[#202a44]'
                  }`}
                >
                  <span className="material-symbols-outlined text-[20px]" data-icon={meta.icon}>
                    {meta.icon}
                  </span>
                  {meta.label}
                </button>
              ))}
            </div>
          </div>

          {notice ? (
            <div className="rounded-[24px] border border-[#dde6fb] bg-[#f5f8ff] px-5 py-4 text-sm font-medium text-[#365ecf]">{notice}</div>
          ) : null}

          {personalView === 'dashboard' ? (
            <>
              <section className="grid gap-6 xl:grid-cols-[minmax(0,1.45fr)_minmax(360px,1fr)]">
                <div className="rounded-[38px] border border-white/80 bg-white/95 shadow-[0_30px_90px_rgba(148,163,184,0.16)]">
                  <div className="h-full rounded-[38px] border-l-[6px] border-[#3f9b64] px-8 py-10 md:px-12 md:py-14">
                    <div className="flex h-full flex-col items-center justify-center text-center">
                      <h2 className="text-[28px] font-black tracking-[-0.03em] text-[#202a44]">Hôm nay, {formatDisplayDate(todayISO)}</h2>
                      <p className="mt-3 text-[15px] font-medium text-[#7b8191]">
                        {currentAssignment ? `${currentAssignment.shiftName} (${currentAssignment.shiftWindow})` : 'Sẵn sàng chấm công hôm nay'}
                      </p>

                      <div className="mt-14 text-[72px] font-black leading-none tracking-[0.08em] text-[#6d69d8] md:text-[78px]">
                        {formatTimerValue(workingSeconds)}
                      </div>

                      <div className="mt-7 flex items-center gap-2 text-[15px] text-[#6d7483]">
                        <span className="material-symbols-outlined text-[18px]" data-icon="directions_run">
                          directions_run
                        </span>
                        <span>Thời gian làm việc thực tế</span>
                      </div>

                      <div className="mt-10 grid gap-10 text-center sm:grid-cols-2">
                        <div>
                          <div className="text-[16px] font-black uppercase tracking-[0.12em] text-[#5b6271]">Vào</div>
                          <div className={`mt-4 text-[24px] font-black ${STATUS_META[currentAssignment?.status || 'pending'].accentClassName}`}>
                            {formatTimeValue(currentAssignment?.checkInAt)}
                          </div>
                        </div>
                        <div>
                          <div className="text-[16px] font-black uppercase tracking-[0.12em] text-[#5b6271]">Trạng thái</div>
                          <div className="mt-3">
                            <StatusPill status={currentAssignment?.status || 'pending'} />
                          </div>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={handleManualClock}
                        disabled={actionLoading}
                        className="mt-14 inline-flex min-h-[72px] min-w-[380px] max-w-full items-center justify-center gap-3 rounded-full border-[3px] border-[#df4c4c] px-8 text-[18px] font-black uppercase tracking-[0.03em] text-[#df4c4c] transition hover:bg-[#fff6f6] disabled:cursor-not-allowed disabled:border-[#d8dee9] disabled:text-[#94a3b8]"
                      >
                        <span className="material-symbols-outlined text-[22px]" data-icon={currentAssignment?.status === 'checked_in' ? 'logout' : 'login'}>
                          {currentAssignment?.status === 'checked_in' ? 'logout' : 'login'}
                        </span>
                        {actionLoading ? 'Đang xử lý...' : currentAssignment?.status === 'checked_in' ? 'Kết thúc công việc' : 'Bắt đầu công việc'}
                      </button>
                    </div>
                  </div>
                </div>

                <div className="rounded-[38px] border border-white/80 bg-white/95 px-8 py-9 shadow-[0_30px_90px_rgba(148,163,184,0.16)] md:px-10">
                  <h3 className="text-[28px] font-black tracking-[-0.03em] text-[#2b3560]">Thống kê tháng {monthLabel(currentMonth)}</h3>
                  <div className="mt-10 grid gap-10 sm:grid-cols-2">
                    <StatCard icon="calendar_month" iconClassName="bg-[#3f6ff3]" value={monthlyStats.totalDays} label="Tổng ngày công" />
                    <StatCard icon="check" iconClassName="bg-[#63cc4c]" value={monthlyStats.workedDays} label="Ngày đi làm" />
                    <StatCard icon="schedule" iconClassName="bg-[#f5b04a]" value={monthlyStats.lateDays} label="Số lần đi muộn" />
                    <StatCard icon="close" iconClassName="bg-[#ea6060]" value={monthlyStats.absentDays} label="Số ngày vắng" />
                  </div>
                </div>
              </section>

              <section className="overflow-hidden rounded-[34px] border border-white/80 bg-white/95 px-8 py-7 shadow-[0_30px_90px_rgba(148,163,184,0.16)]">
                <div className="flex flex-col gap-3 border-b border-[#eef2f7] pb-6 md:flex-row md:items-center md:justify-between">
                  <h2 className="text-[28px] font-black tracking-[-0.03em] text-[#2b3560]">Lịch sử 7 ngày gần nhất</h2>
                  <button
                    type="button"
                    onClick={() => setPersonalView('history')}
                    className="inline-flex items-center gap-2 text-[15px] font-semibold text-[#202a44]"
                  >
                    Xem tất cả
                    <span className="material-symbols-outlined text-[20px]" data-icon="arrow_right_alt">
                      arrow_right_alt
                    </span>
                  </button>
                </div>

                <div className="overflow-x-auto">
                  <table className="min-w-full border-collapse text-left">
                    <thead>
                      <tr className="border-b border-[#eef2f7]">
                        {['Ngày', 'Vào', 'Ra', 'Thời gian', 'Trạng thái'].map((title) => (
                          <th key={title} className="px-4 py-5 text-[13px] font-black uppercase tracking-[0.18em] text-[#202a44] first:pl-0 last:pr-0">
                            {title}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {loading ? (
                        <tr>
                          <td colSpan={5} className="px-4 py-7 text-sm text-[#6d7483] first:pl-0 last:pr-0">
                            Đang tải lịch sử chấm công...
                          </td>
                        </tr>
                      ) : null}

                      {!loading && recentRows.length === 0 ? (
                        <tr>
                          <td colSpan={5} className="px-4 py-7 text-sm text-[#6d7483] first:pl-0 last:pr-0">
                            Chưa có lịch sử chấm công gần đây.
                          </td>
                        </tr>
                      ) : null}

                      {!loading
                        ? recentRows.map((row) => (
                            <tr key={row.id} className="border-b border-[#eef2f7] last:border-b-0">
                              <td className="px-4 py-6 text-[18px] font-bold text-[#202a44] first:pl-0">{formatDisplayDate(row.workDate)}</td>
                              <td className="px-4 py-6 text-[18px] font-semibold text-[#5ac55d]">{formatTimeValue(row.checkInAt)}</td>
                              <td className="px-4 py-6 text-[18px] font-semibold text-[#ea6060]">{formatTimeValue(row.checkOutAt)}</td>
                              <td className="px-4 py-6 text-[18px] font-semibold text-[#202a44]">
                                {row.status === 'checked_in' ? 'Đang làm việc...' : formatDurationFromMinutes(row.workMinutes)}
                              </td>
                              <td className="px-4 py-6 last:pr-0">
                                <StatusPill status={row.status} />
                              </td>
                            </tr>
                          ))
                        : null}
                    </tbody>
                  </table>
                </div>
              </section>
            </>
          ) : (
            <section className="overflow-hidden rounded-[34px] border border-white/80 bg-white/95 shadow-[0_30px_90px_rgba(148,163,184,0.16)]">
              <div className="flex flex-col gap-3 border-b border-[#eef2f7] px-8 py-7 md:flex-row md:items-center md:justify-between">
                <div>
                  <h2 className="text-[32px] font-black tracking-[-0.03em] text-[#2b3560]">Lịch sử chấm công</h2>
                  <p className="mt-1 text-sm text-[#6d7483]">Hiển thị lịch sử chấm công cá nhân trong {HISTORY_WINDOW_DAYS} ngày gần nhất.</p>
                </div>
                <span className="rounded-full bg-[#f2f6ff] px-4 py-2 text-sm font-semibold text-[#4b6ff2]">{formatLongDisplayDate(todayISO)}</span>
              </div>

              <div className="overflow-x-auto px-8 pb-3">
                <table className="min-w-full border-collapse text-left">
                  <thead>
                    <tr className="border-b border-[#eef2f7]">
                      {['Ngày', 'Ca làm', 'Vào', 'Ra', 'Thời gian', 'Trạng thái'].map((title) => (
                        <th key={title} className="px-4 py-5 text-[13px] font-black uppercase tracking-[0.18em] text-[#202a44] first:pl-0 last:pr-0">
                          {title}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {loading ? (
                      <tr>
                        <td colSpan={6} className="px-4 py-7 text-sm text-[#6d7483] first:pl-0 last:pr-0">
                          Đang tải lịch sử chấm công...
                        </td>
                      </tr>
                    ) : null}

                    {!loading && historyRows.length === 0 ? (
                      <tr>
                        <td colSpan={6} className="px-4 py-7 text-sm text-[#6d7483] first:pl-0 last:pr-0">
                          Chưa có lịch sử chấm công trong khoảng thời gian này.
                        </td>
                      </tr>
                    ) : null}

                    {!loading
                      ? historyRows.map((row) => (
                          <tr key={row.id} className="border-b border-[#eef2f7] last:border-b-0">
                            <td className="px-4 py-6 text-[18px] font-bold text-[#202a44] first:pl-0">{formatDisplayDate(row.workDate)}</td>
                            <td className="px-4 py-6">
                              <div className="text-[18px] font-semibold text-[#202a44]">{row.shiftName}</div>
                              <div className="mt-1 text-sm text-[#6d7483]">{row.shiftWindow}</div>
                            </td>
                            <td className="px-4 py-6 text-[18px] font-semibold text-[#5ac55d]">{formatTimeValue(row.checkInAt)}</td>
                            <td className="px-4 py-6 text-[18px] font-semibold text-[#ea6060]">{formatTimeValue(row.checkOutAt)}</td>
                            <td className="px-4 py-6 text-[18px] font-semibold text-[#202a44]">
                              {row.status === 'checked_in' ? 'Đang làm việc...' : formatDurationFromMinutes(row.workMinutes)}
                            </td>
                            <td className="px-4 py-6 last:pr-0">
                              <StatusPill status={row.status} />
                            </td>
                          </tr>
                        ))
                      : null}
                  </tbody>
                </table>
              </div>
            </section>
          )}
        </>
      )}
    </main>
  )
}
