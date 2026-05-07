import { useState, useEffect } from 'react'
import { createPortal } from 'react-dom'
import { Menu, X } from 'lucide-react'

export default function MobileMenu({ currentTab, setCurrentTab, user, navItems }) {
  const [isOpen, setIsOpen] = useState(false)

  // Block body scroll when menu is open
  useEffect(() => {
    if (isOpen) {
      // Save current scroll position
      const scrollY = window.scrollY
      document.body.style.position = 'fixed'
      document.body.style.top = `-${scrollY}px`
      document.body.style.width = '100%'
      document.body.style.overflow = 'hidden'
      document.body.style.touchAction = 'none'
      document.documentElement.style.overflow = 'hidden'
    } else {
      // Restore scroll position
      const scrollY = document.body.style.top
      document.body.style.position = ''
      document.body.style.top = ''
      document.body.style.width = ''
      document.body.style.overflow = ''
      document.body.style.touchAction = ''
      document.documentElement.style.overflow = ''
      window.scrollTo(0, parseInt(scrollY || '0') * -1)
    }

    // Cleanup on unmount
    return () => {
      document.body.style.position = ''
      document.body.style.top = ''
      document.body.style.width = ''
      document.body.style.overflow = ''
      document.body.style.touchAction = ''
      document.documentElement.style.overflow = ''
    }
  }, [isOpen])

  const handleNavClick = (tabId) => {
    setCurrentTab(tabId)
    setIsOpen(false)
  }

  return (
    <>
      {/* Mobile menu button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="md:hidden p-2 rounded-md text-gray-600 hover:text-blue-600 hover:bg-blue-50"
        aria-label="Toggle menu"
      >
        {isOpen ? <X size={24} /> : <Menu size={24} />}
      </button>

      {/* Portal for overlay and menu */}
      {isOpen && createPortal(
        <>
          {/* Mobile menu overlay */}
          <div
            className="fixed inset-0 bg-black/50 z-[100] md:hidden"
            onClick={() => setIsOpen(false)}
          />

          {/* Mobile menu panel */}
          <div
            className={`fixed top-0 right-0 bottom-0 w-64 bg-white shadow-xl z-[110] md:hidden transform transition-transform duration-300 ease-in-out ${
              isOpen ? 'translate-x-0' : 'translate-x-full'
            }`}
          >
            <div className="flex flex-col h-screen">
              {/* Header */}
              <div className="flex items-center justify-between p-4 border-b border-gray-200 bg-white flex-shrink-0">
                <span className="text-xl font-bold text-blue-600">Menu</span>
                <button
                  onClick={() => setIsOpen(false)}
                  className="p-2 rounded-md text-gray-600 hover:text-blue-600 hover:bg-blue-50"
                >
                  <X size={20} />
                </button>
              </div>

              {/* User stats */}
              <div className="p-4 bg-white border-b border-gray-200 flex-shrink-0">
                <div className="flex flex-col space-y-2">
                  <span className="text-sm font-medium text-gray-600">XP: {user.xp}</span>
                  <span className="text-sm font-medium text-gray-600">Уровень: {user.level}</span>
                </div>
              </div>

              {/* Navigation items */}
              <nav className="flex-1 overflow-y-auto p-4 bg-white">
                <ul className="space-y-2">
                  {navItems.map(item => (
                    <li key={item.id}>
                      <button
                        onClick={() => handleNavClick(item.id)}
                        className={`w-full text-left px-4 py-3 rounded-md text-sm font-medium transition-colors ${
                          currentTab === item.id
                            ? 'text-blue-600 bg-blue-50'
                            : 'text-gray-600 hover:text-blue-600 hover:bg-blue-50'
                        }`}
                      >
                        {item.label}
                      </button>
                    </li>
                  ))}
                </ul>
              </nav>

              {/* Footer */}
              <div className="p-4 border-t border-gray-200 bg-white flex-shrink-0">
                <p className="text-xs text-gray-500 text-center">
                  © 2026 LinguaQuest
                </p>
              </div>
            </div>
          </div>
        </>,
        document.body
      )}
    </>
  )
}
