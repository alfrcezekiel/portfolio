import ScrollLink from "@/components/scroll_link";
import AboutMe from "@/assets/image.jpg";
import { useTheme } from "@/context/use-theme";

const MainHeroSection = () => {
    const { isDark } = useTheme();

    const text = isDark ? "text-white" : "text-black";
    const bg = isDark
        ? 'bg-white text-black hover:bg-gray-200 hover:text-gray-800'
        : 'bg-black text-white hover:bg-gray-800 hover:text-white';

    return (
        <>
            <section className="w-full min-h-[100dvh] flex items-center py-14 md:py-24 sm:py-20 lg:py-32 max-sm:px-4 sm:min-h-[90vh] md:min-h-[95vh]">
                <div className="container mx-auto px-4 sm:px-6 lg:px-20 grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-16 items-center">
                    <div className="flex flex-col gap-6 p-0 sm:p-3 md:p-4">
                        <div className="space-y-3 sm:space-y-4 md:space-y-6 lg:space-y-4 xl:space-y-4 max-md:space-y-2">
                            <h1 className={`text-2xl sm:text-4xl md:text-4xl font-bold ${text} font-mono max-md:text-4xl max-md:px-2`}>
                                Hi, I'm <span className={`${text} font-mono`}>Kiel</span>
                            </h1>
                            <p className={`text-base sm:text-md md:text-md lg:text-lg xl:text-lg ${text} font-mono max-md:text-md max-md:px-2`}>
                                I'm a passionate <span className={`font-semibold ${text} font-mono`}>Full Stack Developer</span> with expertise in building scalable web applications and static website, API development, delivering efficient and maintainable solutions and seeking opportunities to grow my skills and experiences in real-world projects.
                            </p>
                        </div>
                        <div className="flex sm:flex-wrap md:flex-wrap sm:justify-center lg:justify-start flex-wrap gap-3 sm:gap-4 md:gap-4 mt-3 sm:mt-4 md:mt-2 max-sm:justify-center">
                            <ScrollLink
                                to="/"
                                targetId="projects"
                                className={`px-4 py-2 sm:px-5 sm:py-2.5 md:px-6 md:py-3 rounded-2xl font-medium shadow transition-colors duration-300 text-sm sm:text-base cursor-pointer max-sm:py-4 max-sm:px-6 ${bg}`}
                            >
                                View Projects
                            </ScrollLink>
                            <ScrollLink
                                to="/"
                                targetId="contact"
                                className={`px-4 py-2 sm:px-5 sm:py-2.5 md:px-6 md:py-3 rounded-2xl font-medium shadow transition-colors duration-300 text-sm sm:text-base cursor-pointer max-sm:py-4 max-sm-6 ${bg}`}
                            >
                                Contact Me
                            </ScrollLink>
                        </div>
                    </div>
                    <div className="flex justify-center sm:justify-center md:justify-center max-sm:justify-center lg:justify-center">
                        <img
                            src={AboutMe}
                            alt="About Me"
                            className="w-64 h-64 sm:w-80 sm:h-80 md:w-80 md:h-80 rounded-full object-cover shadow-lg"
                        />
                    </div>
                </div>
            </section>
        </>
    )
}

export default MainHeroSection;