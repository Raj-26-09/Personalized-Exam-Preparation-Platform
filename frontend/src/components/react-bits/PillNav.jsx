import { useRef, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';


const PillNav = ({
  logo,
  logoAlt = 'Logo',
  items = [],
  activeHref,
  className = '',
  ease = 'power3.easeOut',
  baseColor = '#ffffff',
  pillColor = '#0f172a',
  hoveredPillTextColor = '#ffffff',
  pillTextColor,
  onMobileMenuClick,
  onItemClick,
  initialLoadAnimation = true
}) => {
  const resolvedPillTextColor = pillTextColor ?? baseColor;
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const circleRefs = useRef([]);
  const activeTweenRefs = useRef([]);
  const logoImgRef = useRef(null);
  const hamburgerRef = useRef(null);
  const mobileMenuRef = useRef(null);
  const navItemsRef = useRef(null);
  const logoRef = useRef(null);

  const [hoveredIndex, setHoveredIndex] = useState(null);
  const [activeItemHref, setActiveItemHref] = useState(activeHref || items?.[0]?.href || '#home');

  useEffect(() => {
    if (activeHref) {
      setActiveItemHref(activeHref);
    }
  }, [activeHref]);

  const toggleMobileMenu = () => {
    const newState = !isMobileMenuOpen;
    setIsMobileMenuOpen(newState);
    onMobileMenuClick?.();
  };

  const isExternalLink = href =>
    !href ||
    href.startsWith('http://') ||
    href.startsWith('https://') ||
    href.startsWith('//') ||
    href.startsWith('mailto:') ||
    href.startsWith('tel:') ||
    href.startsWith('#');

  const isRouterLink = href => href && !isExternalLink(href);

  const cssVars = {
    '--base': baseColor,
    '--pill-bg': pillColor,
    '--hover-text': hoveredPillTextColor,
    '--pill-text': resolvedPillTextColor
  };

  const handleLinkClick = (e, item, i) => {
    if (item.href) {
      setActiveItemHref(item.href);
    }
    if (onItemClick) {
      onItemClick(e, item, i);
    }
  };

  return (
    <div className="relative inline-block">
      <nav className={`flex items-center gap-3 p-1.5 rounded-full shadow-xl transition-all duration-300 bg-[#0e1921]/90 border border-[#1d3a47]/80 ${className}`} aria-label="Primary">
        {logo && (
          isRouterLink(items?.[0]?.href) ? (
            <Link
              className="flex items-center justify-center w-9 h-9 rounded-full bg-[#245F73] text-[#F2F0EF] overflow-hidden transition-transform duration-300 hover:scale-108 hover:rotate-6"
              to={items[0].href}
              aria-label="Home"
              role="menuitem"
              ref={el => {
                logoRef.current = el;
              }}
            >
              {typeof logo === 'string' ? <img src={logo} alt={logoAlt} className="w-5 h-5 object-contain" ref={logoImgRef} /> : logo}
            </Link>
          ) : (
            <a
              className="flex items-center justify-center w-9 h-9 rounded-full bg-[#245F73] text-[#F2F0EF] overflow-hidden transition-transform duration-300 hover:scale-108 hover:rotate-6"
              href={items?.[0]?.href || '#'}
              aria-label="Home"
              ref={el => {
                logoRef.current = el;
              }}
            >
              {typeof logo === 'string' ? <img src={logo} alt={logoAlt} className="w-5 h-5 object-contain" ref={logoImgRef} /> : logo}
            </a>
          )
        )}

        <div className="hidden md:flex items-center" ref={navItemsRef}>
          <ul className="flex items-center gap-1 list-none m-0 p-0" role="menubar">
            {items.map((item, i) => {
              const isActive = hoveredIndex !== null ? hoveredIndex === i : (activeItemHref || activeHref) === item.href;
              const linkClasses = isActive
                ? 'bg-[#245F73] text-[#F2F0EF] shadow-md shadow-[#245F73]/30 font-bold'
                : 'text-[#BBBDBC] hover:bg-[#152a35] hover:text-[#F2F0EF]';

              return (
                <li key={item.href || `item-${i}`} role="none">
                  {isRouterLink(item.href) ? (
                    <Link
                      role="menuitem"
                      to={item.href}
                      className={`relative inline-flex items-center justify-center px-4 py-1.5 rounded-full text-xs font-semibold cursor-pointer transition-all duration-250 ${linkClasses}`}
                      aria-label={item.ariaLabel || item.label}
                      onMouseEnter={() => setHoveredIndex(i)}
                      onMouseLeave={() => setHoveredIndex(null)}
                      onClick={(e) => handleLinkClick(e, item, i)}
                    >
                      <span
                        className="absolute inset-0 rounded-full opacity-0 pointer-events-none"
                        aria-hidden="true"
                        ref={el => {
                          circleRefs.current[i] = el;
                        }}
                      />
                      <span className="relative z-10">
                        <span>{item.label}</span>
                      </span>
                    </Link>
                  ) : (
                    <a
                      role="menuitem"
                      href={item.href}
                      className={`relative inline-flex items-center justify-center px-4 py-1.5 rounded-full text-xs font-semibold cursor-pointer transition-all duration-250 ${linkClasses}`}
                      aria-label={item.ariaLabel || item.label}
                      onMouseEnter={() => setHoveredIndex(i)}
                      onMouseLeave={() => setHoveredIndex(null)}
                      onClick={(e) => handleLinkClick(e, item, i)}
                    >
                      <span
                        className="absolute inset-0 rounded-full opacity-0 pointer-events-none"
                        aria-hidden="true"
                        ref={el => {
                          circleRefs.current[i] = el;
                        }}
                      />
                      <span className="relative z-10">
                        <span>{item.label}</span>
                      </span>
                    </a>
                  )}
                </li>
              );
            })}
          </ul>
        </div>

        <button
          className="md:hidden flex flex-col justify-center items-center gap-1 w-8 h-8 bg-transparent border-none cursor-pointer p-0"
          onClick={toggleMobileMenu}
          aria-label="Toggle menu"
          ref={hamburgerRef}
        >
          <span className="w-4 h-0.5 rounded-full transition-transform duration-300 bg-[#F2F0EF]" />
          <span className="w-4 h-0.5 rounded-full transition-transform duration-300 bg-[#F2F0EF]" />
        </button>
      </nav>

      {isMobileMenuOpen && (
        <div className="md:hidden absolute top-[calc(100%+0.5rem)] right-0 min-w-48 border rounded-2xl p-2 shadow-2xl z-50 transition-all duration-250 bg-[#0e1921] border-[#1d3a47]" ref={mobileMenuRef}>
          <ul className="list-none m-0 p-0 space-y-1">
            {items.map((item, i) => (
              <li key={item.href || `mobile-item-${i}`}>
                {isRouterLink(item.href) ? (
                  <Link
                    to={item.href}
                    className={`block px-3.5 py-2 text-xs font-semibold rounded-xl transition-colors duration-200 ${
                      activeHref === item.href
                        ? 'bg-[#245F73] text-[#F2F0EF] font-bold'
                        : 'text-[#BBBDBC] hover:bg-[#152a35] hover:text-[#F2F0EF]'
                    }`}
                    onClick={(e) => {
                      setIsMobileMenuOpen(false);
                      handleLinkClick(e, item, i);
                    }}
                  >
                    {item.label}
                  </Link>
                ) : (
                  <a
                    href={item.href}
                    className={`block px-3.5 py-2 text-xs font-semibold rounded-xl transition-colors duration-200 ${
                      activeHref === item.href
                        ? 'bg-[#245F73] text-[#F2F0EF] font-bold'
                        : 'text-[#BBBDBC] hover:bg-[#152a35] hover:text-[#F2F0EF]'
                    }`}
                    onClick={(e) => {
                      setIsMobileMenuOpen(false);
                      handleLinkClick(e, item, i);
                    }}
                  >
                    {item.label}
                  </a>
                )}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
};

export default PillNav;
