import { Link } from 'react-router-dom'

function Header() {
  return (
    <header className="border-b border-slate-200 bg-white">
      <nav className="mx-auto flex max-w-7xl items-center px-4 py-4 sm:px-6 lg:px-8">
        <Link className="text-lg font-semibold text-brand-500" to="/">
          Exam Prep
        </Link>
      </nav>
    </header>
  )
}

export default Header
