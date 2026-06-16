import { useState, useEffect, useCallback } from 'react'

// ── Auth Helpers ─────────────────────────────────────────────────────────────
const USERS_KEY = 'bepviet_users'
const SESSION_KEY = 'bepviet_session'

function getUsers() {
  try { return JSON.parse(localStorage.getItem(USERS_KEY) || '[]') } catch { return [] }
}
function saveUsers(users) {
  localStorage.setItem(USERS_KEY, JSON.stringify(users))
}
function getSession() {
  try { return JSON.parse(localStorage.getItem(SESSION_KEY) || 'null') } catch { return null }
}
function saveSession(user) {
  localStorage.setItem(SESSION_KEY, JSON.stringify(user))
}
function clearSession() {
  localStorage.removeItem(SESSION_KEY)
}

// ── Reviews (Testimonials) persistence ────────────────────────────────────────
const TESTIMONIALS_KEY = 'bepviet_testimonials'
function getStoredTestimonials() {
  try {
    const raw = localStorage.getItem(TESTIMONIALS_KEY)
    return raw ? JSON.parse(raw) : null
  } catch { return null }
}
function saveTestimonialsStorage(list) {
  localStorage.setItem(TESTIMONIALS_KEY, JSON.stringify(list))
}

// ── Orders persistence ─────────────────────────────────────────────────────────
const ORDERS_KEY = 'bepviet_orders'
function getStoredOrders() {
  try {
    const raw = localStorage.getItem(ORDERS_KEY)
    return raw ? JSON.parse(raw) : []
  } catch { return [] }
}
function saveOrdersStorage(list) {
  localStorage.setItem(ORDERS_KEY, JSON.stringify(list))
}

// ── Bookings (Đặt Bàn) persistence ───────────────────────────────────────────
const BOOKINGS_KEY = 'bepviet_bookings'
function getStoredBookings() {
  try {
    const raw = localStorage.getItem(BOOKINGS_KEY)
    return raw ? JSON.parse(raw) : []
  } catch { return [] }
}
function saveBookingsStorage(list) {
  localStorage.setItem(BOOKINGS_KEY, JSON.stringify(list))
}

// ── Price helpers ─────────────────────────────────────────────────────────────
function parsePrice(priceStr) {
  return parseInt(String(priceStr).replace(/[^\d]/g, ''), 10) || 0
}
function formatPrice(amount) {
  return amount.toLocaleString('vi-VN') + 'đ'
}

// ── Order status helpers ──────────────────────────────────────────────────────
const ORDER_STATUSES = ['Chờ xác nhận', 'Đang chuẩn bị', 'Đang giao', 'Hoàn thành', 'Đã hủy']
function statusBadgeClass(status) {
  switch (status) {
    case 'Hoàn thành': return 'bg-emerald-100 text-emerald-700'
    case 'Đang giao': return 'bg-blue-100 text-blue-700'
    case 'Đang chuẩn bị': return 'bg-amber-100 text-amber-700'
    case 'Đã hủy': return 'bg-red-100 text-red-700'
    default: return 'bg-orange-100 text-orange-700'
  }
}
function formatDateTime(iso) {
  try {
    return new Date(iso).toLocaleString('vi-VN', { dateStyle: 'short', timeStyle: 'short' })
  } catch { return '' }
}

const BOOKING_STATUSES = ['Chờ xác nhận', 'Đã xác nhận', 'Đã hủy']
function bookingStatusBadgeClass(status) {
  switch (status) {
    case 'Đã xác nhận': return 'bg-emerald-100 text-emerald-700'
    case 'Đã hủy': return 'bg-red-100 text-red-700'
    default: return 'bg-orange-100 text-orange-700'
  }
}

// Seed admin account if not exist
function seedAdmin() {
  const users = getUsers()
  if (!users.find(u => u.email === 'admin@bepviet.vn')) {
    users.push({ id: 1, name: 'Admin', email: 'admin@bepviet.vn', password: 'admin123', role: 'admin' })
    saveUsers(users)
  }
}

// ── Data ─────────────────────────────────────────────────────────────────────
const initialDishes = [
  { id: 1, name: 'Bò nướng sốt tiêu xanh', description: 'Thăn bò áp chảo vừa chín tới, ăn kèm khoai nghiền và sốt tiêu xanh đậm vị.', price: '329.000đ', tag: 'Best Seller', image: 'https://images.unsplash.com/photo-1600891964599-f61ba0e24092?auto=format&fit=crop&w=1200&q=80' },
  { id: 2, name: 'Mì hải sản sốt cay', description: 'Mì tươi, tôm mực và sò điệp, nấu cùng sốt cay nhẹ theo phong cách Địa Trung Hải.', price: '289.000đ', tag: 'Mới', image: 'https://images.unsplash.com/photo-1559847844-5315695dadae?auto=format&fit=crop&w=1200&q=80' },
  { id: 3, name: 'Salad cá hồi áp chảo', description: 'Cá hồi mềm béo kết hợp rau hữu cơ, sốt chanh dây và hạt óc chó rang giòn.', price: '249.000đ', tag: 'Healthy', image: 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&w=1200&q=80' },
  { id: 4, name: 'Bánh mousse xoài dừa', description: 'Lớp mousse mịn, vị ngọt thanh tự nhiên từ xoài chín và cốt dừa thơm dịu.', price: '139.000đ', tag: 'Tráng Miệng', image: 'https://images.unsplash.com/photo-1515003197210-e0cd71810b5f?auto=format&fit=crop&w=1200&q=80' },
]
const initialHighlights = [
  { id: 1, title: 'Nguyên Liệu Tươi Mỗi Ngày', description: 'Hải sản và rau củ được nhập mới 2 lần/ngày từ nhà cung cấp đạt chuẩn.' },
  { id: 2, title: 'Đầu Bếp Kinh Nghiệm 5 Sao', description: 'Đội ngũ bếp từng phục vụ tại khách sạn quốc tế, giữ trọn hương vị tinh tế.' },
  { id: 3, title: 'Giao Nhanh Trong 30 Phút', description: 'Đóng gói giữ nhiệt chuyên dụng, đảm bảo món tới tay vẫn nóng và đẹp mắt.' },
]
const initialTestimonials = [
  { id: 1, userId: null, name: 'Lan Anh', role: 'Food Blogger', content: 'Món lên cực đẹp, vị đậm đà nhưng không ngấy. Mình đặc biệt mê bò sốt tiêu xanh ở đây.', rating: 5 },
  { id: 2, userId: null, name: 'Minh Quân', role: 'Khách hàng thân thiết', content: 'Dùng bữa cùng đối tác rất ưng ý. Nhân viên tư vấn món chuẩn gu, không gian tinh tế.', rating: 5 },
  { id: 3, userId: null, name: 'Thảo Vy', role: 'Gia đình 4 người', content: 'Đặt món giao tận nhà vẫn giữ được độ nóng và trình bày sạch sẽ như dùng tại nhà hàng.', rating: 4 },
]

// ── Shared UI ─────────────────────────────────────────────────────────────────
function Modal({ title, onClose, children, size = 'md' }) {
  const maxW = size === 'sm' ? 'max-w-sm' : 'max-w-lg'
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm">
      <div className={`w-full ${maxW} rounded-2xl bg-white shadow-2xl`}>
        <div className="flex items-center justify-between border-b border-orange-100 px-6 py-4">
          <h3 className="font-display text-xl font-bold text-stone-900">{title}</h3>
          <button onClick={onClose} className="rounded-full p-1 text-stone-400 transition hover:bg-stone-100 hover:text-stone-700">
            <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
        <div className="px-6 py-5">{children}</div>
      </div>
    </div>
  )
}

function ConfirmDialog({ message, onConfirm, onCancel }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm">
      <div className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-2xl">
        <p className="text-center text-base font-semibold text-stone-800">{message}</p>
        <div className="mt-5 flex gap-3">
          <button onClick={onCancel} className="flex-1 rounded-xl border border-stone-200 py-2.5 text-sm font-semibold text-stone-700 transition hover:bg-stone-50">Hủy</button>
          <button onClick={onConfirm} className="flex-1 rounded-xl bg-red-600 py-2.5 text-sm font-semibold text-white transition hover:bg-red-700">Xóa</button>
        </div>
      </div>
    </div>
  )
}

function Field({ label, children }) {
  return (
    <div className="grid gap-1.5">
      <label className="text-xs font-bold uppercase tracking-wider text-stone-500">{label}</label>
      {children}
    </div>
  )
}

const inputCls = 'rounded-xl border border-orange-200 bg-orange-50/40 px-4 py-2.5 text-sm text-stone-800 outline-none transition focus:border-orange-500 focus:bg-white'

function StarRating({ value = 0, onChange, readOnly = false, size = 'h-5 w-5' }) {
  const stars = [1, 2, 3, 4, 5]
  return (
    <div className="flex items-center gap-1">
      {stars.map(n => (
        <button
          key={n}
          type="button"
          disabled={readOnly}
          onClick={() => onChange && onChange(n)}
          className={readOnly ? 'cursor-default' : 'cursor-pointer transition hover:scale-110'}
          aria-label={`${n} sao`}
        >
          <svg className={`${size} ${n <= value ? 'text-orange-500' : 'text-stone-300'}`} fill="currentColor" viewBox="0 0 20 20">
            <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.286 3.957a1 1 0 00.95.69h4.162c.969 0 1.371 1.24.588 1.81l-3.367 2.446a1 1 0 00-.363 1.118l1.287 3.957c.3.922-.755 1.688-1.54 1.118l-3.366-2.446a1 1 0 00-1.176 0l-3.367 2.446c-.784.57-1.838-.196-1.539-1.118l1.286-3.957a1 1 0 00-.363-1.118L2.075 9.384c-.783-.57-.38-1.81.588-1.81h4.163a1 1 0 00.95-.69l1.286-3.957z" />
          </svg>
        </button>
      ))}
    </div>
  )
}

