import { useState } from "react";
import ScrollLink from "@/components/scroll_link";
import { Link } from "react-router-dom";
import Resume from "@/assets/Aelfric Ezekiel Amor - Resume -2.pdf"
import { ThemeToggle } from "@/components/theme-toggle";
import { useTheme } from "@/context/use-theme";

const NavigationMenu = () => {
    const [open, setOpen] = useState(false);
    const { isDark } = useTheme();

    const bg = isDark ? "bg-black/70 border-gray-700/30" : "bg-white/70 border-gray-200/30";
    const text = isDark ? "text-white" : "text-black";

    return (
        <>
            <nav className={`w-full fixed top-0 left-0 right-0 z-50 backdrop-blur-md supports-[backdrop-filter]:backdrop-blur-md border-b shadow-sm transition-colors duration-300 ${bg}`} id="home">
                <div className="container mx-auto px-4 sm:px-6 lg:px-20 py-4 flex items-center justify-between">
                    <ScrollLink to="/" targetId="home" className="cursor-pointer">
                        <h1 className={`${text} text-xl sm:text-2xl font-bold font-mono`}>
                            Kiel Portfolio
                        </h1>
                    </ScrollLink>

                    {/* Mobile toggle */}
                    <button
                        className={`lg:hidden inline-flex flex-col justify-center items-center gap-1 p-2 rounded-md border border-white/20 hover:bg-white/10 focus:outline-none cursor-pointer ${isDark
                                ? 'border-white/20 text-white hover:bg-white/10'
                                : 'border-gray-300 text-gray-900 hover:bg-gray-100'
                            }`}
                        aria-label="Toggle navigation menu"
                        aria-expanded={open}
                        onClick={() => setOpen((v) => !v)}
                    >
                        <span className={`block h-0.5 w-6 ${isDark ? "bg-white" : "bg-black"} transition-transform ${open ? "translate-y-1.5 rotate-45" : ""}`}></span>
                        <span className={`block h-0.5 w-6 ${isDark ? "bg-white" : "bg-black"} transition-opacity ${open ? "opacity-0" : "opacity-100"}`}></span>
                        <span className={`block h-0.5 w-6 ${isDark ? "bg-white" : "bg-black"} transition-transform ${open ? "-translate-y-1.5 -rotate-45" : ""}`}></span>
                    </button>

                    {/* Desktop menu */}
                    <ul className={`hidden lg:flex items-center gap-6 list-none`}>
                        <li className="p-2 font-mono">
                            <ScrollLink to="/" targetId="home" className={`${text} cursor-pointer`}>
                                Home
                            </ScrollLink>
                        </li>
                        <li className="p-2 font-mono">
                            <ScrollLink to="/" targetId="about" className={`${text} cursor-pointer`}>
                                About
                            </ScrollLink>
                        </li>
                        <li className="p-2 font-mono">
                            <ScrollLink to="/" targetId="projects" className={`${text} cursor-pointer`}>
                                Projects
                            </ScrollLink>
                        </li>
                        <li className="p-2 font-mono">
                            <ScrollLink to="/" targetId="contact" className={`${text} cursor-pointer`}>
                                Contact
                            </ScrollLink>
                        </li>
                        <li className="p-2 font-mono">
                            <Link
                                to={Resume}
                                target="_blank"
                                className={`${text} cursor-pointer flex items-center gap-2`}
                                title="View Resume"
                            >
                                Resume
                            </Link>
                        </li>
                        <li className="p-2 font-mono cursor-pointer">
                            <ThemeToggle className={`h-9 w-9 ${text}`} />
                        </li>
                    </ul>
                </div>

                {/* Mobile menu panel */}
                <div className={`lg:hidden transition-[max-height] duration-300 overflow-hidden ${open ? "max-h-78" : "max-h-0"}`}>
                    <ul className="flex flex-col gap-2 px-4 sm:px-6 lg:px-20 pb-4 list-none">
                        <li className="p-2 font-mono">
                            <ScrollLink to="/" targetId="home" className={`${text} cursor-pointer`} onClick={() => setOpen(false)}>
                                Home
                            </ScrollLink>
                        </li>
                        <li className="p-2 font-mono">
                            <ScrollLink to="/" targetId="about" className={`${text} cursor-pointer`} onClick={() => setOpen(false)}>
                                About
                            </ScrollLink>
                        </li>
                        <li className="p-2 font-mono">
                            <ScrollLink to="/" targetId="projects" className={`${text} cursor-pointer`} onClick={() => setOpen(false)}>
                                Projects
                            </ScrollLink>
                        </li>
                        <li className="p-2 font-mono">
                            <ScrollLink to="/" targetId="contact" className={`${text} cursor-pointer`} onClick={() => setOpen(false)}>
                                Contact
                            </ScrollLink>
                        </li>
                        <li className="p-2 font-mono">
                            <Link
                                to={Resume}
                                target="_blank"
                                className={`${text} cursor-pointer hover:text-white/80 flex items-center gap-2`}
                                title="View Resume"
                                onClick={() => setOpen(false)}
                            >
                                Resume
                            </Link>
                        </li>
                        <li className="p-2 font-mono cursor-pointer">
                            <ThemeToggle className={`h-9 w-9 ${text}`} isMobile={true} />
                        </li>
                    </ul>
                </div>
            </nav>
        </>
    )
}

export default NavigationMenu;