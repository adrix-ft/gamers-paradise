import { useStore } from '../context/StoreContext';
import { Home, Gamepad2, Repeat, BookOpen, ShieldCheck, Phone } from 'lucide-react';

export default function PlatformFilter() {
  const { selectedCategory, setSelectedCategory, setShopOffersOnly } = useStore();

  const navItems = [
    { id: 'Store', label: 'Home', icon: Home, iconClass: 'text-gray-700' },
    { id: 'Shop Games', label: 'Shop Games', icon: Gamepad2, iconClass: 'text-emerald-500' },
    { id: 'Subscriptions', label: 'PS Plus', icon: Repeat, iconClass: 'text-blue-500' },
    { id: 'How it Works', label: 'How it Works', icon: BookOpen, iconClass: 'text-amber-500' },
    { id: 'Proofs', label: 'Reviews & Proofs', icon: ShieldCheck, iconClass: 'text-green-500' },
    { id: 'Contact Us', label: 'Contact Us', icon: Phone, iconClass: 'text-purple-500' }
  ];

  return (
    <div className="flex items-center justify-start sm:justify-center gap-2 w-max sm:w-full">
      {navItems.map(item => {
        const Icon = item.icon;
        const isActive = selectedCategory === item.id;

        return (
          <button
            key={item.id}
            onClick={() => {
              if (item.id === 'Shop Games') {
                setShopOffersOnly(false);
              }
              setSelectedCategory(item.id);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className={`group flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-xl font-bold text-[10px] tracking-wider uppercase transition-all duration-300 border shadow-sm cursor-pointer shrink-0 whitespace-nowrap ${
              isActive
                ? 'bg-gray-900 text-white border-gray-900 shadow-md scale-105'
                : 'bg-[#FCFBF6] text-[#4B5563] border-[#E5E7EB] hover:bg-gray-50 hover:border-[#D1D5DB] hover:text-gray-900'
            }`}
          >
            <Icon className={`w-3.5 h-3.5 transition-colors ${isActive ? 'text-emerald-400' : item.iconClass}`} />
            <span>{item.label}</span>
          </button>
        );
      })}
    </div>
  );
}
