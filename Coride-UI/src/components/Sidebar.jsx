const navItems = [
  "Home",
  "Find Rides",
  "Offer a Ride",
  "My Trips",
  "Profile",
];

function Sidebar({ activeItem, onNavigate, onSignOut }) {
  return (
    <aside className="fixed inset-y-0 left-0 w-64 bg-white border-r border-gray-200 flex flex-col">
      <div className="px-6 py-6 border-b border-gray-100">
        <div className="text-lg font-semibold text-gray-900">
          CoRide
        </div>
      </div>
      <nav className="flex-1 px-4 py-6 space-y-2">
        {navItems.map((item) => {
          const isActive = item === activeItem;
          return (
            <button
              key={item}
              type="button"
              onClick={() => onNavigate(item)}
              className={`w-full text-left px-3 py-2.5 rounded-lg text-sm font-medium transition ${
                isActive
                  ? "bg-indigo-500 text-white"
                  : "text-gray-600 hover:text-gray-900 hover:bg-gray-100"
              }`}
            >
              {item}
            </button>
          );
        })}
      </nav>
      <div className="px-4 py-4 border-t border-gray-200">
        <button
          type="button"
          onClick={onSignOut}
          className="w-full text-left px-3 py-2.5 text-sm font-medium text-gray-600 hover:text-gray-900"
        >
          Sign Out
        </button>
      </div>
    </aside>
  );
}

export default Sidebar;
