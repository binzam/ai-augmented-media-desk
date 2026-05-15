interface HeaderProps {
  onMenuClick: () => void;
}

const Header = ({ onMenuClick }: HeaderProps) => {
  return (
    <header className="sticky top-0 left-0 z-40 flex items-center justify-between rounded-xl bg-[#2c3947] px-2 py-2 sm:px-4 md:px-6 lg:px-8 h-20 text-white">
      header
      <button onClick={onMenuClick}>Click me</button>
    </header>
  );
};

export default Header;
