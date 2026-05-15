import { useLocation, useNavigate } from "react-router-dom";
import { cn } from "../lib/utils";
import {
  DraftingCompass,
  LayoutDashboard,
  type LucideIcon,
} from "lucide-react";

interface MenuItem {
  name: string;
  path: string;
  icon: LucideIcon;
}
interface SideBarMenuProps {
  isSideBarMenuOpen: boolean;
  closeMenu: () => void;
}

const menuItems: MenuItem[] = [
  { name: "Dashboard", path: "/", icon: LayoutDashboard },
  { name: "Rss Feed", path: "/rss-feed", icon: LayoutDashboard },
  { name: "Leaderboard", path: "/leaderboard", icon: LayoutDashboard },
  { name: "Drafts", path: "/drafts", icon: DraftingCompass },
  { name: "Quiz Management", path: "/quizzes", icon: DraftingCompass },
  {
    name: "Settings",
    path: "/settings",
    icon: LayoutDashboard,
  },
];

const SideBarMenu = ({ isSideBarMenuOpen, closeMenu }: SideBarMenuProps) => {
  const navigate = useNavigate();
  const location = useLocation();

  // Change Route
  const changeRoute = (path: string) => {
    if (isSideBarMenuOpen) {
      closeMenu();
      setTimeout(() => {
        navigate(path);
      }, 250);
    } else {
      navigate(path);
    }
  };

  const MenuLinks = () => (
    <div className="flex w-full flex-col gap-2 px-3">
      {menuItems.map((item) => {
        const isActive =
          item.path === "/"
            ? location.pathname === "/"
            : location.pathname === item.path ||
              location.pathname.startsWith(`${item.path}/`);
        return (
          <button
            key={item.name}
            className={cn(
              "transition-200 flex h-14 w-full items-center justify-start gap-2.5 rounded-xl px-5! py-3 text-sm  shadow-none transition-all",

              // default state
              "border-l-transparent bg-transparent text-black",

              // hover state
              !isActive && "hover:bg-transparent text-white",

              // selected state
              isActive && "border-2 border-[#e8edf2] bg-[#c2a56d] text-white",
            )}
            onClick={() => changeRoute(item.path)}
          >
            {" "}
            <item.icon className="h-5 w-5" strokeWidth={1.5} />
            {item.name}
          </button>
        );
      })}
    </div>
  );

  return (
    <>
      <aside className="fixed top-2 bottom-2 left-2 hidden w-66.75 flex-col rounded-xl bg-[#2c3947] py-6  lg:flex">
        <div className="flex-1 overflow-y-auto py-2">{MenuLinks()}</div>

        <div className="mt-4 px-6"></div>
      </aside>
    </>
  );
};

export default SideBarMenu;
