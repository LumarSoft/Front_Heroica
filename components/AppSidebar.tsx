'use client'

import { useState, useEffect, useRef } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import {
  Building2,
  Users,
  Calculator,
  BookUser,
  ClipboardList,
  Bell,
  Settings,
  LogOut,
  ArrowRight,
  AlertTriangle,
  MessageCircle,
  CheckCheck,
  X,
  Menu,
  PanelLeftClose,
  ReceiptText,
  ScanLine,
} from 'lucide-react'
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip'
import { useAuthStore } from '@/store/authStore'
import { useCalculatorStore } from '@/store/calculatorStore'
import { useProveedoresPanelStore } from '@/store/proveedoresPanelStore'
import { useSidebarStore } from '@/store/sidebarStore'
import { apiFetch } from '@/lib/api'
import { API_ENDPOINTS } from '@/lib/config'
import { cn } from '@/lib/utils'
import { MODULOS } from '@/lib/constants'
import { ConsumoIaBarra } from '@/components/ConsumoIaBarra'

// ─── Types ────────────────────────────────────────────────────────────────────

interface Notificacion {
  id: number
  tipo: 'movimiento' | 'comentario'
  descripcion: string
  leida: number | boolean
  created_at: string
  tarea_id: number
  tarea_codigo: string
  tarea_titulo: string
  de_nombre: string
}

interface AlertaDocumentacion {
  sucursal_id: number
  sucursal_nombre: string
  faltantes: number
  vencimientos: number
}

function timeAgo(iso: string): string {
  const diff = Date.now() - new Date(iso).getTime()
  const mins = Math.floor(diff / 60000)
  if (mins < 1) return 'ahora'
  if (mins < 60) return `hace ${mins}m`
  const hours = Math.floor(mins / 60)
  if (hours < 24) return `hace ${hours}h`
  const days = Math.floor(hours / 24)
  if (days === 1) return 'ayer'
  if (days < 7) return `hace ${days}d`
  return new Date(iso).toLocaleDateString('es-AR', { day: '2-digit', month: 'short' })
}

// ─── Module config ────────────────────────────────────────────────────────────

const MODULES = [
  {
    id: 'tesoreria',
    modulo: MODULOS.TESORERIA,
    label: 'Tesorería',
    icon: Building2,
    defaultHref: '/sucursales',
    matchPaths: ['/sucursales'],
  },
  {
    id: 'recursos-humanos',
    modulo: MODULOS.RECURSOS_HUMANOS,
    label: 'Recursos Humanos',
    icon: Users,
    defaultHref: '/recursos-humanos',
    matchPaths: ['/recursos-humanos'],
  },
] as const

// ─── Internal NavItem ─────────────────────────────────────────────────────────

interface NavItemProps {
  icon: React.ComponentType<{ className?: string }>
  label: string
  href?: string
  onClick?: () => void
  active?: boolean
  collapsed: boolean
  badge?: number
  shortcut?: string
  tooltipLabel?: string
  btnRef?: React.Ref<HTMLButtonElement>
}

