import { useState } from 'react';
import { Plus, X, Home, ListCheck, User } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {useNavigate} from "react-router";

function FAB() {
  const [isOpen, setIsOpen] = useState(false);
  const navigate = useNavigate();
  const toggleFAB = () => setIsOpen(!isOpen);

  const actions = [
    { icon: Home, label: 'Início', color: 'bg-blue-500 hover:bg-blue-600', route: '/' },
    { icon: ListCheck, label: 'Listas de Tarefas', color: 'bg-green-500 hover:bg-green-600', route: '/tasklist' },
    { icon: User, label: 'Perfil', color: 'bg-purple-500 hover:bg-purple-600', route: '/profile' },
  ];

  return (
    <div className="relative w-full h-screen bg-gradient-to-br from-slate-50 to-slate-100 overflow-hidden">
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/20 backdrop-blur-sm transition-opacity duration-300"
          onClick={toggleFAB}
        />
      )}

      <div className="fixed bottom-28 right-10 flex flex-col-reverse items-end gap-4">
        {actions.map((action, index) => (
          <div
            key={index}
            className={`flex items-center gap-3 transition-all duration-300 ${
              isOpen
                ? 'opacity-100 translate-y-0'
                : 'opacity-0 translate-y-4 pointer-events-none'
            }`}
            style={{ transitionDelay: `${index * 50}ms` }}
          >
            <span className="bg-white px-3 py-1 rounded-full shadow-lg text-sm font-medium text-slate-700 whitespace-nowrap cursor-text">
              {action.label}
            </span>
            <Button
              size="icon"
              className={`w-12 h-12 rounded-full shadow-lg ${action.color} text-white transition-transform hover:scale-110 cursor-pointer`}
              onClick={() => {
                navigate(action.route);
                setIsOpen(false);
              }}
            >
              <action.icon className="w-5 h-5" />
            </Button>
          </div>
        ))}
      </div>

      <Button
        size="icon"
        className={`fixed bottom-8 right-8 w-16 h-16 rounded-full shadow-2xl bg-gradient-to-br from-coffee-primary to-racing-red-800 hover:from-racing-red-800 hover:to-coffee-primary text-white transition-all duration-300 hover:scale-110 z-50 rotate-0 cursor-pointer`}
        onClick={toggleFAB}
      >
        {isOpen ? <X className="w-6 h-6" /> : <Plus className="w-6 h-6" />}
      </Button>
    </div>
  );
}

export default FAB;