// ── Auth Modal (Login + Register) ─────────────────────────────────────────────
function AuthModal({ onClose, onAuth }) {
  const [mode, setMode] = useState('login') // 'login' | 'register'
  const [form, setForm] = useState({ name: '', email: '', password: '', confirm: '' })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [showPass, setShowPass] = useState(false)

  const set = (field) => (e) => setForm(f => ({ ...f, [field]: e.target.value }))

  const handleLogin = () => {
    setError('')
    if (!form.email || !form.password) { setError('Vui lòng nhập đầy đủ thông tin.'); return }
    const users = getUsers()
    const user = users.find(u => u.email === form.email.trim().toLowerCase() && u.password === form.password)
    if (!user) { setError('Email hoặc mật khẩu không đúng.'); return }
    setLoading(true)
    setTimeout(() => { saveSession(user); onAuth(user); onClose() }, 500)
  }

  const handleRegister = () => {
    setError('')
    if (!form.name || !form.email || !form.password) { setError('Vui lòng nhập đầy đủ thông tin.'); return }
    if (form.password.length < 6) { setError('Mật khẩu phải có ít nhất 6 ký tự.'); return }
    if (form.password !== form.confirm) { setError('Xác nhận mật khẩu không khớp.'); return }
    const users = getUsers()
    const emailLower = form.email.trim().toLowerCase()
    if (users.find(u => u.email === emailLower)) { setError('Email này đã được đăng ký.'); return }
    const newUser = { id: Date.now(), name: form.name.trim(), email: emailLower, password: form.password, role: 'user' }
    saveUsers([...users, newUser])
    saveSession(newUser)
    setLoading(true)
    setTimeout(() => { onAuth(newUser); onClose() }, 500)
  }

  const eyeIcon = (
    <button type="button" onClick={() => setShowPass(v => !v)} className="absolute right-3 top-1/2 -translate-y-1/2 text-stone-400 hover:text-stone-600">
      {showPass
        ? <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" /></svg>
        : <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" /></svg>
      }
    </button>
  )

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm">
      <div className="w-full max-w-md rounded-2xl bg-white shadow-2xl overflow-hidden">
        {/* Top accent */}
        <div className="h-1.5 bg-gradient-to-r from-orange-500 to-rose-500" />

        {/* Header */}
        <div className="flex items-center justify-between px-6 pt-5 pb-2">
          <div className="flex items-center gap-3">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-orange-500 to-rose-500 text-white text-lg shadow">B</span>
            <p className="font-display text-lg font-bold text-stone-900">Bếp Vị Việt</p>
          </div>
          <button onClick={onClose} className="rounded-full p-1 text-stone-400 transition hover:bg-stone-100 hover:text-stone-700">
            <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Tab toggle */}
        <div className="mx-6 mt-4 flex rounded-xl bg-stone-100 p-1">
          <button
            onClick={() => { setMode('login'); setError('') }}
            className={`flex-1 rounded-lg py-2 text-sm font-bold transition ${mode === 'login' ? 'bg-white text-orange-600 shadow' : 'text-stone-500 hover:text-stone-700'}`}
          >
            Đăng Nhập
          </button>
          <button
            onClick={() => { setMode('register'); setError('') }}
            className={`flex-1 rounded-lg py-2 text-sm font-bold transition ${mode === 'register' ? 'bg-white text-orange-600 shadow' : 'text-stone-500 hover:text-stone-700'}`}
          >
            Đăng Ký
          </button>
        </div>

        <div className="px-6 pb-6 pt-4 space-y-3">
          {mode === 'register' && (
            <Field label="Họ và tên">
              <input className={inputCls} value={form.name} onChange={set('name')} placeholder="Nguyễn Văn A" />
            </Field>
          )}

          <Field label="Email">
            <input className={inputCls} type="email" value={form.email} onChange={set('email')} placeholder="ten@email.com" />
          </Field>

          <Field label="Mật khẩu">
            <div className="relative">
              <input className={`${inputCls} w-full pr-10`} type={showPass ? 'text' : 'password'} value={form.password} onChange={set('password')} placeholder="••••••••" />
              {eyeIcon}
            </div>
          </Field>

          {mode === 'register' && (
            <Field label="Xác nhận mật khẩu">
              <input className={inputCls} type="password" value={form.confirm} onChange={set('confirm')} placeholder="••••••••" />
            </Field>
          )}

          {error && (
            <div className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
              <svg className="h-4 w-4 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              {error}
            </div>
          )}

          <button
            onClick={mode === 'login' ? handleLogin : handleRegister}
            disabled={loading}
            className="mt-2 w-full rounded-xl bg-gradient-to-r from-orange-600 to-rose-600 py-3 text-sm font-bold text-white transition hover:brightness-110 disabled:opacity-60"
          >
            {loading ? 'Đang xử lý...' : mode === 'login' ? 'Đăng Nhập' : 'Tạo Tài Khoản'}
          </button>

          {mode === 'login' && (
            <p className="text-center text-xs text-stone-500 pt-1">
              Admin mặc định: <span className="font-semibold text-stone-700">admin@bepviet.vn</span> / <span className="font-semibold text-stone-700">admin123</span>
            </p>
          )}
        </div>
      </div>
    </div>
  )
}

