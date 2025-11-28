function Footer() {
  return (
    <footer className="flex flex-row bg-[#333333] text-white font-[Open_Sans] items-center">
      <div className="w-full sm:w-1/3 lg:w-1/4 max-w-[300px] min-h-[30px] font-semibold flex items-center justify-center text-xs">
        About
      </div>
      <p className="flex-1 text-center text-xs">© 2025 All rights reserved</p>
      <nav className="w-full max-w-[300px] sm:w-1/3 lg:w-1/4">
        <ul className="flex flex-row gap-x-10 justify-center">
          <li className="text-xs">Settings</li>
          <li className="text-xs">Feedback</li>
          <li className="text-xs">Support</li>
        </ul>
      </nav>
    </footer>
  );
}
export default Footer;
