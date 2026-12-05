import logo from "../assets/logo.png";
import { SOCIAL_LINKS } from "../constants";

const Navbar = () => {
  return (
    <nav className="flex items-center justify-between pb-6 pt-5">
      <a href="/" aria-label="Home" className="flex flex-shrink-0 items-center gap-3">
        <img className="rounded-full border-[3px] border-[#111] shadow-[3px_3px_0_#111]" src={logo} alt="Logo" width={56} />
        <span className="manga-display hidden -rotate-2 border-2 border-[#111] bg-[#fffaf0] px-3 py-1 text-xl text-[#111] shadow-[3px_3px_0_#111] sm:inline-block">
          FARHAN <span className="text-[#ff8a3d]">FC</span>
        </span>
      </a>

      {/* Social Media Icons */}
      <div className="flex items-center justify-center gap-3 text-lg">
        {SOCIAL_LINKS.map(({ Icon, href, label }) => (
          <a
            key={label}
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={label}
            className="flex h-10 w-10 items-center justify-center rounded-full border-2 border-[#111] bg-[#fffaf0] text-[#111] shadow-[2px_2px_0_#111] transition hover:-translate-y-0.5 hover:bg-[#ff8a3d]"
          >
            <Icon />
          </a>
        ))}
      </div>
    </nav>
  );
};

export default Navbar;
