import React, { useEffect, useState } from "react";
import { FaBars } from "react-icons/fa";

const Header = ({ toggleSidebar }) => {
  const [company, setCompany] = useState("Billing Software");

 useEffect(() => {
  const load = () => {
    window.api.getSettings().then(data => {
      if (data?.company_name) {
        setCompany(data.company_name);
      }
    });
  };

  load(); // first load

  // 👇 listen karo
  window.addEventListener("settings-updated", load);

  return () => {
    window.removeEventListener("settings-updated", load);
  };
}, []);


  return (
    <header className="flex justify-between items-center bg-white p-4 shadow-md">
      <button onClick={toggleSidebar} className="text-gray-700 md:hidden">
        <FaBars size={20} />
      </button>

 <h1 className="font-bold">{company?.company_name || "Billing App"}</h1>

      <div className="text-gray-700 text-sm">
        {company}
      </div>
    </header>
  );
};

export default Header;