function NavItem({
  icon: Icon,
  label,
  href,
  onClick,
  active,
  collapsed,
  badge,
  shortcut,
  tooltipLabel,
  btnRef,
}: NavItemProps) {
  const baseExpandedCls = cn(
    'w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-150 cursor-pointer',
    active ? 'bg-[#EAF0FF] text-[#002868] font-semibold' : 'text-[#64748B] hover:bg-[#EEF3FF] hover:text-[#1E293B]',
  )
  const baseCollapsedCls = cn(
    'w-full h-10 flex items-center justify-center rounded-xl transition-all duration-150 cursor-pointer',
    active ? 'bg-[#EAF0FF] text-[#002868]' : 'text-[#64748B] hover:bg-[#EEF3FF] hover:text-[#1E293B]',
  )

  // Expanded inner content
  const expandedContent = (
    <>
      <div className="relative flex-shrink-0">
        <Icon className="w-4 h-4" />
        {!!badge && badge > 0 && !active && (
          <span className="absolute -top-1.5 -right-1.5 inline-flex items-center justify-center rounded-full h-[13px] min-w-[13px] px-0.5 bg-rose-500 text-white text-[8px] font-bold leading-none">
            {badge > 9 ? '9+' : badge}
          </span>
        )}
      </div>
      <span className="flex-1 text-left whitespace-nowrap">{label}</span>
      {shortcut && (
        <span className="text-[10px] bg-[#E2EAF8] text-[#8899BB] px-1.5 py-0.5 rounded font-mono leading-none">
          {shortcut}
        </span>
      )}
      {!!badge && badge > 0 && active && (
        <span className="text-[10px] bg-rose-100 text-rose-600 px-1.5 py-0.5 rounded-full font-semibold leading-none">
          {badge}
        </span>
      )}
      {!!badge && badge > 0 && !active && null}
    </>
  )

  // Collapsed inner content
  const collapsedContent = (
    <div className="relative">
      <Icon className="w-[18px] h-[18px]" />
      {!!badge && badge > 0 && (
        <span className="absolute -top-1.5 -right-1.5 w-[14px] h-[14px] bg-rose-500 rounded-full flex items-center justify-center text-white text-[8px] font-bold leading-none">
          {badge > 9 ? '9+' : badge}
        </span>
      )}
    </div>
  )

  const sharedTip = tooltipLabel ?? label

  if (collapsed) {
    const el = href ? (
      <Link href={href} className={baseCollapsedCls}>
        {collapsedContent}
      </Link>
    ) : (
      <button ref={btnRef} onClick={onClick} className={baseCollapsedCls}>
        {collapsedContent}
      </button>
    )
    return (
      <Tooltip>
        <TooltipTrigger asChild>{el}</TooltipTrigger>
        <TooltipContent side="right">{sharedTip}</TooltipContent>
      </Tooltip>
    )
  }

  if (href) {
    return (
      <Link href={href} className={baseExpandedCls}>
        {expandedContent}
      </Link>
    )
  }
  return (
    <button ref={btnRef} onClick={onClick} className={baseExpandedCls}>
      {expandedContent}
    </button>
  )
}

// ─── Props ────────────────────────────────────────────────────────────────────

interface AppSidebarProps {
  user: { nombre: string; rol: string } | null
  onLogout: () => void
  mobileOpen: boolean
  onMobileClose: () => void
}

// ─── AppSidebar ───────────────────────────────────────────────────────────────

