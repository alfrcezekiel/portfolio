import NavigationMenu from "@/components/navigation_menu";
import MainHeroSection from "@/components/main_hero_section";
import { useEffect } from "react"
import ProjectSection from "@/components/project_section";
import Footer from "@/components/footer";
import AboutSection from "@/components/about_section";
import { ThemeProvider } from "@/context/theme-context";

const App = () => {
  useEffect(() => {
    document.title = "Aelfric Ezekiel Amor";
  }, [])


  return (
    <ThemeProvider>
      <div className="bg-gradient-to-br overflow-hidden min-h-dvh transition-colors duration-300 dark:from-gray-900 dark:to-black from-white to-gray-300">
        <NavigationMenu />
        <MainHeroSection />
      </div>
      <div className="bg-gradient-to-br overflow-hidden min-h-dvh transition-colors duration-300 dark:from-gray-900 dark:to-black from-white to-gray-300">
        <AboutSection />
        <ProjectSection />
      </div>
      <Footer />
    </ThemeProvider>
  )
}

export default App
