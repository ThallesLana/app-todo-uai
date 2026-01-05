import { LogOut } from "lucide-react"
import { useRef, useState } from "react"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "../ui/dropdown-menu"
import { Avatar, AvatarFallback, AvatarImage } from "../ui/avatar"
import { useAuth } from "@/auth/useAuth"

function Header() {
  const { user, logout, refreshMe, status } = useAuth()
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const lastMeFetchAtRef = useRef<number>(0)
  const userDataRef = user?.data.user

  const initials = (() => {
    const raw = (userDataRef?.name ?? userDataRef?.email ?? "TU").trim()
    const parts = raw.split(/\s+/).filter(Boolean)
    const first = parts[0]?.[0]
    const last = parts.length > 1 ? parts[parts.length - 1]?.[0] : undefined

    return `${(first ?? "T").toUpperCase()}${(last ?? "U").toUpperCase()}`
  })()

  const avatarSrc = userDataRef?.picture

  const canLogout = status === "authenticated"

  const onMenuOpenChange = (open: boolean) => {
    setIsMenuOpen(open)

    if (!open) return
    if (status !== "authenticated") return

    const now = Date.now()
    const cooldownMs = 3_000
    if (now - lastMeFetchAtRef.current < cooldownMs) return

    lastMeFetchAtRef.current = now
    
    void refreshMe()
  }

  return (
    <header className="w-full flex items-center justify-between p-4 bg-amber-100/80 backdrop-blur-md border-b border-primary/40">
      <div className="flex items-center gap-3">
        <img src="/assets/todo_uai.svg" alt="Todo Uai" className="h-8 w-8 cursor-pointer" onClick={() => window.location.href = "/"} />
      </div>
      <div>
        <DropdownMenu open={isMenuOpen} onOpenChange={onMenuOpenChange}>
          <DropdownMenuTrigger asChild>
              <Avatar className="h-8 w-8 rounded-lg cursor-pointer selection:bg-transparent">
                <AvatarImage src={avatarSrc} alt={userDataRef?.name ?? userDataRef?.email ?? "User"} />
                <AvatarFallback className="rounded-lg border">{initials}</AvatarFallback>
              </Avatar>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-56 bg-coffee-background border-gray-300">
            <DropdownMenuLabel className="p-0 font-normal">
              <div className="flex items-center gap-2 px-1 py-1.5 text-left text-sm">
                <Avatar className="h-8 w-8 rounded-lg">
                  <AvatarImage src={avatarSrc} alt={userDataRef?.name ?? userDataRef?.email ?? "User"} />
                  <AvatarFallback className="rounded-lg">{initials}</AvatarFallback>
                </Avatar>
                <div className="grid flex-1 text-left text-sm leading-tight">
                  <span className="truncate font-medium">{userDataRef?.name ?? "Visitante"}</span>
                  <span className="text-muted-foreground truncate text-xs">
                    {userDataRef?.email ?? ""}
                  </span>
                </div>
              </div>
            </DropdownMenuLabel>
            <DropdownMenuSeparator className="bg-black mx-2" />
            <DropdownMenuItem
              className="cursor-pointer hover:text-racing-red-500 hover:bg-amber-100"
              disabled={!canLogout}
              onClick={() => {
                void logout()
              }}
            >
              <LogOut className="mr-2" /> Sair
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  )
}

export default Header