export default function AppSidebar({ user, onLogout, mobileOpen, onMobileClose }: AppSidebarProps) {
  const pathname = usePathname()
  const router = useRouter()
  const canVerConfiguracion = useAuthStore(state => state.canVerConfiguracion())
  const userModulos = useAuthStore(state => state.user?.modulos)
  const isSuperAdmin = useAuthStore(state => state.isSuperAdmin())
  // Solo se muestran los módulos a los que el usuario tiene acceso (superadmin: todos)
  const visibleModules = MODULES.filter(m => isSuperAdmin || (userModulos?.includes(m.modulo) ?? false))
  const { toggleCalculator, isOpen: isCalculatorOpen } = useCalculatorStore()
  const { togglePanel: toggleProveedores, isOpen: isProveedoresOpen } = useProveedoresPanelStore()
  const canBuscarProveedores = useAuthStore(state => state.canBuscarProveedores())

  // ── Collapse ─────────────────────────────────────────────────────────────────
  // `collapsed`       → ancho CSS (desde el store; otras vistas pueden colapsarla)
  // `layoutCollapsed` → contenido interno (se retrasa al cerrar para que el
  //                     overflow-hidden recorte el texto durante la animación)
  const collapsed = useSidebarStore(state => state.collapsed)
  const toggleCollapsed = useSidebarStore(state => state.toggle)
  const [layoutCollapsed, setLayoutCollapsed] = useState(() => useSidebarStore.getState().collapsed)
  const layoutTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  useEffect(() => {
    return () => {
      if (layoutTimerRef.current) clearTimeout(layoutTimerRef.current)
    }
  }, [])

  // Sincroniza el contenido interno con el ancho, tanto si el colapso lo dispara el
  // botón como si lo hace otra vista (p. ej. al abrir la vista Dual de las cajas).
  useEffect(() => {
    if (layoutTimerRef.current) clearTimeout(layoutTimerRef.current)
    if (collapsed) {
      // Colapsando: dejar correr la animación de ancho y luego cambiar el contenido
      layoutTimerRef.current = setTimeout(() => setLayoutCollapsed(true), 280)
    } else {
      // Expandiendo: cambiar el contenido de inmediato para que el texto fluya
      setLayoutCollapsed(false)
    }
  }, [collapsed])

  // ── Notifications ─────────────────────────────────────────────────────────────
  const [notificaciones, setNotificaciones] = useState<Notificacion[]>([])
  const [alertasDocumentacion, setAlertasDocumentacion] = useState<AlertaDocumentacion[]>([])
  const [bellOpen, setBellOpen] = useState(false)
  const [loadingNotif, setLoadingNotif] = useState(false)
  const notifPanelRef = useRef<HTMLDivElement>(null)
  const unread = notificaciones.filter(n => !n.leida).length + alertasDocumentacion.length

  useEffect(() => {
    if (!user) return
    doFetch()
    const interval = setInterval(doFetch, 30_000)
    return () => clearInterval(interval)
  }, [user])

  useEffect(() => {
    function handler(e: KeyboardEvent) {
      if (e.key === 'Escape') setBellOpen(false)
    }
    if (bellOpen) document.addEventListener('keydown', handler)
    return () => document.removeEventListener('keydown', handler)
  }, [bellOpen])

  async function doFetch() {
    if (loadingNotif) return
    setLoadingNotif(true)
    try {
      const [notificacionesRes, alertasRes] = await Promise.all([
        apiFetch(API_ENDPOINTS.NOTIFICACIONES.MIS, { cache: 'no-store' }),
        apiFetch(API_ENDPOINTS.PERSONAL.ALERTAS_DOCUMENTACION, { cache: 'no-store' }),
      ])
      if (notificacionesRes.ok) {
        const data = await notificacionesRes.json()
        setNotificaciones(data.data ?? [])
      }
      if (alertasRes.ok) {
        const data = await alertasRes.json()
        setAlertasDocumentacion(Array.isArray(data.data) ? (data.data as AlertaDocumentacion[]) : [])
      }
    } catch {
      /* silent */
    } finally {
      setLoadingNotif(false)
    }
  }

  async function marcarLeida(id: number) {
    setNotificaciones(prev => prev.map(n => (n.id === id ? { ...n, leida: true } : n)))
    try {
      await apiFetch(API_ENDPOINTS.NOTIFICACIONES.LEER, {
        method: 'PATCH',
        body: JSON.stringify({ ids: [id] }),
      })
    } catch {
      /* silent */
    }
  }

  async function marcarTodasLeidas() {
    setNotificaciones(prev => prev.map(n => ({ ...n, leida: true })))
    try {
      await apiFetch(API_ENDPOINTS.NOTIFICACIONES.LEER, {
        method: 'PATCH',
        body: JSON.stringify({ ids: null }),
      })
    } catch {
      /* silent */
    }
  }

  function handleOpenNotificacion(n: Notificacion) {
    setBellOpen(false)
    if (!n.leida) marcarLeida(n.id)
    router.push(`/tareas?open=${n.tarea_id}`)
  }

  function handleBellClick() {
    setBellOpen(v => !v)
  }

  // ── Helpers ───────────────────────────────────────────────────────────────────
  const isActive = (href: string) => pathname?.startsWith(href) ?? false

  // ─── Nav (shared between desktop + mobile) ────────────────────────────────────
  // isCollapsed is false for mobile (always full-width)
  function buildNav(isCollapsed: boolean) {
    return (
      <TooltipProvider delayDuration={80}>
        <div className={cn('flex-1 overflow-y-auto py-3', isCollapsed ? 'px-2' : 'px-3')}>
          {/* ── Modules ──────────────────────────────────────────── */}
          {!isCollapsed && (
            <p className="text-[9px] font-bold uppercase tracking-[0.14em] text-[#AABBD4] px-2 mb-2 whitespace-nowrap">
              Módulos
            </p>
          )}

          <nav className={cn('space-y-0.5', isCollapsed ? 'mb-4' : 'mb-5')}>
            {visibleModules.map(mod => {
              const modActive = mod.matchPaths.some(p => isActive(p))
              const Icon = mod.icon

              if (isCollapsed) {
                return (
                  <Tooltip key={mod.id}>
                    <TooltipTrigger asChild>
                      <Link
                        href={mod.defaultHref}
                        onClick={onMobileClose}
                        className={cn(
                          'w-full h-10 flex items-center justify-center rounded-xl transition-all duration-150',
                          modActive
                            ? 'bg-[#EAF0FF] text-[#002868]'
                            : 'text-[#64748B] hover:bg-[#EEF3FF] hover:text-[#1E293B]',
                        )}
                      >
                        <Icon className="w-[18px] h-[18px]" />
                      </Link>
                    </TooltipTrigger>
                    <TooltipContent side="right">{mod.label}</TooltipContent>
                  </Tooltip>
                )
              }

              return (
                <Link
                  key={mod.id}
                  href={mod.defaultHref}
                  onClick={onMobileClose}
                  className={cn(
                    'w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-150',
                    modActive
                      ? 'bg-[#EAF0FF] text-[#002868] font-semibold'
                      : 'text-[#64748B] hover:bg-[#EEF3FF] hover:text-[#1E293B]',
                  )}
                >
                  <Icon className="w-4 h-4 flex-shrink-0" />
                  <span className="flex-1 text-left whitespace-nowrap">{mod.label}</span>
                </Link>
              )
            })}
          </nav>

          {/* ── Divider ───────────────────────────────────────────── */}
          <div className="h-px bg-[#E8EDF8] mx-1 mb-4" />

          {/* ── Tools ────────────────────────────────────────────── */}
          {!isCollapsed && (
            <p className="text-[9px] font-bold uppercase tracking-[0.14em] text-[#AABBD4] px-2 mb-2 whitespace-nowrap">
              Herramientas
            </p>
          )}

          <nav className="space-y-0.5">
            <NavItem
              icon={Calculator}
              label="Calculadora"
              shortcut={isCollapsed ? undefined : 'F1'}
              tooltipLabel="Calculadora (F1)"
              active={isCalculatorOpen}
              collapsed={isCollapsed}
              onClick={toggleCalculator}
            />
            {canBuscarProveedores && (
              <NavItem
                icon={BookUser}
                label="Proveedores"
                shortcut={isCollapsed ? undefined : 'F2'}
                tooltipLabel="Proveedores (F2)"
                active={isProveedoresOpen}
                collapsed={isCollapsed}
                onClick={toggleProveedores}
              />
            )}
            {isSuperAdmin && (
              <NavItem
                icon={ScanLine}
                label="Cierres de caja"
                href="/cierres-caja"
                active={isActive('/cierres-caja')}
                collapsed={isCollapsed}
                onClick={onMobileClose}
              />
            )}
            <NavItem
              icon={ClipboardList}
              label="Tareas"
              href="/tareas"
              active={isActive('/tareas')}
              collapsed={isCollapsed}
              onClick={onMobileClose}
            />

            {canVerConfiguracion && (
              <NavItem
                icon={Settings}
                label="Configuración"
                href="/configuracion"
                active={isActive('/configuracion')}
                collapsed={isCollapsed}
                onClick={onMobileClose}
              />
            )}

            {isSuperAdmin && (
              <NavItem
                icon={ReceiptText}
                label="Abono del sistema"
                href="/abono-sistema"
                active={isActive('/abono-sistema')}
                collapsed={isCollapsed}
                onClick={onMobileClose}
              />
            )}
          </nav>
        </div>
      </TooltipProvider>
    )
  }

  // ── User footer ───────────────────────────────────────────────────────────────
  function buildUserFooter(isCollapsed: boolean) {
    if (isCollapsed) {
      return (
        <TooltipProvider delayDuration={80}>
          <div className="flex-shrink-0 border-t border-[#E2E8F5] p-2 flex justify-center">
            <Tooltip>
              <TooltipTrigger asChild>
                <button
                  onClick={onLogout}
                  className="w-10 h-10 rounded-full bg-gradient-to-br from-[#002868] to-[#003d8f] flex items-center justify-center text-white font-bold text-sm hover:ring-2 hover:ring-rose-400 transition-all"
                >
                  {user?.nombre?.charAt(0).toUpperCase() ?? '?'}
                </button>
              </TooltipTrigger>
              <TooltipContent side="right">{user?.nombre} — Cerrar sesión</TooltipContent>
            </Tooltip>
          </div>
        </TooltipProvider>
      )
    }

    return (
      <div className="flex-shrink-0 border-t border-[#E2E8F5] p-3">
        <ConsumoIaBarra habilitado={isSuperAdmin} />
        <div className="flex items-center gap-2.5 px-2.5 py-2 rounded-xl bg-white/70 ring-1 ring-[#E2EAF8]">
          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-[#002868] to-[#003d8f] flex items-center justify-center text-white font-bold text-sm flex-shrink-0">
            {user?.nombre?.charAt(0).toUpperCase() ?? '?'}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-semibold text-[#1E293B] leading-tight truncate">{user?.nombre}</p>
            <p className="text-xs text-[#94A3B8] capitalize leading-tight whitespace-nowrap">{user?.rol}</p>
          </div>
          <button
            onClick={onLogout}
            title="Cerrar sesión"
            className="w-7 h-7 flex items-center justify-center rounded-lg text-[#94A3B8] hover:text-red-500 hover:bg-red-50 transition-all cursor-pointer flex-shrink-0"
          >
            <LogOut className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    )
  }

  // ─── Render ────────────────────────────────────────────────────────────────────

  return (
    <>
      {/* Desktop sidebar */}
      <aside
        className={cn(
          'hidden md:flex flex-col flex-shrink-0 h-full z-[160]',
          'bg-[#F7F9FD] border-r border-[#E2E8F5]',
          'transition-[width] duration-300 ease-in-out overflow-hidden',
          collapsed ? 'w-[68px]' : 'w-64',
        )}
      >
        {/* Logo / header row */}
        <div
          className={cn(
            'flex items-center h-16 border-b border-[#E2E8F5] flex-shrink-0',
            layoutCollapsed ? 'justify-center px-3' : 'px-4 gap-3 justify-between',
          )}
        >
          {layoutCollapsed ? (
            <TooltipProvider delayDuration={80}>
              <Tooltip>
                <TooltipTrigger asChild>
                  <button
                    onClick={toggleCollapsed}
                    title="Expandir sidebar"
                    className="w-8 h-8 rounded-xl bg-[#002868] flex items-center justify-center hover:bg-[#003d8f] transition-colors"
                  >
                    <span className="text-white font-black text-sm leading-none select-none">H</span>
                  </button>
                </TooltipTrigger>
                <TooltipContent side="right">Expandir</TooltipContent>
              </Tooltip>
            </TooltipProvider>
          ) : (
            <>
              <Image
                src="/heroica.webp"
                alt="Heroica"
                width={88}
                height={36}
                className="h-7 w-auto flex-shrink-0"
                priority
              />
              <button
                onClick={toggleCollapsed}
                title="Colapsar sidebar"
                className="w-7 h-7 flex items-center justify-center rounded-lg text-[#94A3B8] hover:text-[#002868] hover:bg-[#EEF3FF] transition-all flex-shrink-0"
              >
                <PanelLeftClose className="w-4 h-4" />
              </button>
            </>
          )}
        </div>

        {/* Bell row — between header and modules */}
        <div className={cn('flex-shrink-0 border-b border-[#E2E8F5]', layoutCollapsed ? 'px-2 py-2' : 'px-3 py-2')}>
          {layoutCollapsed ? (
            <TooltipProvider delayDuration={80}>
              <Tooltip>
                <TooltipTrigger asChild>
                  <button
                    onClick={handleBellClick}
                    className={cn(
                      'w-full h-10 flex items-center justify-center rounded-xl transition-all duration-150',
                      bellOpen
                        ? 'bg-[#EAF0FF] text-[#002868]'
                        : 'text-[#64748B] hover:bg-[#EEF3FF] hover:text-[#1E293B]',
                    )}
                  >
                    <div className="relative">
                      <Bell className="w-[18px] h-[18px]" />
                      {unread > 0 && (
                        <span className="absolute -top-1.5 -right-1.5 w-[14px] h-[14px] bg-rose-500 rounded-full flex items-center justify-center text-white text-[8px] font-bold leading-none">
                          {unread > 9 ? '9+' : unread}
                        </span>
                      )}
                    </div>
                  </button>
                </TooltipTrigger>
                <TooltipContent side="right">Notificaciones{unread > 0 ? ` (${unread})` : ''}</TooltipContent>
              </Tooltip>
            </TooltipProvider>
          ) : (
            <button
              onClick={handleBellClick}
              className={cn(
                'w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-150',
                bellOpen
                  ? 'bg-[#EAF0FF] text-[#002868] font-semibold'
                  : 'text-[#64748B] hover:bg-[#EEF3FF] hover:text-[#1E293B]',
              )}
            >
              <div className="relative flex-shrink-0">
                <Bell className="w-4 h-4" />
                {unread > 0 && !bellOpen && (
                  <span className="absolute -top-1.5 -right-1.5 inline-flex items-center justify-center rounded-full h-[13px] min-w-[13px] px-0.5 bg-rose-500 text-white text-[8px] font-bold leading-none">
                    {unread > 9 ? '9+' : unread}
                  </span>
                )}
              </div>
              <span className="flex-1 text-left whitespace-nowrap">Notificaciones</span>
              {unread > 0 && (
                <span className="text-[10px] bg-rose-100 text-rose-600 px-1.5 py-0.5 rounded-full font-semibold leading-none">
                  {unread}
                </span>
              )}
            </button>
          )}
        </div>

        {buildNav(layoutCollapsed)}
        {buildUserFooter(layoutCollapsed)}
      </aside>

      {/* Mobile overlay — always fully expanded */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 md:hidden">
          <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={onMobileClose} />
          <aside className="absolute left-0 top-0 bottom-0 w-72 bg-[#F7F9FD] shadow-2xl flex flex-col overflow-hidden">
            {/* Header */}
            <div className="flex items-center justify-between px-4 h-16 border-b border-[#E2E8F5] flex-shrink-0">
              <Image src="/heroica.webp" alt="Heroica" width={88} height={36} className="h-7 w-auto" priority />
              <button
                onClick={onMobileClose}
                className="w-8 h-8 flex items-center justify-center rounded-lg text-[#94A3B8] hover:text-[#1E293B] hover:bg-[#EEF3FF] transition-all"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            {/* Bell row */}
            <div className="flex-shrink-0 border-b border-[#E2E8F5] px-3 py-2">
              <button
                onClick={handleBellClick}
                className={cn(
                  'w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-150',
                  bellOpen
                    ? 'bg-[#EAF0FF] text-[#002868] font-semibold'
                    : 'text-[#64748B] hover:bg-[#EEF3FF] hover:text-[#1E293B]',
                )}
              >
                <div className="relative flex-shrink-0">
                  <Bell className="w-4 h-4" />
                  {unread > 0 && !bellOpen && (
                    <span className="absolute -top-1.5 -right-1.5 inline-flex items-center justify-center rounded-full h-[13px] min-w-[13px] px-0.5 bg-rose-500 text-white text-[8px] font-bold leading-none">
                      {unread > 9 ? '9+' : unread}
                    </span>
                  )}
                </div>
                <span className="flex-1 text-left whitespace-nowrap">Notificaciones</span>
                {unread > 0 && (
                  <span className="text-[10px] bg-rose-100 text-rose-600 px-1.5 py-0.5 rounded-full font-semibold leading-none">
                    {unread}
                  </span>
                )}
              </button>
            </div>
            {buildNav(false)}
            {buildUserFooter(false)}
          </aside>
        </div>
      )}

      {/* Notification drawer — slides in from the right */}

      {/* Backdrop */}
      <div
        className={cn(
          'fixed inset-0 z-[150] bg-black/25 backdrop-blur-[2px] transition-opacity duration-300',
          bellOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none',
        )}
        onClick={() => setBellOpen(false)}
      />

      {/* Drawer */}
      <div
        ref={notifPanelRef}
        className={cn(
          'fixed inset-y-0 right-0 z-[200] w-full sm:w-[400px] bg-white shadow-2xl flex flex-col',
          'transition-transform duration-300 ease-in-out',
          bellOpen ? 'translate-x-0' : 'translate-x-full',
        )}
        aria-hidden={!bellOpen}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100 flex-shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-xl bg-[#002868]/8 flex items-center justify-center">
              <Bell className="w-4 h-4 text-[#002868]" />
            </div>
            <div>
              <p className="text-sm font-bold text-slate-800 leading-none">Notificaciones</p>
              {unread > 0 ? (
                <p className="text-[11px] text-rose-500 font-semibold mt-0.5 leading-none">{unread} sin leer</p>
              ) : (
                <p className="text-[11px] text-slate-400 mt-0.5 leading-none">Al día</p>
              )}
            </div>
          </div>
          <div className="flex items-center gap-2">
            {unread > 0 && (
              <button
                onClick={marcarTodasLeidas}
                className="flex items-center gap-1.5 text-xs font-semibold text-[#002868] bg-[#002868]/6 hover:bg-[#002868]/12 px-3 py-1.5 rounded-lg transition-colors cursor-pointer"
              >
                <CheckCheck className="w-3.5 h-3.5" />
                Marcar todo
              </button>
            )}
            <button
              onClick={() => setBellOpen(false)}
              className="w-8 h-8 flex items-center justify-center rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* List */}
        <div className="flex-1 overflow-y-auto min-h-0">
          {notificaciones.length === 0 && alertasDocumentacion.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full px-8 text-center">
              <div className="w-14 h-14 rounded-2xl bg-slate-100 flex items-center justify-center mb-4">
                <Bell className="w-6 h-6 text-slate-400" />
              </div>
              <p className="text-sm font-semibold text-slate-600">Sin notificaciones</p>
              <p className="text-xs text-slate-400 mt-1.5 leading-relaxed max-w-[220px]">
                Cuando alguien te notifique sobre una tarea, aparecerá acá.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {alertasDocumentacion.length > 0 && (
                <div className="bg-amber-50/70 px-5 py-4">
                  <div className="flex items-center gap-2 text-amber-900">
                    <AlertTriangle className="w-4 h-4" />
                    <p className="text-xs font-bold uppercase tracking-wide">Documentación a revisar</p>
                  </div>
                  <div className="mt-2 space-y-2">
                    {alertasDocumentacion.map(alerta => (
                      <button
                        key={alerta.sucursal_id}
                        onClick={() => {
                          setBellOpen(false)
                          router.push(`/recursos-humanos/${alerta.sucursal_id}/legajos`)
                        }}
                        className="w-full rounded-lg border border-amber-200 bg-white px-3 py-2 text-left hover:bg-amber-50 transition-colors cursor-pointer"
                      >
                        <p className="text-xs font-semibold text-slate-800">{alerta.sucursal_nombre}</p>
                        <p className="mt-0.5 text-[11px] text-amber-800">
                          {alerta.faltantes > 0 ? `${alerta.faltantes} documento(s) faltante(s)` : ''}
                          {alerta.faltantes > 0 && alerta.vencimientos > 0 ? ' · ' : ''}
                          {alerta.vencimientos > 0 ? `${alerta.vencimientos} vencimiento(s)` : ''}
                        </p>
                      </button>
                    ))}
                  </div>
                </div>
              )}
              {notificaciones.map(n => {
                const isUnread = !n.leida
                const isMove = n.tipo === 'movimiento'
                return (
                  <button
                    key={n.id}
                    onClick={() => handleOpenNotificacion(n)}
                    className={cn(
                      'w-full text-left px-5 py-4 flex gap-3.5 items-start transition-colors duration-150 cursor-pointer',
                      isUnread ? 'bg-blue-50/40 hover:bg-blue-50/70' : 'hover:bg-slate-50',
                    )}
                  >
                    <div
                      className={cn(
                        'w-9 h-9 rounded-xl flex items-center justify-center shrink-0 mt-0.5',
                        isMove ? 'bg-blue-100 text-blue-600' : 'bg-violet-100 text-violet-600',
                      )}
                    >
                      {isMove ? <ArrowRight className="w-4 h-4" /> : <MessageCircle className="w-4 h-4" />}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-[10px] font-bold bg-[#002868] text-white px-1.5 py-0.5 rounded-full leading-none">
                          {n.tarea_codigo}
                        </span>
                        {n.tarea_titulo && (
                          <span className="text-[11px] text-slate-500 font-medium truncate">{n.tarea_titulo}</span>
                        )}
                      </div>
                      <p
                        className={cn(
                          'text-xs leading-snug line-clamp-3',
                          isUnread ? 'font-semibold text-slate-800' : 'text-slate-600',
                        )}
                      >
                        {n.descripcion}
                      </p>
                      <p className="text-[11px] text-slate-400 mt-1.5 font-medium">
                        De {n.de_nombre} · {timeAgo(n.created_at)}
                      </p>
                    </div>
                    {isUnread && <span className="w-2 h-2 rounded-full bg-blue-500 shrink-0 mt-1.5" />}
                  </button>
                )
              })}
            </div>
          )}
        </div>

        {/* Footer */}
        {notificaciones.length > 0 && (
          <div className="border-t border-slate-100 px-5 py-3.5 flex-shrink-0">
            <button
              onClick={() => {
                setBellOpen(false)
                router.push('/tareas')
              }}
              className="w-full flex items-center justify-center gap-2 text-sm font-semibold text-[#002868] hover:text-[#003d8f] bg-[#002868]/4 hover:bg-[#002868]/8 py-2.5 rounded-xl transition-colors cursor-pointer"
            >
              Ver tablero de tareas
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>
    </>
  )
}

// ─── Mobile trigger button ────────────────────────────────────────────────────

export function MobileMenuButton({ onClick }: { onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      className="w-9 h-9 flex items-center justify-center rounded-xl text-[#64748B] hover:text-[#1E293B] hover:bg-[#EEF3FF] transition-all"
      aria-label="Abrir menú"
    >
      <Menu className="w-5 h-5" />
    </button>
  )
}
