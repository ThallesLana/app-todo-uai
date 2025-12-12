import { LogOut } from "lucide-react"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "../ui/dropdown-menu"
import { Avatar, AvatarFallback, AvatarImage } from "../ui/avatar"

function Header() {
  const user = {
    name: "Thalles Lana",
    email: "thalles.lana@example.com",
    avatar: "/path/to/avatar.jpg"
  }
  return (
    <header className="w-full flex items-center justify-between p-4 bg-coffee-surface">
      <div className="">
        <img src="/assets/todo_uai.svg" alt="Todo UAI" className="h-16" />
      </div>
      <div>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
              <Avatar className="h-8 w-8 rounded-lg cursor-pointer">
                <AvatarImage src={user.avatar} alt={user.name} />
                <AvatarFallback className="rounded-lg border">CN</AvatarFallback>
              </Avatar>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-56 bg-coffee-background border-gray-300">
            <DropdownMenuLabel className="p-0 font-normal">
              <div className="flex items-center gap-2 px-1 py-1.5 text-left text-sm">
                <Avatar className="h-8 w-8 rounded-lg">
                  <AvatarImage src={user.avatar} alt={user.name} />
                  <AvatarFallback className="rounded-lg">CN</AvatarFallback>
                </Avatar>
                <div className="grid flex-1 text-left text-sm leading-tight">
                  <span className="truncate font-medium">{user.name}</span>
                  <span className="text-muted-foreground truncate text-xs">
                    {user.email}
                  </span>
                </div>
              </div>
            </DropdownMenuLabel>
            <DropdownMenuSeparator className="bg-black mx-2" />
            <DropdownMenuItem className="cursor-pointer hover:text-racing-red-500 hover:bg-amber-100">
              <LogOut className="mr-2" /> Sair
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  )
}

export default Header