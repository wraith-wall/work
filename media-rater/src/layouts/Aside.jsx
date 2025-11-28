import UsernameAndItems from "../components/UsernameAndItems";

function Aside({ position, username, count, type, categories = [] }) {
  const baseClasses =
    "bg-[#E8ECEF] h-full w-[300px] max-w-[300px] lg:w-[300px] sm:w-[20vw]";
  const isLeftSidebar = position === "order-first";

  return (
    <aside className={`${baseClasses} ${position}`}>
      {isLeftSidebar ? (
        <div className="p-4">
          <UsernameAndItems username={username} count={count} type={type} />
          <ul className="mt-4">
            {categories.map((category, index) => (
              <li key={index} className="text-sm text-gray-800">
                {category.name}: {category.count} items
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </aside>
  );
}
export default Aside;
