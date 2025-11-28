function Header() {
  return (
    <header className="flex flex-row bg-[#333333] text-white font-[Open_Sans] items-center">
      <h1 className="text-2xl w-full sm:w-1/3 lg:w-1/4 max-w-[300px] min-h-[50px] font-bold flex items-center justify-center">
        Media Rater
      </h1>
      <nav className="flex-1">
        <ul className="flex flex-row justify-around">
          <li className="font-semibold">Rankings</li>
          <li className="font-semibold">Stats</li>
          <li className="font-semibold">Planned</li>
          <li className="font-semibold">Reviews</li>
          <li className="font-semibold">Tags</li>
        </ul>
      </nav>
      <div className="w-full sm:w-1/3 lg:w-1/4 max-w-[300px] font-semibold text-center">
        Logout
      </div>
    </header>
  );
}
export default Header;
