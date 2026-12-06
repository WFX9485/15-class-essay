import { Link, useNavigate } from '@tanstack/react-router'
import { LogOut, PenLine, UserRound } from 'lucide-react'

import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { UserAvatar } from '@/components/user-avatar'
import { useForum } from '@/lib/forum-store'

const navClass =
  'rounded-md px-3 py-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground motion-reduce:transition-none'
const activeNav = { className: 'bg-secondary text-secondary-foreground!' }

export function SiteHeader() {
  const { currentUser, logout } = useForum()
  const navigate = useNavigate()

  return (
    <header className="sticky top-0 z-30 border-b bg-background/95 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-content items-center gap-2 px-4 sm:px-6">
        <Link to="/" className="mr-2 flex items-center gap-2">
          <span className="flex size-8 items-center justify-center rounded-md bg-primary font-display text-lg font-bold text-primary-foreground">
            文
          </span>
          <span className="hidden font-display text-lg font-bold sm:inline">
            班级文苑
          </span>
        </Link>
        <nav className="flex items-center gap-1">
          <Link
            to="/board/$board"
            params={{ board: 'essay' }}
            className={navClass}
            activeProps={activeNav}
          >
            作文分享
          </Link>
          <Link
            to="/board/$board"
            params={{ board: 'material' }}
            className={navClass}
            activeProps={activeNav}
          >
            素材积累
          </Link>
        </nav>
        <div className="ml-auto flex items-center gap-2">
          <Button asChild size="sm" className="hidden sm:inline-flex">
            <Link to="/new">
              <PenLine /> 发布
            </Link>
          </Button>
          <Button asChild size="icon-sm" className="sm:hidden" aria-label="发布">
            <Link to="/new">
              <PenLine />
            </Link>
          </Button>
          {currentUser ? (
            <DropdownMenu>
              <DropdownMenuTrigger
                className="rounded-full focus-visible:ring-[3px] focus-visible:ring-ring/50 outline-none"
                aria-label="账号菜单"
              >
                <UserAvatar user={currentUser} />
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-44">
                <div className="px-2 py-1.5 text-sm">
                  <div className="font-medium">{currentUser.name}</div>
                  <div className="text-xs text-muted-foreground">
                    @{currentUser.username}
                  </div>
                </div>
                <DropdownMenuSeparator />
                <DropdownMenuItem onSelect={() => navigate({ to: '/me' })}>
                  <UserRound /> 个人主页
                </DropdownMenuItem>
                <DropdownMenuItem
                  onSelect={() => {
                    logout()
                    navigate({ to: '/' })
                  }}
                >
                  <LogOut /> 退出登录
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : (
            <Button asChild size="sm" variant="outline">
              <Link to="/login">登录</Link>
            </Button>
          )}
        </div>
      </div>
    </header>
  )
}