// ── User Menu Dropdown ────────────────────────────────────────────────────────
function UserMenu({ user, onAdmin, onLogout, onMyOrders, onMyBookings }) {
  const [open, setOpen] = useState(false)
  const isAdmin = user.role === 'admin'

  useEffect(() => {
    const close = () => setOpen(false)
    if (open) window.addEventListener('click', close)
    return () => window.removeEventListener('click', close)
  }, [open])

  return (
    <div className="relative" onClick={e => e.stopPropagation()}>
      <button
        onClick={() => setOpen(v => !v)}
        className="flex items-center gap-2 rounded-full border border-orange-200 bg-white px-3 py-1.5 text-sm font-semibold text-stone-700 transition hover:border-orange-400"
      >
        <span className="flex h-6 w-6 items-center justify-center rounded-full bg-gradient-to-br from-orange-500 to-rose-500 text-xs font-bold text-white">
          {user.name.charAt(0).toUpperCase()}
        </span>
        <span className="max-w-[80px] truncate">{user.name}</span>
        <svg className={`h-3.5 w-3.5 text-stone-400 transition ${open ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
      </button>

      {open && (
        <div className="absolute right-0 top-full mt-2 w-48 rounded-2xl border border-stone-100 bg-white py-2 shadow-xl">
          <div className="border-b border-stone-100 px-4 pb-2">
            <p className="text-xs font-bold text-stone-900 truncate">{user.name}</p>
            <p className="text-xs text-stone-400 truncate">{user.email}</p>
            {isAdmin && <span className="mt-1 inline-block rounded-full bg-orange-100 px-2 py-0.5 text-xs font-bold text-orange-700">Admin</span>}
          </div>
          <button
            onClick={() => { setOpen(false); onMyOrders() }}
            className="flex w-full items-center gap-2 px-4 py-2 text-sm font-semibold text-stone-700 hover:bg-orange-50 hover:text-orange-600"
          >
            <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 17V7m0 10a2 2 0 01-2 2H5a2 2 0 01-2-2V7a2 2 0 012-2h2a2 2 0 012 2m0 10a2 2 0 002 2h2a2 2 0 002-2M9 7a2 2 0 012-2h2a2 2 0 012 2m0 10V7m0 10a2 2 0 002 2h2a2 2 0 002-2V7a2 2 0 00-2-2h-2a2 2 0 00-2 2" />
            </svg>
            Đơn Hàng Của Tôi
          </button>
          <button
            onClick={() => { setOpen(false); onMyBookings() }}
            className="flex w-full items-center gap-2 px-4 py-2 text-sm font-semibold text-stone-700 hover:bg-orange-50 hover:text-orange-600"
          >
            <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
            Đặt Bàn Của Tôi
          </button>
          {isAdmin && (
            <button
              onClick={() => { setOpen(false); onAdmin() }}
              className="flex w-full items-center gap-2 px-4 py-2 text-sm font-semibold text-stone-700 hover:bg-orange-50 hover:text-orange-600"
            >
              <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
              </svg>
              Quản Lý Nội Dung
            </button>
          )}
          <button
            onClick={() => { setOpen(false); onLogout() }}
            className="flex w-full items-center gap-2 px-4 py-2 text-sm font-semibold text-red-600 hover:bg-red-50"
          >
            <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
            </svg>
            Đăng Xuất
          </button>
        </div>
      )}
    </div>
  )
}

// ── Admin Panel ───────────────────────────────────────────────────────────────
function AdminPanel({ dishes, setDishes, highlights, setHighlights, testimonials, setTestimonials, orders, setOrders, bookings, setBookings, onClose }) {
  const [tab, setTab] = useState('dishes')
  const [modal, setModal] = useState(null)
  const [confirm, setConfirm] = useState(null)
  const [nextId, setNextId] = useState(100)
  const newId = () => { const id = nextId; setNextId(id + 1); return id }

  const [dishForm, setDishForm] = useState({ name: '', description: '', price: '', tag: '', image: '' })
  const openAddDish = () => { setDishForm({ name: '', description: '', price: '', tag: '', image: '' }); setModal({ type: 'dish', mode: 'add' }) }
  const openEditDish = (d) => { setDishForm({ ...d }); setModal({ type: 'dish', mode: 'edit', id: d.id }) }
  const saveDish = () => {
    if (!dishForm.name.trim()) return
    if (modal.mode === 'add') setDishes([...dishes, { ...dishForm, id: newId() }])
    else setDishes(dishes.map(d => d.id === modal.id ? { ...dishForm, id: modal.id } : d))
    setModal(null)
  }
  const deleteDish = (id) => setConfirm({ onConfirm: () => { setDishes(dishes.filter(d => d.id !== id)); setConfirm(null) } })

  const [hlForm, setHlForm] = useState({ title: '', description: '' })
  const openAddHl = () => { setHlForm({ title: '', description: '' }); setModal({ type: 'highlight', mode: 'add' }) }
  const openEditHl = (h) => { setHlForm({ ...h }); setModal({ type: 'highlight', mode: 'edit', id: h.id }) }
  const saveHl = () => {
    if (!hlForm.title.trim()) return
    if (modal.mode === 'add') setHighlights([...highlights, { ...hlForm, id: newId() }])
    else setHighlights(highlights.map(h => h.id === modal.id ? { ...hlForm, id: modal.id } : h))
    setModal(null)
  }
  const deleteHl = (id) => setConfirm({ onConfirm: () => { setHighlights(highlights.filter(h => h.id !== id)); setConfirm(null) } })

  const [tmForm, setTmForm] = useState({ name: '', role: '', content: '', rating: 5 })
  const openAddTm = () => { setTmForm({ name: '', role: '', content: '', rating: 5 }); setModal({ type: 'testimonial', mode: 'add' }) }
  const openEditTm = (t) => { setTmForm({ ...t, rating: t.rating || 5 }); setModal({ type: 'testimonial', mode: 'edit', id: t.id }) }
  const saveTm = () => {
    if (!tmForm.name.trim()) return
    if (modal.mode === 'add') setTestimonials([...testimonials, { ...tmForm, id: newId(), userId: null }])
    else setTestimonials(testimonials.map(t => t.id === modal.id ? { ...t, ...tmForm, id: modal.id } : t))
    setModal(null)
  }
  const deleteTm = (id) => setConfirm({ onConfirm: () => { setTestimonials(testimonials.filter(t => t.id !== id)); setConfirm(null) } })

  const updateOrderStatus = (id, status) => {
    setOrders(orders.map(o => o.id === id ? { ...o, status } : o))
  }
  const deleteOrder = (id) => setConfirm({ onConfirm: () => { setOrders(orders.filter(o => o.id !== id)); setConfirm(null) } })

  const updateBookingStatus = (id, status) => {
    setBookings(bookings.map(b => b.id === id ? { ...b, status } : b))
  }
  const deleteBooking = (id) => setConfirm({ onConfirm: () => { setBookings(bookings.filter(b => b.id !== id)); setConfirm(null) } })

  const tabs = [{ key: 'dishes', label: 'Món Ăn' }, { key: 'highlights', label: 'Điểm Nổi Bật' }, { key: 'testimonials', label: 'Đánh Giá' }, { key: 'orders', label: 'Đơn Hàng' }, { key: 'bookings', label: 'Đặt Bàn' }]

  return (
    <>
      <div className="fixed inset-0 z-40 flex flex-col bg-[#fff8ef]">
        <div className="flex items-center justify-between border-b border-orange-100 bg-white px-6 py-4 shadow-sm">
          <div className="flex items-center gap-3">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-orange-500 to-rose-500 text-white shadow">⚙</span>
            <div>
              <p className="font-display text-lg font-bold text-stone-900">Quản Lý Nội Dung</p>
              <p className="text-xs text-stone-500">Bếp Vị Việt Admin Panel</p>
            </div>
          </div>
          <button onClick={onClose} className="flex items-center gap-2 rounded-full border border-stone-200 px-4 py-2 text-sm font-semibold text-stone-700 transition hover:border-orange-400 hover:text-orange-600">
            <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" /></svg>
            Về Trang Chủ
          </button>
        </div>
        <div className="flex gap-1 border-b border-orange-100 bg-white px-6">
          {tabs.map(t => (
            <button key={t.key} onClick={() => setTab(t.key)} className={`px-5 py-3 text-sm font-semibold transition border-b-2 ${tab === t.key ? 'border-orange-500 text-orange-600' : 'border-transparent text-stone-500 hover:text-stone-800'}`}>{t.label}</button>
          ))}
        </div>
        <div className="flex-1 overflow-y-auto p-6">

          {tab === 'dishes' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <p className="text-sm font-semibold text-stone-600">{dishes.length} món trong thực đơn</p>
                <button onClick={openAddDish} className="flex items-center gap-2 rounded-full bg-gradient-to-r from-orange-600 to-rose-600 px-4 py-2 text-sm font-bold text-white transition hover:brightness-110">
                  <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" /></svg>
                  Thêm Món
                </button>
              </div>
              <div className="grid gap-3 md:grid-cols-2">
                {dishes.map(dish => (
                  <div key={dish.id} className="flex gap-4 rounded-2xl border border-orange-100 bg-white p-4 shadow-card">
                    <img src={dish.image} alt={dish.name} className="h-20 w-20 flex-shrink-0 rounded-xl object-cover" />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-start justify-between gap-2">
                        <p className="font-display text-base font-bold text-stone-900 leading-tight">{dish.name}</p>
                        <span className="flex-shrink-0 rounded-full bg-orange-100 px-2 py-0.5 text-xs font-semibold text-orange-700">{dish.tag}</span>
                      </div>
                      <p className="mt-1 text-xs text-stone-500 line-clamp-2">{dish.description}</p>
                      <div className="mt-2 flex items-center justify-between">
                        <p className="text-sm font-extrabold text-rose-600">{dish.price}</p>
                        <div className="flex gap-2">
                          <button onClick={() => openEditDish(dish)} className="rounded-lg border border-orange-200 px-3 py-1 text-xs font-semibold text-orange-700 transition hover:bg-orange-50">Sửa</button>
                          <button onClick={() => deleteDish(dish.id)} className="rounded-lg border border-red-200 px-3 py-1 text-xs font-semibold text-red-600 transition hover:bg-red-50">Xóa</button>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {tab === 'highlights' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <p className="text-sm font-semibold text-stone-600">{highlights.length} điểm nổi bật</p>
                <button onClick={openAddHl} className="flex items-center gap-2 rounded-full bg-gradient-to-r from-orange-600 to-rose-600 px-4 py-2 text-sm font-bold text-white transition hover:brightness-110">
                  <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" /></svg>
                  Thêm Mới
                </button>
              </div>
              <div className="grid gap-3 md:grid-cols-2">
                {highlights.map(hl => (
                  <div key={hl.id} className="rounded-2xl border border-orange-100 bg-white p-5 shadow-card">
                    <div className="flex items-start justify-between gap-2">
                      <p className="font-display text-lg font-bold text-stone-900">{hl.title}</p>
                      <div className="flex gap-2">
                        <button onClick={() => openEditHl(hl)} className="rounded-lg border border-orange-200 px-3 py-1 text-xs font-semibold text-orange-700 transition hover:bg-orange-50">Sửa</button>
                        <button onClick={() => deleteHl(hl.id)} className="rounded-lg border border-red-200 px-3 py-1 text-xs font-semibold text-red-600 transition hover:bg-red-50">Xóa</button>
                      </div>
                    </div>
                    <p className="mt-2 text-sm text-stone-600">{hl.description}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {tab === 'testimonials' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <p className="text-sm font-semibold text-stone-600">{testimonials.length} đánh giá</p>
                <button onClick={openAddTm} className="flex items-center gap-2 rounded-full bg-gradient-to-r from-orange-600 to-rose-600 px-4 py-2 text-sm font-bold text-white transition hover:brightness-110">
                  <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" /></svg>
                  Thêm Đánh Giá
                </button>
              </div>
              <div className="grid gap-3 md:grid-cols-2">
                {testimonials.map(tm => (
                  <div key={tm.id} className="rounded-2xl border border-orange-100 bg-white p-5 shadow-card">
                    {tm.rating != null && <StarRating value={tm.rating} readOnly size="h-4 w-4" />}
                    <p className="mt-2 text-sm italic text-stone-700">"{tm.content}"</p>
                    <div className="mt-4 flex items-center justify-between">
                      <div>
                        <p className="font-display text-base font-bold text-stone-900">{tm.name}</p>
                        <p className="text-xs font-semibold uppercase tracking-wider text-orange-700">{tm.role}</p>
                      </div>
                      <div className="flex gap-2">
                        <button onClick={() => openEditTm(tm)} className="rounded-lg border border-orange-200 px-3 py-1 text-xs font-semibold text-orange-700 transition hover:bg-orange-50">Sửa</button>
                        <button onClick={() => deleteTm(tm.id)} className="rounded-lg border border-red-200 px-3 py-1 text-xs font-semibold text-red-600 transition hover:bg-red-50">Xóa</button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {tab === 'orders' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <p className="text-sm font-semibold text-stone-600">{orders.length} đơn hàng</p>
              </div>
              {orders.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-orange-200 bg-white/60 p-10 text-center">
                  <p className="text-sm text-stone-500">Chưa có đơn hàng nào.</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {orders.map(order => (
                    <div key={order.id} className="rounded-2xl border border-orange-100 bg-white p-5 shadow-card">
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div>
                          <p className="font-display text-base font-bold text-stone-900">{order.customerName}</p>
                          <p className="text-xs text-stone-400">{order.customerEmail}</p>
                          <p className="mt-1 text-xs text-stone-400">{formatDateTime(order.createdAt)}</p>
                        </div>
                        <div className="flex items-center gap-2">
                          <select
                            value={order.status}
                            onChange={e => updateOrderStatus(order.id, e.target.value)}
                            className={`rounded-full border-0 px-3 py-1.5 text-xs font-bold outline-none ${statusBadgeClass(order.status)}`}
                          >
                            {ORDER_STATUSES.map(s => <option key={s} value={s}>{s}</option>)}
                          </select>
                          <button onClick={() => deleteOrder(order.id)} className="rounded-lg border border-red-200 px-3 py-1 text-xs font-semibold text-red-600 transition hover:bg-red-50">Xóa</button>
                        </div>
                      </div>
                      <div className="mt-3 space-y-1.5 border-t border-orange-50 pt-3">
                        {order.items.map(item => (
                          <div key={item.dishId} className="flex items-center justify-between text-sm text-stone-700">
                            <span>{item.name} <span className="text-stone-400">x{item.quantity}</span></span>
                            <span className="font-semibold">{formatPrice(parsePrice(item.price) * item.quantity)}</span>
                          </div>
                        ))}
                      </div>
                      <div className="mt-3 flex items-center justify-between border-t border-orange-100 pt-3">
                        <p className="text-sm font-semibold text-stone-700">Tổng cộng</p>
                        <p className="text-lg font-extrabold text-rose-600">{formatPrice(order.total)}</p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
          {tab === 'bookings' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <p className="text-sm font-semibold text-stone-600">{bookings.length} yêu cầu đặt bàn</p>
              </div>
              {bookings.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-orange-200 bg-white/60 p-10 text-center">
                  <svg className="mx-auto h-10 w-10 text-stone-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                  </svg>
                  <p className="mt-3 text-sm text-stone-500">Chưa có yêu cầu đặt bàn nào.</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {bookings.map(b => (
                    <div key={b.id} className="rounded-2xl border border-orange-100 bg-white p-5 shadow-card">
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div>
                          <p className="font-display text-base font-bold text-stone-900">{b.customerName}</p>
                          <p className="text-xs text-stone-500">{b.customerEmail} · {b.customerPhone}</p>
                          <p className="mt-1 text-xs text-stone-400">Đặt lúc: {formatDateTime(b.createdAt)}</p>
                        </div>
                        <div className="flex items-center gap-2">
                          <select
                            value={b.status}
                            onChange={e => updateBookingStatus(b.id, e.target.value)}
                            className={`rounded-full border-0 px-3 py-1.5 text-xs font-bold outline-none ${bookingStatusBadgeClass(b.status)}`}
                          >
                            {BOOKING_STATUSES.map(s => <option key={s} value={s}>{s}</option>)}
                          </select>
                          <button onClick={() => deleteBooking(b.id)} className="rounded-lg border border-red-200 px-3 py-1 text-xs font-semibold text-red-600 transition hover:bg-red-50">Xóa</button>
                        </div>
                      </div>
                      <div className="mt-3 grid grid-cols-2 gap-2 border-t border-orange-50 pt-3 text-sm text-stone-700 sm:grid-cols-3">
                        <div className="flex items-center gap-1.5">
                          <svg className="h-4 w-4 text-orange-400 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
                          <span className="text-xs">{new Date(b.datetime).toLocaleString('vi-VN', { dateStyle: 'short', timeStyle: 'short' })}</span>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <svg className="h-4 w-4 text-orange-400 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
                          <span className="text-xs">{b.guests} khách</span>
                        </div>
                        {b.note && (
                          <div className="col-span-2 flex items-start gap-1.5 sm:col-span-1">
                            <svg className="h-4 w-4 text-orange-400 flex-shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 8h10M7 12h4m1 8l-4-4H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-3l-4 4z" /></svg>
                            <span className="text-xs text-stone-500">{b.note}</span>
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {modal?.type === 'dish' && (
        <Modal title={modal.mode === 'add' ? 'Thêm Món Mới' : 'Chỉnh Sửa Món'} onClose={() => setModal(null)}>
          <div className="space-y-3">
            <Field label="Tên món"><input className={inputCls} value={dishForm.name} onChange={e => setDishForm({ ...dishForm, name: e.target.value })} placeholder="VD: Bò nướng sốt tiêu xanh" /></Field>
            <Field label="Mô tả"><textarea className={`${inputCls} resize-none`} rows={3} value={dishForm.description} onChange={e => setDishForm({ ...dishForm, description: e.target.value })} placeholder="Mô tả ngắn về món ăn..." /></Field>
            <div className="grid grid-cols-2 gap-3">
              <Field label="Giá"><input className={inputCls} value={dishForm.price} onChange={e => setDishForm({ ...dishForm, price: e.target.value })} placeholder="VD: 329.000đ" /></Field>
              <Field label="Nhãn (Tag)"><input className={inputCls} value={dishForm.tag} onChange={e => setDishForm({ ...dishForm, tag: e.target.value })} placeholder="VD: Best Seller" /></Field>
            </div>
            <Field label="URL Hình ảnh"><input className={inputCls} value={dishForm.image} onChange={e => setDishForm({ ...dishForm, image: e.target.value })} placeholder="https://..." /></Field>
            {dishForm.image && <img src={dishForm.image} alt="preview" className="h-32 w-full rounded-xl object-cover" onError={e => e.target.style.display = 'none'} />}
            <div className="flex gap-3 pt-2">
              <button onClick={() => setModal(null)} className="flex-1 rounded-xl border border-stone-200 py-2.5 text-sm font-semibold text-stone-700 transition hover:bg-stone-50">Hủy</button>
              <button onClick={saveDish} className="flex-1 rounded-xl bg-gradient-to-r from-orange-600 to-rose-600 py-2.5 text-sm font-bold text-white transition hover:brightness-110">{modal.mode === 'add' ? 'Thêm Món' : 'Lưu Thay Đổi'}</button>
            </div>
          </div>
        </Modal>
      )}

      {modal?.type === 'highlight' && (
        <Modal title={modal.mode === 'add' ? 'Thêm Điểm Nổi Bật' : 'Chỉnh Sửa'} onClose={() => setModal(null)}>
          <div className="space-y-3">
            <Field label="Tiêu đề"><input className={inputCls} value={hlForm.title} onChange={e => setHlForm({ ...hlForm, title: e.target.value })} placeholder="VD: Nguyên Liệu Tươi Mỗi Ngày" /></Field>
            <Field label="Mô tả"><textarea className={`${inputCls} resize-none`} rows={3} value={hlForm.description} onChange={e => setHlForm({ ...hlForm, description: e.target.value })} placeholder="Mô tả ngắn..." /></Field>
            <div className="flex gap-3 pt-2">
              <button onClick={() => setModal(null)} className="flex-1 rounded-xl border border-stone-200 py-2.5 text-sm font-semibold text-stone-700 transition hover:bg-stone-50">Hủy</button>
              <button onClick={saveHl} className="flex-1 rounded-xl bg-gradient-to-r from-orange-600 to-rose-600 py-2.5 text-sm font-bold text-white transition hover:brightness-110">{modal.mode === 'add' ? 'Thêm Mới' : 'Lưu Thay Đổi'}</button>
            </div>
          </div>
        </Modal>
      )}

      {modal?.type === 'testimonial' && (
        <Modal title={modal.mode === 'add' ? 'Thêm Đánh Giá' : 'Chỉnh Sửa Đánh Giá'} onClose={() => setModal(null)}>
          <div className="space-y-3">
            <Field label="Tên khách hàng"><input className={inputCls} value={tmForm.name} onChange={e => setTmForm({ ...tmForm, name: e.target.value })} placeholder="VD: Lan Anh" /></Field>
            <Field label="Chức danh / Vai trò"><input className={inputCls} value={tmForm.role} onChange={e => setTmForm({ ...tmForm, role: e.target.value })} placeholder="VD: Food Blogger" /></Field>
            <Field label="Số sao đánh giá">
              <StarRating value={tmForm.rating} onChange={n => setTmForm({ ...tmForm, rating: n })} />
            </Field>
            <Field label="Nội dung đánh giá"><textarea className={`${inputCls} resize-none`} rows={4} value={tmForm.content} onChange={e => setTmForm({ ...tmForm, content: e.target.value })} placeholder="Chia sẻ trải nghiệm..." /></Field>
            <div className="flex gap-3 pt-2">
              <button onClick={() => setModal(null)} className="flex-1 rounded-xl border border-stone-200 py-2.5 text-sm font-semibold text-stone-700 transition hover:bg-stone-50">Hủy</button>
              <button onClick={saveTm} className="flex-1 rounded-xl bg-gradient-to-r from-orange-600 to-rose-600 py-2.5 text-sm font-bold text-white transition hover:brightness-110">{modal.mode === 'add' ? 'Thêm Đánh Giá' : 'Lưu Thay Đổi'}</button>
            </div>
          </div>
        </Modal>
      )}

      {confirm && <ConfirmDialog message="Bạn có chắc muốn xóa mục này không?" onConfirm={confirm.onConfirm} onCancel={() => setConfirm(null)} />}
    </>
  )
}

// ── Main App ──────────────────────────────────────────────────────────────────
function App() {
  const [dishes, setDishes] = useState(initialDishes)
  const [highlights, setHighlights] = useState(initialHighlights)
  const [testimonials, setTestimonials] = useState(() => getStoredTestimonials() || initialTestimonials)
  const [showAdmin, setShowAdmin] = useState(false)
  const [showAuth, setShowAuth] = useState(false)
  const [currentUser, setCurrentUser] = useState(null)
  const [toast, setToast] = useState(null) // { msg, type }
  const [reviewModal, setReviewModal] = useState(null) // { mode: 'add' | 'edit', id? }
  const [reviewForm, setReviewForm] = useState({ content: '', rating: 5 })
  const [reviewConfirmId, setReviewConfirmId] = useState(null)

  // ── Menu search & filter ─────────────────────────────────────────────────
  const [dishSearch, setDishSearch] = useState('')
  const [activeTag, setActiveTag] = useState('Tất cả')

  // ── Ordering (cart & orders) ─────────────────────────────────────────────
  const [orders, setOrders] = useState(() => getStoredOrders())
  const [cart, setCart] = useState([]) // [{ dishId, name, price, image, quantity }]
  const [showCart, setShowCart] = useState(false)
  const [showMyOrders, setShowMyOrders] = useState(false)

  useEffect(() => {
    seedAdmin()
    const session = getSession()
    if (session) setCurrentUser(session)
  }, [])

  useEffect(() => {
    saveTestimonialsStorage(testimonials)
  }, [testimonials])

  useEffect(() => {
    saveOrdersStorage(orders)
  }, [orders])

  const showToast = useCallback((msg, type = 'success') => {
    setToast({ msg, type })
    setTimeout(() => setToast(null), 3000)
  }, [])

  const handleAuth = (user) => {
    setCurrentUser(user)
    showToast(`Chào mừng, ${user.name}! 🎉`)
  }

  const handleLogout = () => {
    clearSession()
    setCurrentUser(null)
    setShowAdmin(false)
    setCart([])
    showToast('Đã đăng xuất thành công.', 'info')
  }

  const handleAdminClick = () => {
    if (!currentUser) { setShowAuth(true); return }
    if (currentUser.role !== 'admin') { showToast('Bạn không có quyền truy cập trang quản lý.', 'error'); return }
    setShowAdmin(true)
  }

  // ── Review (Đánh giá) handlers for logged-in customers ──────────────────────
  const openAddReview = () => {
    if (!currentUser) { setShowAuth(true); return }
    setReviewForm({ content: '', rating: 5 })
    setReviewModal({ mode: 'add' })
  }
  const openEditReview = (tm) => {
    setReviewForm({ content: tm.content, rating: tm.rating || 5 })
    setReviewModal({ mode: 'edit', id: tm.id })
  }
  const saveReview = () => {
    if (!currentUser) { setShowAuth(true); return }
    if (!reviewForm.content.trim()) { showToast('Vui lòng nhập nội dung đánh giá.', 'error'); return }

    if (reviewModal.mode === 'add') {
      const newReview = {
        id: Date.now(),
        userId: currentUser.id,
        name: currentUser.name,
        role: 'Khách hàng',
        content: reviewForm.content.trim(),
        rating: reviewForm.rating,
      }
      setTestimonials(prev => [newReview, ...prev])
      showToast('Cảm ơn bạn đã gửi đánh giá! 🎉')
    } else {
      setTestimonials(prev => prev.map(t => t.id === reviewModal.id
        ? { ...t, content: reviewForm.content.trim(), rating: reviewForm.rating }
        : t))
      showToast('Đã cập nhật đánh giá của bạn.')
    }
    setReviewModal(null)
  }
  const deleteReview = (id) => {
    setTestimonials(prev => prev.filter(t => t.id !== id))
    setReviewConfirmId(null)
    showToast('Đã xóa đánh giá.', 'info')
  }

  // ── Cart & Order handlers for logged-in customers ──────────────────────────
  const addToCart = (dish) => {
    if (!currentUser) { setShowAuth(true); showToast('Vui lòng đăng nhập để đặt món.', 'info'); return }
    setCart(prev => {
      const existing = prev.find(item => item.dishId === dish.id)
      if (existing) {
        return prev.map(item => item.dishId === dish.id ? { ...item, quantity: item.quantity + 1 } : item)
      }
      return [...prev, { dishId: dish.id, name: dish.name, price: dish.price, image: dish.image, quantity: 1 }]
    })
    showToast(`Đã thêm "${dish.name}" vào đơn hàng 🛒`)
  }
  const updateCartQty = (dishId, delta) => {
    setCart(prev => prev
      .map(item => item.dishId === dishId ? { ...item, quantity: item.quantity + delta } : item)
      .filter(item => item.quantity > 0))
  }
  const removeFromCart = (dishId) => {
    setCart(prev => prev.filter(item => item.dishId !== dishId))
  }
  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0)
  const cartTotal = cart.reduce((sum, item) => sum + parsePrice(item.price) * item.quantity, 0)

  const openCart = () => {
    if (!currentUser) { setShowAuth(true); showToast('Vui lòng đăng nhập để đặt món.', 'info'); return }
    setShowCart(true)
  }
  const placeOrder = () => {
    if (!currentUser) { setShowAuth(true); return }
    if (cart.length === 0) return
    const newOrder = {
      id: Date.now(),
      userId: currentUser.id,
      customerName: currentUser.name,
      customerEmail: currentUser.email,
      items: cart,
      total: cartTotal,
      status: 'Chờ xác nhận',
      createdAt: new Date().toISOString(),
    }
    setOrders(prev => [newOrder, ...prev])
    setCart([])
    setShowCart(false)
    showToast('Đặt món thành công! Nhà hàng sẽ liên hệ xác nhận sớm. 🎉')
  }
  const myOrders = currentUser ? orders.filter(o => o.userId === currentUser.id) : []

  // ── Bookings (Đặt Bàn) ──────────────────────────────────────────────────────
  const [bookings, setBookings] = useState(() => getStoredBookings())
  const [showMyBookings, setShowMyBookings] = useState(false)
  const [bookingForm, setBookingForm] = useState({ name: '', phone: '', datetime: '', guests: '', note: '' })
  const [bookingError, setBookingError] = useState('')
  const [bookingSuccess, setBookingSuccess] = useState(false)

  useEffect(() => {
    saveBookingsStorage(bookings)
  }, [bookings])

  const handleBookingSubmit = () => {
    setBookingError('')
    if (!currentUser) { setShowAuth(true); return }
    if (!bookingForm.name.trim()) { setBookingError('Vui lòng nhập họ tên.'); return }
    if (!bookingForm.phone.trim()) { setBookingError('Vui lòng nhập số điện thoại.'); return }
    if (!bookingForm.datetime) { setBookingError('Vui lòng chọn ngày giờ đặt bàn.'); return }
    if (!bookingForm.guests || Number(bookingForm.guests) < 1) { setBookingError('Vui lòng nhập số lượng khách.'); return }

    const newBooking = {
      id: Date.now(),
      userId: currentUser.id,
      customerName: bookingForm.name.trim(),
      customerPhone: bookingForm.phone.trim(),
      customerEmail: currentUser.email,
      datetime: bookingForm.datetime,
      guests: Number(bookingForm.guests),
      note: bookingForm.note.trim(),
      status: 'Chờ xác nhận',
      createdAt: new Date().toISOString(),
    }
    setBookings(prev => [newBooking, ...prev])
    setBookingForm({ name: '', phone: '', datetime: '', guests: '', note: '' })
    setBookingSuccess(true)
    setTimeout(() => setBookingSuccess(false), 4000)
    showToast('Đặt bàn thành công! Nhà hàng sẽ liên hệ xác nhận sớm. 🎉')
  }

  const myBookings = currentUser ? bookings.filter(b => b.userId === currentUser.id) : []

  // Danh sách nhãn (tag) duy nhất để lọc, luôn có "Tất cả" ở đầu
  const dishTags = ['Tất cả', ...Array.from(new Set(dishes.map(d => d.tag).filter(Boolean)))]

  // Món ăn sau khi áp dụng tìm kiếm theo tên/mô tả và lọc theo nhãn
  const filteredDishes = dishes.filter(d => {
    const matchesTag = activeTag === 'Tất cả' || d.tag === activeTag
    const q = dishSearch.trim().toLowerCase()
    const matchesSearch = !q
      || d.name.toLowerCase().includes(q)
      || d.description.toLowerCase().includes(q)
    return matchesTag && matchesSearch
  })

  if (showAdmin) {
    return (
      <AdminPanel
        dishes={dishes} setDishes={setDishes}
        highlights={highlights} setHighlights={setHighlights}
        testimonials={testimonials} setTestimonials={setTestimonials}
        orders={orders} setOrders={setOrders}
        bookings={bookings} setBookings={setBookings}
        onClose={() => setShowAdmin(false)}
      />
    )
  }

  return (
    <div className="relative isolate overflow-hidden font-body">
      {/* Toast */}
      {toast && (
        <div className={`fixed top-5 left-1/2 z-[60] -translate-x-1/2 flex items-center gap-2 rounded-2xl px-5 py-3 text-sm font-semibold text-white shadow-xl transition-all animate-fade-up
          ${toast.type === 'error' ? 'bg-red-600' : toast.type === 'info' ? 'bg-stone-700' : 'bg-gradient-to-r from-orange-600 to-rose-500'}`}>
          {toast.type === 'error'
            ? <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
            : <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg>
          }
          {toast.msg}
        </div>
      )}

      {/* Auth Modal */}
      {showAuth && <AuthModal onClose={() => setShowAuth(false)} onAuth={handleAuth} />}

      {/* Review (Đánh giá) Modal */}
      {reviewModal && (
        <Modal title={reviewModal.mode === 'add' ? 'Viết Đánh Giá Của Bạn' : 'Chỉnh Sửa Đánh Giá'} onClose={() => setReviewModal(null)}>
          <div className="space-y-3">
            <Field label="Mức độ hài lòng">
              <StarRating value={reviewForm.rating} onChange={(n) => setReviewForm(f => ({ ...f, rating: n }))} />
            </Field>
            <Field label="Nội dung đánh giá">
              <textarea
                className={`${inputCls} resize-none`}
                rows={4}
                value={reviewForm.content}
                onChange={e => setReviewForm(f => ({ ...f, content: e.target.value }))}
                placeholder="Chia sẻ trải nghiệm của bạn về món ăn, dịch vụ..."
              />
            </Field>
            <div className="flex gap-3 pt-2">
              <button onClick={() => setReviewModal(null)} className="flex-1 rounded-xl border border-stone-200 py-2.5 text-sm font-semibold text-stone-700 transition hover:bg-stone-50">Hủy</button>
              <button onClick={saveReview} className="flex-1 rounded-xl bg-gradient-to-r from-orange-600 to-rose-600 py-2.5 text-sm font-bold text-white transition hover:brightness-110">
                {reviewModal.mode === 'add' ? 'Gửi Đánh Giá' : 'Lưu Thay Đổi'}
              </button>
            </div>
          </div>
        </Modal>
      )}

      {/* Delete Review Confirm */}
      {reviewConfirmId !== null && (
        <ConfirmDialog
          message="Bạn có chắc muốn xóa đánh giá này không?"
          onConfirm={() => deleteReview(reviewConfirmId)}
          onCancel={() => setReviewConfirmId(null)}
        />
      )}

      {/* Cart Modal */}
      {showCart && (
        <Modal title="Đơn Hàng Của Bạn" onClose={() => setShowCart(false)}>
          {cart.length === 0 ? (
            <div className="py-8 text-center">
              <svg className="mx-auto h-10 w-10 text-stone-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
              </svg>
              <p className="mt-3 text-sm text-stone-500">Chưa có món nào trong đơn hàng.</p>
              <p className="mt-1 text-xs text-stone-400">Chọn món yêu thích trong thực đơn để bắt đầu đặt hàng.</p>
            </div>
          ) : (
            <div className="space-y-3">
              <div className="max-h-80 space-y-3 overflow-y-auto pr-1">
                {cart.map(item => (
                  <div key={item.dishId} className="flex items-center gap-3 rounded-xl border border-orange-100 p-3">
                    <img src={item.image} alt={item.name} className="h-14 w-14 flex-shrink-0 rounded-lg object-cover" />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-bold text-stone-900">{item.name}</p>
                      <p className="text-sm font-extrabold text-rose-600">{item.price}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <button onClick={() => updateCartQty(item.dishId, -1)} aria-label="Giảm số lượng" className="flex h-7 w-7 items-center justify-center rounded-full border border-orange-200 text-orange-700 transition hover:bg-orange-50">−</button>
                      <span className="w-5 text-center text-sm font-bold text-stone-800">{item.quantity}</span>
                      <button onClick={() => updateCartQty(item.dishId, 1)} aria-label="Tăng số lượng" className="flex h-7 w-7 items-center justify-center rounded-full border border-orange-200 text-orange-700 transition hover:bg-orange-50">+</button>
                    </div>
                    <button onClick={() => removeFromCart(item.dishId)} aria-label="Xóa món" className="text-stone-400 transition hover:text-red-600">
                      <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6M9 7V4a1 1 0 011-1h4a1 1 0 011 1v3M4 7h16" /></svg>
                    </button>
                  </div>
                ))}
              </div>
              <div className="flex items-center justify-between border-t border-orange-100 pt-3">
                <p className="text-sm font-semibold text-stone-700">Tổng cộng</p>
                <p className="text-xl font-extrabold text-rose-600">{formatPrice(cartTotal)}</p>
              </div>
              <button onClick={placeOrder} className="w-full rounded-xl bg-gradient-to-r from-orange-600 to-rose-600 py-3 text-sm font-bold text-white transition hover:brightness-110">Đặt Món Ngay</button>
            </div>
          )}
        </Modal>
      )}

      {/* My Orders Modal */}
      {showMyOrders && (
        <Modal title="Đơn Hàng Của Tôi" onClose={() => setShowMyOrders(false)}>
          {myOrders.length === 0 ? (
            <div className="py-8 text-center">
              <p className="text-sm text-stone-500">Bạn chưa có đơn hàng nào.</p>
              <p className="mt-1 text-xs text-stone-400">Hãy chọn món trong thực đơn để đặt hàng đầu tiên!</p>
            </div>
          ) : (
            <div className="max-h-96 space-y-3 overflow-y-auto pr-1">
              {myOrders.map(order => (
                <div key={order.id} className="rounded-xl border border-orange-100 p-4">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-xs text-stone-400">{formatDateTime(order.createdAt)}</p>
                    <span className={`rounded-full px-2.5 py-1 text-xs font-bold ${statusBadgeClass(order.status)}`}>{order.status}</span>
                  </div>
                  <div className="mt-2 space-y-1">
                    {order.items.map(item => (
                      <div key={item.dishId} className="flex items-center justify-between text-sm text-stone-700">
                        <span>{item.name} <span className="text-stone-400">x{item.quantity}</span></span>
                        <span className="font-semibold">{formatPrice(parsePrice(item.price) * item.quantity)}</span>
                      </div>
                    ))}
                  </div>
                  <div className="mt-2 flex items-center justify-between border-t border-orange-50 pt-2">
                    <p className="text-xs font-semibold uppercase tracking-wide text-stone-500">Tổng cộng</p>
                    <p className="text-base font-extrabold text-rose-600">{formatPrice(order.total)}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </Modal>
      )}

      {/* My Bookings Modal */}
      {showMyBookings && (
        <Modal title="Lịch Đặt Bàn Của Tôi" onClose={() => setShowMyBookings(false)}>
          {myBookings.length === 0 ? (
            <div className="py-8 text-center">
              <svg className="mx-auto h-10 w-10 text-stone-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
              <p className="mt-3 text-sm text-stone-500">Bạn chưa có lần đặt bàn nào.</p>
              <p className="mt-1 text-xs text-stone-400">Hãy dùng form Đặt Bàn ở cuối trang để đặt chỗ ngay!</p>
            </div>
          ) : (
            <div className="max-h-96 space-y-3 overflow-y-auto pr-1">
              {myBookings.map(b => (
                <div key={b.id} className="rounded-xl border border-orange-100 p-4">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-xs text-stone-400">Đặt lúc: {formatDateTime(b.createdAt)}</p>
                    <span className={`rounded-full px-2.5 py-1 text-xs font-bold ${bookingStatusBadgeClass(b.status)}`}>{b.status}</span>
                  </div>
                  <div className="mt-2 grid gap-1 text-sm text-stone-700">
                    <div className="flex items-center gap-2">
                      <svg className="h-3.5 w-3.5 text-orange-500 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" /></svg>
                      <span>{b.customerName}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <svg className="h-3.5 w-3.5 text-orange-500 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" /></svg>
                      <span>{b.customerPhone}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <svg className="h-3.5 w-3.5 text-orange-500 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
                      <span>{new Date(b.datetime).toLocaleString('vi-VN', { dateStyle: 'short', timeStyle: 'short' })}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <svg className="h-3.5 w-3.5 text-orange-500 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
                      <span>{b.guests} khách</span>
                    </div>
                    {b.note && (
                      <div className="flex items-start gap-2 mt-1 text-stone-500 text-xs">
                        <svg className="h-3.5 w-3.5 text-stone-400 flex-shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 8h10M7 12h4m1 8l-4-4H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-3l-4 4z" /></svg>
                        <span>{b.note}</span>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </Modal>
      )}

      {/* Background blobs */}
      <div className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
        <div className="absolute -left-14 top-20 h-64 w-64 animate-pulse-soft rounded-full bg-orange-200/65 blur-3xl" />
        <div className="absolute right-0 top-36 h-72 w-72 animate-float rounded-full bg-rose-200/60 blur-3xl" />
        <div className="absolute bottom-8 left-1/2 h-56 w-56 -translate-x-1/2 rounded-full bg-amber-100/80 blur-3xl" />
      </div>

      {/* Header */}
      <header className="sticky top-0 z-40 border-b border-orange-100/80 bg-[#fff8ef]/85 backdrop-blur">
        <div className="mx-auto flex w-full max-w-6xl items-center justify-between px-4 py-3 sm:px-8">
          <a href="#" className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-orange-500 to-rose-500 text-xl text-white shadow-card">B</span>
            <div>
              <p className="font-display text-xl font-bold text-stone-900">Bếp Vị Việt</p>
              <p className="text-xs tracking-[0.18em] text-orange-700">FINE DINING DELI</p>
            </div>
          </a>

          <nav className="hidden items-center gap-6 text-sm font-semibold text-stone-700 md:flex">
            <a className="transition hover:text-orange-600" href="#menu">Thực Đơn</a>
            <a className="transition hover:text-orange-600" href="#danh-gia">Đánh Giá</a>

            <button
              onClick={openCart}
              className="relative flex items-center gap-1.5 rounded-full border border-orange-200 px-4 py-1.5 text-xs font-bold text-orange-700 transition hover:bg-orange-50"
            >
              <svg className="h-3.5 w-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
              </svg>
              Đơn Hàng
              {cartCount > 0 && (
                <span className="absolute -right-2 -top-2 flex h-5 w-5 items-center justify-center rounded-full bg-rose-600 text-[10px] font-bold text-white">{cartCount}</span>
              )}
            </button>

            {currentUser?.role === 'admin' && (
              <button
                onClick={handleAdminClick}
                className="flex items-center gap-1.5 rounded-full border border-orange-200 px-4 py-1.5 text-xs font-bold text-orange-700 transition hover:bg-orange-50"
              >
                <svg className="h-3.5 w-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
                Quản Lý
              </button>
            )}

            {currentUser
              ? <UserMenu user={currentUser} onAdmin={handleAdminClick} onLogout={handleLogout} onMyOrders={() => setShowMyOrders(true)} onMyBookings={() => setShowMyBookings(true)} />
              : (
                <button
                  onClick={() => setShowAuth(true)}
                  className="flex items-center gap-2 rounded-full border border-orange-200 px-4 py-1.5 text-xs font-bold text-orange-700 transition hover:bg-orange-50"
                >
                  <svg className="h-3.5 w-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                  </svg>
                  Đăng Nhập
                </button>
              )
            }
            <a className="rounded-full bg-stone-900 px-5 py-2 text-white transition hover:bg-orange-600" href="#dat-ban">Đặt Bàn</a>
          </nav>
        </div>
      </header>

      {/* Floating cart button (mobile) */}
      <button
        onClick={openCart}
        className="fixed bottom-5 right-5 z-50 flex items-center gap-2 rounded-full bg-gradient-to-r from-orange-600 to-rose-600 px-5 py-3.5 text-sm font-bold text-white shadow-xl transition hover:brightness-110 md:hidden"
      >
        <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
        </svg>
        Đơn Hàng
        {cartCount > 0 && (
          <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-white px-1 text-xs font-bold text-rose-600">{cartCount}</span>
        )}
      </button>

      <main className="mx-auto w-full max-w-6xl px-4 pb-20 pt-12 sm:px-8">
        {/* Hero */}
        <section className="grid gap-10 lg:grid-cols-[1.08fr_.92fr] lg:items-center">
          <div className="space-y-7 animate-fade-up">
            <span className="inline-flex items-center gap-2 rounded-full border border-orange-200 bg-white/90 px-4 py-2 text-sm font-semibold text-orange-700 shadow-card">
              Bộ sưu tập món ngon mới tháng này
            </span>
            <h1 className="font-display text-4xl font-extrabold leading-tight text-stone-900 sm:text-5xl lg:text-6xl">
              Thưởng Thức
              <span className="text-orange-600"> Món Ngon Nhà Hàng </span>
              Chuẩn Vị Tại Nhà
            </h1>
            <p className="max-w-xl text-base leading-relaxed text-stone-600 sm:text-lg">
              Chúng tôi kết hợp nguyên liệu cao cấp, kỹ thuật bếp hiện đại và cách trình bày tinh tế để
              mang đến trải nghiệm ẩm thực trọn vẹn cho mọi bữa ăn.
            </p>
            <div className="flex flex-wrap gap-3">
              <a href="#menu" className="rounded-full bg-gradient-to-r from-orange-600 to-rose-600 px-6 py-3 text-sm font-bold uppercase tracking-wide text-white shadow-card transition hover:scale-105">Xem Thực Đơn</a>
              <a href="#dat-ban" className="rounded-full border border-orange-200 bg-white px-6 py-3 text-sm font-bold uppercase tracking-wide text-stone-700 transition hover:border-orange-500 hover:text-orange-600">Tư Vấn Đặt Tiệc</a>
            </div>
            <div className="grid max-w-xl grid-cols-3 gap-3 text-center">
              <div className="rounded-2xl border border-orange-100 bg-white/95 px-3 py-4 shadow-card"><p className="font-display text-3xl font-bold text-stone-900">150+</p><p className="text-xs font-semibold uppercase tracking-wider text-stone-500">Món Signature</p></div>
              <div className="rounded-2xl border border-orange-100 bg-white/95 px-3 py-4 shadow-card"><p className="font-display text-3xl font-bold text-stone-900">4.9/5</p><p className="text-xs font-semibold uppercase tracking-wider text-stone-500">Đánh Giá Thực Tế</p></div>
              <div className="rounded-2xl border border-orange-100 bg-white/95 px-3 py-4 shadow-card"><p className="font-display text-3xl font-bold text-stone-900">30'</p><p className="text-xs font-semibold uppercase tracking-wider text-stone-500">Giao Nhanh Nội Thành</p></div>
            </div>
          </div>

          <div className="relative animate-fade-up [animation-delay:140ms]">
            <div className="absolute -inset-4 -z-10 rounded-[2.5rem] bg-gradient-to-br from-orange-300/40 via-amber-100/20 to-rose-300/30 blur-xl" />
            <img src="https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?auto=format&fit=crop&w=1400&q=80" alt="Món ăn nhà hàng được trình bày hiện đại" className="h-[470px] w-full rounded-[2.4rem] object-cover shadow-soft" />
            <div className="absolute bottom-5 left-5 right-5 rounded-2xl border border-white/60 bg-white/90 p-4 shadow-card backdrop-blur">
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-rose-600">Chef Recommendation</p>
              <p className="mt-2 font-display text-2xl font-bold text-stone-900">Set Tối Cao Cấp 2 Người</p>
              <p className="mt-1 text-sm text-stone-600">4 món chính + 2 món phụ + 2 đồ uống thủ công</p>
              <p className="mt-2 text-lg font-extrabold text-orange-600">699.000đ</p>
            </div>
          </div>
        </section>

        {/* Highlights */}
        <section className="mt-16 grid gap-4 sm:grid-cols-3">
          {highlights.map((item, index) => (
            <article key={item.id} className="animate-fade-up rounded-2xl border border-orange-100 bg-white/95 p-5 shadow-card" style={{ animationDelay: `${index * 130}ms` }}>
              <p className="font-display text-2xl font-bold text-stone-900">{item.title}</p>
              <p className="mt-2 text-sm leading-relaxed text-stone-600">{item.description}</p>
            </article>
          ))}
        </section>

        {/* Menu */}
        <section id="menu" className="mt-20">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.24em] text-orange-600">Thực Đơn Nổi Bật</p>
              <h2 className="mt-2 font-display text-4xl font-bold text-stone-900 sm:text-5xl">Món Ngon Được Yêu Thích</h2>
            </div>
            <a href="#dat-ban" className="rounded-full border border-stone-900 px-5 py-2 text-sm font-bold uppercase tracking-wide text-stone-900 transition hover:border-orange-600 hover:text-orange-600">Đặt Theo Set</a>
          </div>

          {/* Search & filter */}
          <div className="mt-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="relative w-full sm:max-w-xs">
              <svg className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-4.3-4.3m1.8-5.2a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
              <input
                type="text"
                value={dishSearch}
                onChange={e => setDishSearch(e.target.value)}
                placeholder="Tìm món ăn theo tên..."
                className="w-full rounded-full border border-orange-200 bg-white py-2.5 pl-10 pr-9 text-sm text-stone-800 outline-none transition focus:border-orange-500"
              />
              {dishSearch && (
                <button
                  onClick={() => setDishSearch('')}
                  aria-label="Xóa tìm kiếm"
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-stone-400 transition hover:text-stone-600"
                >
                  <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
                </button>
              )}
            </div>

            <div className="flex flex-wrap gap-2">
              {dishTags.map(tag => (
                <button
                  key={tag}
                  onClick={() => setActiveTag(tag)}
                  className={`rounded-full px-4 py-1.5 text-xs font-bold uppercase tracking-wide transition ${
                    activeTag === tag
                      ? 'bg-stone-900 text-white'
                      : 'border border-orange-200 text-stone-600 hover:border-orange-400 hover:text-orange-600'
                  }`}
                >
                  {tag}
                </button>
              ))}
            </div>
          </div>

          {filteredDishes.length > 0 ? (
            <div className="mt-8 grid gap-6 md:grid-cols-2 xl:grid-cols-4">
              {filteredDishes.map((dish, index) => (
                <article key={dish.id} className="group animate-fade-up overflow-hidden rounded-[1.6rem] border border-orange-100 bg-white shadow-card" style={{ animationDelay: `${index * 110}ms` }}>
                  <div className="relative overflow-hidden">
                    <img src={dish.image} alt={dish.name} loading="lazy" className="h-52 w-full object-cover transition duration-500 group-hover:scale-110" />
                    <span className="absolute left-3 top-3 rounded-full bg-white/95 px-3 py-1 text-xs font-bold uppercase tracking-wide text-orange-700">{dish.tag}</span>
                  </div>
                  <div className="space-y-3 p-5">
                    <h3 className="font-display text-2xl font-bold leading-tight text-stone-900">{dish.name}</h3>
                    <p className="text-sm leading-relaxed text-stone-600">{dish.description}</p>
                    <div className="flex items-center justify-between">
                      <p className="text-lg font-extrabold text-rose-600">{dish.price}</p>
                      <button onClick={() => addToCart(dish)} className="rounded-full bg-stone-900 px-4 py-2 text-xs font-bold uppercase tracking-wide text-white transition hover:bg-orange-600">Chọn Món</button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <div className="mt-8 rounded-2xl border border-dashed border-orange-200 bg-white/70 p-10 text-center">
              <p className="font-display text-xl font-bold text-stone-800">Không tìm thấy món ăn phù hợp</p>
              <p className="mt-1 text-sm text-stone-500">Hãy thử từ khóa khác hoặc chọn lại nhãn lọc.</p>
              <button
                onClick={() => { setDishSearch(''); setActiveTag('Tất cả') }}
                className="mt-4 rounded-full border border-orange-200 px-5 py-2 text-sm font-bold text-orange-700 transition hover:bg-orange-50"
              >
                Xóa tìm kiếm & lọc
              </button>
            </div>
          )}
        </section>

        {/* Promo Banner */}
        <section className="mt-20 overflow-hidden rounded-[2.2rem] bg-gradient-to-r from-rose-600 via-orange-500 to-amber-500 px-6 py-10 text-white shadow-soft sm:px-10">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.28em] text-orange-100">Ưu Đãi Trong Tuần</p>
              <h3 className="mt-2 font-display text-3xl font-bold sm:text-4xl">Giảm 20% Cho Đơn Đầu Tiên Qua Website</h3>
              <p className="mt-2 max-w-2xl text-sm text-orange-50/95 sm:text-base">
                Nhập mã <span className="font-bold text-white">BEPVIET20</span> khi đặt món để nhận ưu đãi. Áp dụng đến hết 11:59 PM ngày 31/03/2026.
              </p>
            </div>
            <a href="#dat-ban" className="inline-flex items-center justify-center rounded-full bg-white px-6 py-3 text-sm font-extrabold uppercase tracking-wide text-rose-600 transition hover:scale-105">Nhận Ưu Đãi Ngay</a>
          </div>
        </section>

        {/* Testimonials */}
        <section id="danh-gia" className="mt-20">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.24em] text-orange-600">Khách Hàng Nói Gì</p>
              <h2 className="mt-2 font-display text-4xl font-bold text-stone-900 sm:text-5xl">Phản Hồi Thực Tế Sau Khi Trải Nghiệm</h2>
            </div>
            <button
              onClick={openAddReview}
              className="flex items-center gap-2 rounded-full bg-gradient-to-r from-orange-600 to-rose-600 px-5 py-2.5 text-sm font-bold uppercase tracking-wide text-white shadow-card transition hover:brightness-110"
            >
              <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" /></svg>
              {currentUser ? 'Viết Đánh Giá' : 'Đăng Nhập Để Đánh Giá'}
            </button>
          </div>
          <div className="mt-8 grid gap-5 lg:grid-cols-3">
            {testimonials.map((item, index) => (
              <article key={item.id} className="animate-fade-up flex flex-col rounded-2xl border border-orange-100 bg-white/95 p-6 shadow-card" style={{ animationDelay: `${index * 130}ms` }}>
                {item.rating != null && <StarRating value={item.rating} readOnly size="h-4 w-4" />}
                <p className="mt-3 flex-1 text-sm leading-relaxed text-stone-700">"{item.content}"</p>
                <div className="mt-5 flex items-end justify-between gap-3">
                  <div>
                    <p className="font-display text-2xl font-bold text-stone-900">{item.name}</p>
                    <p className="text-xs font-semibold uppercase tracking-[0.18em] text-orange-700">{item.role}</p>
                  </div>
                  {currentUser?.id === item.userId && (
                    <div className="flex flex-shrink-0 gap-2">
                      <button onClick={() => openEditReview(item)} className="rounded-lg border border-orange-200 px-3 py-1 text-xs font-semibold text-orange-700 transition hover:bg-orange-50">Sửa</button>
                      <button onClick={() => setReviewConfirmId(item.id)} className="rounded-lg border border-red-200 px-3 py-1 text-xs font-semibold text-red-600 transition hover:bg-red-50">Xóa</button>
                    </div>
                  )}
                </div>
              </article>
            ))}
          </div>
        </section>

        {/* Booking */}
        <section id="dat-ban" className="mt-20 grid gap-8 rounded-[2rem] border border-orange-100 bg-white/95 p-6 shadow-soft sm:p-10 lg:grid-cols-[1fr_.95fr]">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.24em] text-rose-600">Đặt Bàn Nhanh</p>
            <h2 className="mt-2 font-display text-4xl font-bold text-stone-900 sm:text-5xl">Tổ Chức Bữa Tối Ấn Tượng Cùng Chúng Tôi</h2>
            <p className="mt-3 max-w-lg text-sm leading-relaxed text-stone-600 sm:text-base">Điền thông tin để đội ngũ tư vấn gọi lại trong vòng 10 phút, hỗ trợ set menu theo số lượng khách và ngân sách mong muốn.</p>
            <div className="mt-6 space-y-3 text-sm text-stone-700">
              <p>Hotline: <span className="font-bold text-stone-900">0909 888 999</span></p>
              <p>Địa chỉ: <span className="font-bold text-stone-900">126 Trần Hưng Đạo, Quận 1, TP.HCM</span></p>
              <p>Giờ mở cửa: <span className="font-bold text-stone-900">10:00 - 22:30 (Thứ 2 - Chủ Nhật)</span></p>
            </div>
          </div>
          <div>
            {!currentUser ? (
              <div className="flex flex-col items-start gap-4 rounded-2xl border border-orange-200 bg-orange-50/60 p-6">
                <div className="flex items-center gap-3">
                  <span className="flex h-10 w-10 items-center justify-center rounded-full bg-orange-100 text-orange-600">
                    <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" /></svg>
                  </span>
                  <div>
                    <p className="font-bold text-stone-900">Đăng nhập để đặt bàn</p>
                    <p className="text-xs text-stone-500">Bạn cần đăng nhập để sử dụng chức năng đặt bàn trực tuyến.</p>
                  </div>
                </div>
                <button
                  onClick={() => setShowAuth(true)}
                  className="rounded-xl bg-gradient-to-r from-orange-600 to-rose-600 px-6 py-2.5 text-sm font-bold text-white transition hover:brightness-110"
                >
                  Đăng Nhập / Đăng Ký
                </button>
              </div>
            ) : bookingSuccess ? (
              <div className="flex flex-col items-center gap-4 rounded-2xl border border-emerald-200 bg-emerald-50 p-8 text-center">
                <span className="flex h-14 w-14 items-center justify-center rounded-full bg-emerald-100 text-emerald-600">
                  <svg className="h-7 w-7" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg>
                </span>
                <div>
                  <p className="font-display text-xl font-bold text-emerald-800">Đặt bàn thành công!</p>
                  <p className="mt-1 text-sm text-emerald-700">Nhà hàng sẽ liên hệ xác nhận trong vòng 10 phút.</p>
                </div>
                <button
                  onClick={() => setShowMyBookings(true)}
                  className="rounded-full border border-emerald-300 px-5 py-2 text-sm font-semibold text-emerald-700 transition hover:bg-emerald-100"
                >
                  Xem lịch đặt bàn của tôi
                </button>
              </div>
            ) : (
              <div className="grid gap-3 rounded-2xl border border-orange-100 bg-orange-50/60 p-5 sm:p-6">
                <div className="flex items-center justify-between">
                  <p className="text-xs font-bold uppercase tracking-wider text-orange-600">Thông tin đặt bàn</p>
                  <span className="flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-1 text-xs font-semibold text-emerald-700">
                    <svg className="h-3 w-3" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" /></svg>
                    Đã đăng nhập: {currentUser.name}
                  </span>
                </div>

                <label className="text-sm font-semibold text-stone-700">Họ và tên</label>
                <input
                  type="text"
                  placeholder="Nhập họ tên của bạn"
                  value={bookingForm.name}
                  onChange={e => setBookingForm(f => ({ ...f, name: e.target.value }))}
                  className="rounded-xl border border-orange-200 bg-white px-4 py-3 text-sm text-stone-800 outline-none transition focus:border-orange-500"
                />

                <label className="mt-2 text-sm font-semibold text-stone-700">Số điện thoại</label>
                <input
                  type="tel"
                  placeholder="Ví dụ: 09xx xxx xxx"
                  value={bookingForm.phone}
                  onChange={e => setBookingForm(f => ({ ...f, phone: e.target.value }))}
                  className="rounded-xl border border-orange-200 bg-white px-4 py-3 text-sm text-stone-800 outline-none transition focus:border-orange-500"
                />

                <div className="mt-2 grid gap-3 sm:grid-cols-2">
                  <div className="grid gap-2">
                    <label className="text-sm font-semibold text-stone-700">Ngày giờ</label>
                    <input
                      type="datetime-local"
                      value={bookingForm.datetime}
                      onChange={e => setBookingForm(f => ({ ...f, datetime: e.target.value }))}
                      className="rounded-xl border border-orange-200 bg-white px-4 py-3 text-sm text-stone-800 outline-none transition focus:border-orange-500"
                    />
                  </div>
                  <div className="grid gap-2">
                    <label className="text-sm font-semibold text-stone-700">Số khách</label>
                    <input
                      type="number"
                      min="1"
                      placeholder="4"
                      value={bookingForm.guests}
                      onChange={e => setBookingForm(f => ({ ...f, guests: e.target.value }))}
                      className="rounded-xl border border-orange-200 bg-white px-4 py-3 text-sm text-stone-800 outline-none transition focus:border-orange-500"
                    />
                  </div>
                </div>

                <label className="mt-2 text-sm font-semibold text-stone-700">Ghi chú (tùy chọn)</label>
                <textarea
                  placeholder="Yêu cầu đặc biệt, dị ứng thực phẩm, dịp đặc biệt..."
                  rows={2}
                  value={bookingForm.note}
                  onChange={e => setBookingForm(f => ({ ...f, note: e.target.value }))}
                  className="resize-none rounded-xl border border-orange-200 bg-white px-4 py-3 text-sm text-stone-800 outline-none transition focus:border-orange-500"
                />

                {bookingError && (
                  <div className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                    <svg className="h-4 w-4 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                    {bookingError}
                  </div>
                )}

                <button
                  type="button"
                  onClick={handleBookingSubmit}
                  className="mt-2 rounded-xl bg-gradient-to-r from-orange-600 to-rose-600 px-5 py-3 text-sm font-bold uppercase tracking-wide text-white transition hover:brightness-110"
                >
                  Gửi Yêu Cầu Đặt Bàn
                </button>

                {myBookings.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setShowMyBookings(true)}
                    className="text-center text-xs font-semibold text-orange-600 underline underline-offset-2 transition hover:text-orange-800"
                  >
                    Xem {myBookings.length} lần đặt bàn của bạn →
                  </button>
                )}
              </div>
            )}
          </div>
        </section>
      </main>

      <footer className="border-t border-orange-100/80 bg-[#fff8ef]/80">
        <div className="mx-auto flex w-full max-w-6xl flex-col items-center justify-between gap-2 px-4 py-6 text-sm text-stone-600 sm:flex-row sm:px-8">
          <p>© 2026 Bếp Vị Việt Restaurant. All rights reserved.</p>
          <p className="font-semibold text-orange-700">Hotline đặt món: 0909 888 999</p>
        </div>
      </footer>
    </div>
  )
}

export default App
