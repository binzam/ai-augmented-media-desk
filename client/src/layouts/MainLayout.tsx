import { Outlet, useLocation } from "react-router-dom";
import SideBarMenu from "../components/Sidebar";
import { Suspense, useState } from "react";
import Header from "../components/Header";
import LoadingScreen from "../components/LoadingScreen";

const MainLayout = () => {
  const [isSideBarMenuOpen, setIsSideBarMenuOpen] = useState(false);
  const location = useLocation();
  return (
    <div className="h-dvh px-2 pt-2 bg-[#e8edf2]">
      <div className="flex h-full">
        <SideBarMenu
          isSideBarMenuOpen={isSideBarMenuOpen}
          closeMenu={() => setIsSideBarMenuOpen(false)}
        />
        <div className="ml-auto flex h-full w-full flex-col lg:w-[calc(100%-275px)]">
          <Header onMenuClick={() => setIsSideBarMenuOpen(true)} />
          <div className="relative flex-1 overflow-hidden p-2  my-2 rounded-xl">
            <Suspense
              key={location.key}
              fallback={<LoadingScreen variant="container" />}
            >
              <Outlet />
            </Suspense>
          </div>
        </div>
      </div>
    </div>
  );
};

export default MainLayout;
